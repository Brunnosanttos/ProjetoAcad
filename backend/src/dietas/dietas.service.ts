import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DietasService {
  constructor(private prisma: PrismaService) {}

  create(createDietaDto: any) {
    return this.prisma.dieta.create({
      data: createDietaDto,
      include: { alimentos: true },
    });
  }

  findAll(alunoId?: string, personalId?: string) {
    const include = {
      alimentos: { include: { alimento: true } },
      aluno: { include: { user: true } }
    };
    if (alunoId) {
      return this.prisma.dieta.findMany({ where: { aluno_id: alunoId }, include });
    }
    if (personalId) {
      return this.prisma.dieta.findMany({ where: { aluno: { personal_id: personalId } }, include });
    }
    return this.prisma.dieta.findMany({ include });
  }

  findOne(id: string) {
    return this.prisma.dieta.findUnique({
      where: { id },
      include: { alimentos: { include: { alimento: true } } },
    });
  }

  update(id: string, updateDietaDto: any) {
    return this.prisma.dieta.update({
      where: { id },
      data: updateDietaDto,
    });
  }

  remove(id: string) {
    return this.prisma.dieta.delete({
      where: { id },
    });
  }

  listarTodosAlimentos(search?: string) {
    return this.prisma.alimento.findMany({
      where: search ? { nome: { contains: search } } : {},
      orderBy: { nome: 'asc' },
      take: 20 // Limit for suggestions performance
    });
  }

  // Integracao REAL com Alimentos
  async buscarAlimentoExternoEGravar(nome: string) {
    const nomeBusca = nome.toLowerCase();

    // 1. Procurar localmente primeiro
    const alimentoLocal = await this.prisma.alimento.findFirst({
      where: { nome: { contains: nomeBusca } },
    });

    if (alimentoLocal) return alimentoLocal;

    // 2. Dicionário Local para Alimentos Comuns (Naturais) - Fallback rápido
    const dicionario: Record<string, any> = {
      'frango': { p: 31, c: 0, g: 3.6, k: 165 },
      'arroz': { p: 2.7, c: 28, g: 0.3, k: 130 },
      'feijao': { p: 5, c: 14, g: 0.5, k: 80 },
      'ovo': { p: 13, c: 1.1, g: 11, k: 155 },
      'banana': { p: 1.1, c: 23, g: 0.3, k: 89 },
      'batata doce': { p: 1.6, c: 20, g: 0.1, k: 86 },
      'patinho': { p: 26, c: 0, g: 7, k: 170 },
      'alcatra': { p: 22, c: 0, g: 7, k: 160 },
      'cupim': { p: 18, c: 0, g: 25, k: 300 },
      'contra file': { p: 24, c: 0, g: 13, k: 212 },
      'maminha': { p: 21, c: 0, g: 12, k: 195 },
      'picanha': { p: 19, c: 0, g: 20, k: 250 },
      'tilapia': { p: 20, c: 0, g: 1.7, k: 96 },
      'whey': { p: 80, c: 5, g: 3, k: 370 },
      'creatina': { p: 0, c: 0, g: 0, k: 0 },
      'pasta de amendoim': { p: 25, c: 15, g: 50, k: 600 },
      'aveia': { p: 14, c: 67, g: 7, k: 390 },
    };

    const chaveEncontrada = Object.keys(dicionario).find(k => nomeBusca.includes(k));
    
    if (chaveEncontrada) {
      const info = dicionario[chaveEncontrada];
      return this.prisma.alimento.create({
        data: {
          nome: nome.charAt(0).toUpperCase() + nome.slice(1),
          proteina: info.p,
          carboidrato: info.c,
          gordura: info.g,
          calorias: info.k,
          source: 'local-db'
        }
      });
    }

    // 3. Busca em API Externa (Open Food Facts) para produtos industrializados
    try {
      const axios = require('axios');
      const response = await axios.get(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${nome}&json=true&page_size=1`);
      
      if (response.data.products && response.data.products.length > 0) {
        const p = response.data.products[0];
        const nutrients = p.nutriments;
        
        const dataApi = {
          nome: p.product_name || nome,
          calorias: nutrients['energy-kcal_100g'] || nutrients['energy_100g'] / 4.184 || 0,
          proteina: nutrients['proteins_100g'] || 0,
          carboidrato: nutrients['carbohydrates_100g'] || 0,
          gordura: nutrients['fat_100g'] || 0,
          source: 'openfoodfacts',
        };

        return this.prisma.alimento.create({ data: dataApi });
      }
    } catch (err) {
      console.error('Erro ao buscar na API externa:', err.message);
    }

    // Fallback Final (Simulação educada se nada for encontrado)
    return this.prisma.alimento.create({
      data: {
        nome: `${nome} (Estimado)`,
        calorias: 100,
        proteina: 10,
        carboidrato: 10,
        gordura: 2,
        source: 'fallback'
      }
    });
  }

  async adicionarAlimentoADieta(dietaId: string, alimentoId: string, quantidade: number) {
    return this.prisma.dietaAlimento.create({
      data: {
        dieta_id: dietaId,
        alimento_id: alimentoId,
        quantidade,
        refeicao: 'Geral'
      },
      include: { alimento: true }
    });
  }

  async updateAlimentoNaDieta(id: string, quantidade: number) {
    return this.prisma.dietaAlimento.update({
      where: { id },
      data: { quantidade },
    });
  }

  async removerAlimentoDaDieta(id: string) {
    return this.prisma.dietaAlimento.delete({
      where: { id },
    });
  }
}
