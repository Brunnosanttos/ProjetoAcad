import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { NutricaoService } from './nutricao.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('nutricao')
@UseGuards(JwtAuthGuard)
export class NutricaoController {
  constructor(private readonly nutricaoService: NutricaoService) {}

  @Get('aluno/:aluno_id')
  getGoal(@Param('aluno_id') aluno_id: string) {
    return this.nutricaoService.getGoal(aluno_id);
  }

  @Post('aluno/:aluno_id')
  saveGoal(@Param('aluno_id') aluno_id: string, @Body() data: any) {
    return this.nutricaoService.saveGoal(aluno_id, data);
  }

  @Post('calcular-tdee/:aluno_id')
  calculateTDEE(@Param('aluno_id') aluno_id: string, @Body() data: any) {
    return this.nutricaoService.calculateTDEE(aluno_id, data);
  }
}
