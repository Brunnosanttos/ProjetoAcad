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
      // Use personalId from JWT if not provided in body
      const personalId = createAlunoDto.personalId || req.user?.personal?.id;
      return await this.alunosService.create({ ...createAlunoDto, personalId });
    } catch (err) {
      throw new BadRequestException(err.message);
    }
  }

  @Get()
  findAll(@Req() req: any, @Query('personal_id') personalId?: string) {
    // Priority: Query param (if provided) else token's personalId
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
