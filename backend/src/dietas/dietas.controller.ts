import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { DietasService } from './dietas.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('dietas')
export class DietasController {
  constructor(private readonly dietasService: DietasService) {}

  @Post()
  create(@Body() createDietaDto: any) {
    return this.dietasService.create(createDietaDto);
  }

  @Get()
  findAll(@Query('aluno_id') alunoId?: string, @Query('personal_id') personalId?: string) {
    return this.dietasService.findAll(alunoId, personalId);
  }

  @Get('alimentos/buscar')
  buscarAlimento(@Query('nome') nome: string) {
    return this.dietasService.buscarAlimentoExternoEGravar(nome);
  }

  @Get('alimentos')
  listarTodosAlimentos(@Query('search') search?: string) {
    return this.dietasService.listarTodosAlimentos(search);
  }

  @Post(':id/alimentos')
  adicionarAlimento(@Param('id') id: string, @Body() body: { alimento_id: string, quantidade: number }) {
    return this.dietasService.adicionarAlimentoADieta(id, body.alimento_id, body.quantidade);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.dietasService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDietaDto: any) {
    return this.dietasService.update(id, updateDietaDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.dietasService.remove(id);
  }

  @Patch('alimentos/:id')
  updateAlimento(@Param('id') id: string, @Body() body: { quantidade: number }) {
    return this.dietasService.updateAlimentoNaDieta(id, body.quantidade);
  }

  @Delete('alimentos/:id')
  removerAlimento(@Param('id') id: string) {
    return this.dietasService.removerAlimentoDaDieta(id);
  }
}
