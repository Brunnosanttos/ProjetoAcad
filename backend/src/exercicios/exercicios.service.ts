import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExerciciosService {
  constructor(private prisma: PrismaService) {}

  findAll(search?: string, personalId?: string) {
    return this.prisma.exercicio.findMany({
      where: {
        AND: [
          // global OR owned by this personal
          {
            OR: [
              { personal_id: null },
              { personal_id: personalId ?? undefined },
            ]
          },
          // optional search filter
          search ? { nome: { contains: search } } : {}
        ]
      },
      orderBy: { nome: 'asc' },
    });
  }

  create(data: { nome: string; descricao?: string; video_url?: string; personal_id?: string }) {
    return this.prisma.exercicio.create({ 
      data: {
        nome: data.nome,
        descricao: data.descricao,
        video_url: data.video_url,
        personal_id: data.personal_id,
        musculo: 'Geral' // Default value
      } 
    });
  }
}
