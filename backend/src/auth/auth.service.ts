import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status !== 'ativo') {
      throw new UnauthorizedException('Conta ainda não ativada. Verifique seu e-mail para definir sua senha.');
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
}
