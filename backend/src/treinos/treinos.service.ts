import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TreinosService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    const { exercicios, ...treinoData } = data;
    
    return this.prisma.treino.create({
      data: {
        ...treinoData,
        exercicios: {
          create: exercicios.map((ex: any) => ({
            exercicio_id: ex.exercicio_id,
            series: Number(ex.series),
            repeticoes: String(ex.repeticoes),
            carga: String(ex.carga || ''),
          })),
        },
      },
      include: { exercicios: { include: { exercicio: true } } },
    });
  }

  findAll(personalId?: string, alunoId?: string) {
    const where: any = {};
    if (personalId) where.personal_id = personalId;
    if (alunoId) where.alunos_vinculados = { some: { aluno_id: alunoId } };

    return this.prisma.treino.findMany({
      where,
      include: {
        _count: { select: { exercicios: true } }
      }
    });
  }

  findOne(id: string) {
    return this.prisma.treino.findUnique({
      where: { id },
      include: { exercicios: { include: { exercicio: true } } },
    });
  }

  update(id: string, updateTreinoDto: any) {
    return this.prisma.treino.update({
      where: { id },
      data: updateTreinoDto,
    });
  }

  remove(id: string) {
    return this.prisma.treino.delete({
      where: { id },
    });
  }
}
