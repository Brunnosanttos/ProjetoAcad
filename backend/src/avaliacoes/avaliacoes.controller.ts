import { Controller, Get, Post, Body, Param, Delete, UseGuards } from '@nestjs/common';
import { AvaliacoesService } from './avaliacoes.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('avaliacoes')
@UseGuards(JwtAuthGuard)
export class AvaliacoesController {
  constructor(private readonly avaliacoesService: AvaliacoesService) {}

  @Post()
  create(@Body() data: any) {
    return this.avaliacoesService.create(data);
  }

  @Get('aluno/:aluno_id')
  findAll(@Param('aluno_id') aluno_id: string) {
    return this.avaliacoesService.findAllByAluno(aluno_id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.avaliacoesService.findOne(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.avaliacoesService.remove(id);
  }
}
