import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import * as crypto from 'crypto';

@Injectable()
export class AlunosService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  async create(createData: any) {
    const { nome, email, objetivo, personalId } = createData;

    if (!personalId) {
      throw new Error('personalId é obrigatório para cadastrar um aluno.');
    }

    // Check for duplicate email
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error(`Já existe um usuário com o e-mail "${email}".`);
    }

    // Generate a cryptographically secure activation token
    const activationToken = crypto.randomBytes(32).toString('hex');
    const tokenExpiration = new Date(Date.now() + 24 * 60 * 60 * 1000); // +24h

    // Create User (no password) → Aluno → Dieta inicial
    const aluno = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: nome,
          email,
          password: null,       // set only after activation
          type: 'ALUNO',
          status: 'pendente',
          activation_token: activationToken,
          token_expiration: tokenExpiration,
        },
      });

      const novoAluno = await tx.aluno.create({
        data: {
          user_id: user.id,
          personal_id: personalId,
          objetivo: objetivo || 'Definir objetivo',
        },
      });

      // Create initial empty Dieta
      await tx.dieta.create({ data: { aluno_id: novoAluno.id, nome: 'Dieta Principal' } });

      return { ...novoAluno, user };
    });

    // Send invite email (non-blocking — errors are logged, not thrown)
    await this.mailService.sendInvite(email, nome, activationToken);

    // Build the activation link so the personal can copy it as fallback
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const activationLink = `${appUrl}/ativar?token=${activationToken}`;

    return { ...aluno, activationLink };
  }

  async reenviarConvite(alunoId: string) {
    // Find aluno and its user
    const aluno = await this.prisma.aluno.findUnique({
      where: { id: alunoId },
      include: { user: true },
    });
    if (!aluno) throw new Error('Aluno não encontrado.');
    if (aluno.user.status === 'ativo') {
      throw new Error('A conta deste aluno já está ativa. Não é necessário reenviar o convite.');
    }

    // Generate a fresh token
    const activationToken = crypto.randomBytes(32).toString('hex');
    const tokenExpiration = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: aluno.user_id },
      data: { activation_token: activationToken, token_expiration: tokenExpiration, status: 'pendente' },
    });

    await this.mailService.sendInvite(aluno.user.email, aluno.user.name, activationToken);

    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const activationLink = `${appUrl}/ativar?token=${activationToken}`;

    return { message: 'Convite reenviado com sucesso.', activationLink };
  }

  async vincularTreino(alunoId: string, treinoId: string) {
    return this.prisma.treinoAluno.create({
      data: { aluno_id: alunoId, treino_id: treinoId }
    });
  }

  async desvincularTreino(alunoId: string, treinoId: string) {
    return this.prisma.treinoAluno.deleteMany({
      where: { aluno_id: alunoId, treino_id: treinoId }
    });
  }

  findAll(personalId?: string) {
    const include = {
      user: true,
      evolucoes: { orderBy: { data: 'desc' as const }, take: 1 },
    };
    if (personalId) {
      return this.prisma.aluno.findMany({ where: { personal_id: personalId }, include });
    }
    return this.prisma.aluno.findMany({ include });
  }

  async findOne(id: string) {
    let aluno = await this.prisma.aluno.findUnique({
      where: { id },
      include: {
        user: true,
        personal: { include: { user: true } },
        dietas: { include: { alimentos: { include: { alimento: true } } } },
        evolucoes: { orderBy: { data: 'asc' } },
        avaliacoes_fisicas: { orderBy: { data: 'desc' } },
        treinos_vinculados: { include: { treino: { include: { _count: { select: { exercicios: true } } } } } }
      },
    });

    if (aluno && (!aluno.dietas || aluno.dietas.length === 0)) {
      const novaDieta = await this.prisma.dieta.create({
        data: { aluno_id: aluno.id, nome: 'Dieta Principal' },
        include: { alimentos: { include: { alimento: true } } }
      });
      aluno.dietas = [novaDieta];
    }

    return aluno;
  }

  update(id: string, updateAlunoDto: any) {
    return this.prisma.aluno.update({ where: { id }, data: updateAlunoDto });
  }

  remove(id: string) {
    return this.prisma.aluno.delete({ where: { id } });
  }
}
