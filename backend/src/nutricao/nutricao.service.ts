import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NutricaoService {
  constructor(private prisma: PrismaService) {}

  async getGoal(aluno_id: string) {
    const goal = await this.prisma.nutritionalGoal.findUnique({
      where: { aluno_id },
    });
    return goal;
  }

  async saveGoal(aluno_id: string, data: any) {
    return this.prisma.nutritionalGoal.upsert({
      where: { aluno_id },
      update: data,
      create: {
        ...data,
        aluno_id,
      },
    });
  }

  async calculateTDEE(aluno_id: string, data: { weight: number, height: number, activity_level: number }) {
    const aluno = await this.prisma.aluno.findUnique({
      where: { id: aluno_id },
      include: { user: true },
    });

    if (!aluno) throw new NotFoundException('Aluno não encontrado');

    // If missing data, use defaults so calculation doesn't break
    const gender = aluno.user.gender || 'MASCULINO';
    const age = this.calculateAge(aluno.user.birth_date as any);
    const { weight, height, activity_level } = data;
    let bmr = 0;

    if (gender === 'MASCULINO') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    const tdee = bmr * activity_level;

    return {
      bmr: parseFloat(bmr.toFixed(2)),
      tdee: parseFloat(tdee.toFixed(2)),
    };
  }

  private calculateAge(birthDate: Date): number {
    if (!birthDate) return 30;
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
