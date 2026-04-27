import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EvolucaoService {
  constructor(private prisma: PrismaService) {}

  async create(createEvolucaoDto: any) {
    return this.prisma.$transaction(async (tx) => {
      const evolucao = await tx.evolucao.create({
        data: createEvolucaoDto,
      });

      // No longer updating aluno.peso_atual as it was removed from schema
      return evolucao;
    });
  }

  findAll(alunoId?: string) {
    if (alunoId) {
      return this.prisma.evolucao.findMany({ 
        where: { aluno_id: alunoId },
        orderBy: { data: 'desc' }
      });
    }
    return this.prisma.evolucao.findMany({ orderBy: { data: 'desc' } });
  }

  findOne(id: string) {
    return this.prisma.evolucao.findUnique({ where: { id } });
  }

  update(id: string, updateEvolucaoDto: any) {
    return this.prisma.evolucao.update({
      where: { id },
      data: updateEvolucaoDto,
    });
  }

  remove(id: string) {
    return this.prisma.evolucao.delete({
      where: { id },
    });
  }
}
