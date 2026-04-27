import { Module } from '@nestjs/common';
import { NutricaoService } from './nutricao.service';
import { NutricaoController } from './nutricao.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [NutricaoController],
  providers: [NutricaoService, PrismaService],
})
export class NutricaoModule {}
