import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { EvolucaoService } from './evolucao.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('evolucao')
export class EvolucaoController {
  constructor(private readonly evolucaoService: EvolucaoService) {}

  @Post()
  create(@Body() createEvolucaoDto: any) {
    return this.evolucaoService.create(createEvolucaoDto);
  }

  @Get()
  findAll(@Query('aluno_id') alunoId?: string) {
    return this.evolucaoService.findAll(alunoId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.evolucaoService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEvolucaoDto: any) {
    return this.evolucaoService.update(id, updateEvolucaoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.evolucaoService.remove(id);
  }
}
