import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, BadRequestException, Req } from '@nestjs/common';
import { AlunosService } from './alunos.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('alunos')
export class AlunosController {
  constructor(private readonly alunosService: AlunosService) {}

  @Post()
  async create(@Body() createAlunoDto: any, @Req() req: any) {
    try {
      const personalId = createAlunoDto.personalId || req.user?.personal?.id;
      return await this.alunosService.create({ ...createAlunoDto, personalId });
    } catch (err) {
      throw new BadRequestException(err.message);
    }
  }

  @Post(':id/reenviar-convite')
  async reenviarConvite(@Param('id') id: string) {
    try {
      return await this.alunosService.reenviarConvite(id);
    } catch (err) {
      throw new BadRequestException(err.message);
    }
  }

  @Post(':id/treinos')
  async vincularTreino(@Param('id') id: string, @Body('treino_id') treinoId: string) {
    try {
      return await this.alunosService.vincularTreino(id, treinoId);
    } catch (err) {
      throw new BadRequestException('Erro ao vincular treino. O treino já pode estar vinculado.');
    }
  }

  @Delete(':id/treinos/:treinoId')
  async desvincularTreino(@Param('id') id: string, @Param('treinoId') treinoId: string) {
    return await this.alunosService.desvincularTreino(id, treinoId);
  }

  @Get('engagement/weekly')
  getWeeklyEngagement(@Req() req: any, @Query('personal_id') personalId?: string) {
    const pid = personalId && personalId !== 'undefined' ? personalId : req.user?.personal?.id;
    return this.alunosService.getWeeklyEngagement(pid);
  }

  @Get()
  findAll(@Req() req: any, @Query('personal_id') personalId?: string) {
    const pid = personalId && personalId !== 'undefined' ? personalId : req.user?.personal?.id;
    return this.alunosService.findAll(pid);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.alunosService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAlunoDto: any) {
    return this.alunosService.update(id, updateAlunoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.alunosService.remove(id);
  }
}
