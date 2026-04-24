import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AlunosService {
  constructor(private prisma: PrismaService) {}

  async create(createData: any) {
    const { nome, email, objetivo, personalId } = createData;

    if (!personalId) {
      throw new Error('personalId é obrigatório para cadastrar um aluno.');
    }

    // Check for duplicate email first
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error(`Já existe um usuário com o e-mail "${email}".`);
    }

    const hashedPassword = await require('bcrypt').hash('123456', 10);

    // Create User → Aluno → Dieta inicial in one transaction
    const aluno = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { name: nome, email, password: hashedPassword, type: 'ALUNO' }
      });

      const novoAluno = await tx.aluno.create({
        data: {
          user_id: user.id,
          personal_id: personalId,
          objetivo: objetivo || 'Definir objetivo',
          peso_atual: createData.peso || 0,
          bf_atual: createData.bf || 0,
        }
      });

      // Automatically create an empty initial Dieta
      await tx.dieta.create({ data: { aluno_id: novoAluno.id } });

      return novoAluno;
    });

    return aluno;
  }

  findAll(personalId?: string) {
    const include = { 
      user: true, 
      evolucoes: { orderBy: { data: 'desc' as const }, take: 1 } 
    };
    
    if (personalId) {
      return this.prisma.aluno.findMany({ where: { personal_id: personalId }, include });
    }
    return this.prisma.aluno.findMany({ include });
  }

  findOne(id: string) {
    return this.prisma.aluno.findUnique({ 
      where: { id },
      include: { 
        user: true, 
        personal: { include: { user: true } },
        dietas: { 
          include: { 
            alimentos: { include: { alimento: true } }
          }
        },
        evolucoes: { orderBy: { data: 'asc' } }
      }
    });
  }

  update(id: string, updateAlunoDto: any) {
    return this.prisma.aluno.update({
      where: { id },
      data: updateAlunoDto,
    });
  }

  remove(id: string) {
    return this.prisma.aluno.delete({
      where: { id },
    });
  }
}
