import { Injectable, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { MailService } from '../mail/mail.service';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status !== 'ativo') {
      throw new UnauthorizedException('Conta ainda não ativada. Verifique seu e-mail para confirmar seu cadastro.');
    }

    if (!user.password) {
      throw new UnauthorizedException('Conta pendente de ativação. Verifique seu e-mail.');
    }

    const isMatch = await bcrypt.compare(loginDto.password, user.password);
    
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email: user.email, sub: user.id, type: user.type, plan_type: user.plan_type };
    
    const { password, ...userDetails } = user;

    return {
      access_token: this.jwtService.sign(payload),
      user: userDetails,
    };
  }

  async forgotPassword(email: string, isMobile: boolean = false) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // For security, don't reveal if the user exists
      return { message: 'Se o e-mail estiver cadastrado, as instruções de redefinição serão enviadas.' };
    }

    const expires = new Date();
    expires.setHours(expires.getHours() + 1); // 1 hour expiration

    if (isMobile) {
      // Generate 6-digit code for mobile
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          verification_code: code,
          token_expiration: expires,
        },
      });

      await this.mailService.sendVerificationCode(user.email, user.name, code);
    } else {
      // Generate hex token for web link
      const token = randomBytes(32).toString('hex');
      
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          activation_token: token,
          token_expiration: expires,
        },
      });

      await this.mailService.sendForgotPasswordEmail(user.email, user.name, token);
    }

    return { message: 'Se o e-mail estiver cadastrado, as instruções de redefinição serão enviadas.' };
  }

  async resetPassword(data: any) {
    const { token, code, email, password } = data;

    let user;
    if (code && email) {
      // Mobile flow with code
      user = await this.prisma.user.findFirst({
        where: {
          email,
          verification_code: code,
          token_expiration: { gte: new Date() },
        },
      });
    } else {
      // Web flow with token
      user = await this.prisma.user.findFirst({
        where: {
          activation_token: token,
          token_expiration: { gte: new Date() },
        },
      });
    }

    if (!user) {
      throw new BadRequestException('Código ou token de redefinição inválido ou expirado.');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        activation_token: null,
        verification_code: null,
        token_expiration: null,
        status: 'ativo', // Ensure user is active after password reset
      },
    });

    return { message: 'Senha redefinida com sucesso! Você já pode fazer login.' };
  }

  async sendInviteCode(token: string, email: string) {
    const invite = await this.prisma.invite.findFirst({
      where: {
        token,
        status: 'pending',
        expires_at: { gte: new Date() },
      },
    });

    if (!invite) {
      throw new BadRequestException('Convite inválido ou expirado.');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await this.prisma.invite.update({
      where: { id: invite.id },
      data: { verification_code: code },
    });

    await this.mailService.sendVerificationCode(email, invite.student_name, code);

    return { message: 'Código enviado com sucesso para o seu e-mail.' };
  }

  async acceptInvite(data: any) {
    const { token, email, password, code } = data;

    const invite = await this.prisma.invite.findFirst({
      where: {
        token,
        status: 'pending',
        verification_code: code,
        expires_at: { gte: new Date() },
      },
    });

    if (!invite) {
      throw new BadRequestException('Código de verificação incorreto ou convite expirado.');
    }

    // Check if email already exists
    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new BadRequestException('Este e-mail já está em uso.');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user and aluno in a transaction
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          name: invite.student_name,
          type: 'ALUNO',
          status: 'ativo',
        },
      });

      await tx.aluno.create({
        data: {
          user_id: user.id,
          personal_id: invite.personal_id,
          objetivo: invite.objetivo,
        },
      });

      await tx.invite.update({
        where: { id: invite.id },
        data: { 
          status: 'accepted',
          verification_code: null 
        },
      });

      return { message: 'Conta criada com sucesso! Você já pode fazer login.' };
    });
  }

  async validateActivationToken(token: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        activation_token: token,
        token_expiration: { gte: new Date() },
        status: 'pendente',
      },
    });

    if (!user) {
      throw new UnauthorizedException('Link de ativação inválido ou expirado.');
    }

    return { name: user.name, email: user.email };
  }

  async activateAccount(data: any) {
    const { token, password } = data;

    const user = await this.prisma.user.findFirst({
      where: {
        activation_token: token,
        token_expiration: { gte: new Date() },
        status: 'pendente',
      },
    });

    if (!user) {
      throw new UnauthorizedException('Link de ativação inválido ou expirado.');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        status: 'ativo',
        activation_token: null,
        token_expiration: null,
      },
    });

    return { message: 'Conta ativada com sucesso! Agora você pode fazer login.' };
  }

  async verifyEmailCode(data: any) {
    const { email, code } = data;

    const user = await this.prisma.user.findFirst({
      where: {
        email,
        verification_code: code,
        status: 'pendente',
      },
    });

    if (!user) {
      throw new BadRequestException('Código de verificação inválido ou e-mail incorreto.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        status: 'ativo',
        verification_code: null,
      },
    });

    return { message: 'E-mail verificado com sucesso! Você já pode fazer login.' };
  }

  async resendVerificationCode(email: string) {
    const user = await this.prisma.user.findFirst({
      where: { email, status: 'pendente' },
    });

    if (!user) {
      throw new BadRequestException('Usuário não encontrado ou já está ativo.');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await this.prisma.user.update({
      where: { id: user.id },
      data: { verification_code: code },
    });

    await this.mailService.sendVerificationCode(user.email, user.name, code);

    return { message: 'Novo código enviado para o seu e-mail.' };
  }
}
