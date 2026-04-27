import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AvaliacoesService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    const { aluno_id, ...measurements } = data;

    const aluno = await this.prisma.aluno.findUnique({
      where: { id: aluno_id },
      include: { user: true },
    });

    if (!aluno) throw new NotFoundException('Aluno não encontrado');

    // Cálculo Automático de BF% se houver dobras
    let percentual_gordura = data.percentual_gordura;
    
    if (!percentual_gordura && this.hasRequiredFolds(data) && aluno.user.gender && aluno.user.birth_date) {
      percentual_gordura = this.calculateBodyFat(data, aluno.user.gender, aluno.user.birth_date);
    }

    // Calcular Massa Magra e Gorda se tivermos BF e Peso
    let massa_gorda = null;
    let massa_magra = null;
    if (percentual_gordura && data.peso) {
      massa_gorda = parseFloat(((data.peso * percentual_gordura) / 100).toFixed(2));
      massa_magra = parseFloat((data.peso - massa_gorda).toFixed(2));
    }

    return this.prisma.avaliacaoFisica.create({
      data: {
        ...measurements,
        aluno_id,
        percentual_gordura,
        massa_gorda,
        massa_magra,
      },
    });
  }

  async findAllByAluno(aluno_id: string) {
    return this.prisma.avaliacaoFisica.findMany({
      where: { aluno_id },
      orderBy: { data: 'desc' },
    });
  }

  async findOne(id: string) {
    const avaliacao = await this.prisma.avaliacaoFisica.findUnique({
      where: { id },
    });
    if (!avaliacao) throw new NotFoundException('Avaliação não encontrada');
    return avaliacao;
  }

  async remove(id: string) {
    return this.prisma.avaliacaoFisica.delete({
      where: { id },
    });
  }

  private hasRequiredFolds(data: any): boolean {
    const folds = [
      'dobra_tricipital', 'dobra_subescapular', 'dobra_suprailiaca',
      'dobra_abdominal', 'dobra_peitoral', 'dobra_axilar_media', 'dobra_coxa'
    ];
    // Se tiver pelo menos as 7 dobras, calculamos Pollock 7
    return folds.every(f => data[f] !== undefined && data[f] !== null);
  }

  private calculateBodyFat(data: any, gender: string, birthDate: Date): number {
    const sum7 = 
      data.dobra_tricipital + data.dobra_subescapular + data.dobra_suprailiaca +
      data.dobra_abdominal + data.dobra_peitoral + data.dobra_axilar_media + data.dobra_coxa;

    const age = this.calculateAge(birthDate);
    let density = 0;

    if (gender === 'MASCULINO') {
      density = 1.112 - (0.00043499 * sum7) + (0.00000055 * Math.pow(sum7, 2)) - (0.00028826 * age);
    } else {
      density = 1.097 - (0.00046971 * sum7) + (0.00000056 * Math.pow(sum7, 2)) - (0.00012828 * age);
    }

    const bf = ((4.95 / density) - 4.50) * 100;
    return parseFloat(bf.toFixed(2));
  }

  private calculateAge(birthDate: Date): number {
    if (!birthDate) return 30; // Default age if not provided
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }
}
