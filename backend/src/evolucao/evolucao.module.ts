import { Module } from '@nestjs/common';
import { EvolucaoService } from './evolucao.service';
import { EvolucaoController } from './evolucao.controller';

@Module({
  controllers: [EvolucaoController],
  providers: [EvolucaoService],
})
export class EvolucaoModule {}
