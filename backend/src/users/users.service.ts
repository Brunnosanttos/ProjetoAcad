import { Injectable, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    this.logger.log(`Tentando criar usuário: ${createUserDto.email}`);

    try {
      // 1. Check if email already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: createUserDto.email },
      });

      if (existingUser) {
        if (existingUser.status === 'pendente') {
          this.logger.warn(`Usuário pendente tentando se cadastrar novamente: ${createUserDto.email}. Reenviando código.`);
          
          const newCode = Math.floor(100000 + Math.random() * 900000).toString();
          await this.prisma.user.update({
            where: { id: existingUser.id },
            data: { verification_code: newCode }
          });

          await this.mailService.sendVerificationCode(existingUser.email, existingUser.name, newCode);
          
          return { ...existingUser, verification_code: newCode, message: 'USER_PENDING' };
        }

        this.logger.warn(`Email já em uso e ativo: ${createUserDto.email}`);
        throw new BadRequestException('Este e-mail já está em uso.');
      }

      // 2. Hash password
      const salt = await bcrypt.genSalt();
      const hashedPassword = await bcrypt.hash(createUserDto.password, salt);
      
      // 3. Generate verification code
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

      // 4. Create user in database
      const user = await this.prisma.user.create({
        data: {
          ...createUserDto,
          password: hashedPassword,
          status: createUserDto.type === 'PERSONAL' ? 'pendente' : 'ativo',
          verification_code: createUserDto.type === 'PERSONAL' ? verificationCode : null,
        },
      });

      // 5. Handle Personal specific logic
      if (user.type === 'PERSONAL') {
        await this.prisma.personal.create({
          data: { user_id: user.id }
        });

        // Send verification code email
        await this.mailService.sendVerificationCode(user.email, user.name, verificationCode);
      }

      this.logger.log(`Usuário criado com sucesso: ${user.id}`);
      return user;

    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      
      this.logger.error(`Erro ao criar usuário: ${error.message}`, error.stack);
      
      // Prisma specific error for unique constraint
      if (error.code === 'P2002') {
        throw new BadRequestException('Este e-mail já está em uso.');
      }

      throw new InternalServerErrorException('Erro interno ao criar usuário.');
    }
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: { personal: true, aluno: true },
    });
  }

  findAll() {
    return this.prisma.user.findMany();
  }

  findOne(id: string) {
    return this.prisma.user.findUnique({ where: { id }, include: { personal: true, aluno: true } });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const data = { ...updateUserDto };
    
    if (data.password) {
      const salt = await bcrypt.genSalt();
      data.password = await bcrypt.hash(data.password, salt);
    }

    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  remove(id: string) {
    return this.prisma.user.delete({
      where: { id },
    });
  }
}
