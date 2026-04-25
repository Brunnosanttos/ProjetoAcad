import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Req } from '@nestjs/common';
import { TreinosService } from './treinos.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('treinos')
export class TreinosController {
  constructor(private readonly treinosService: TreinosService) {}

  @Post()
  create(@Body() createTreinoDto: any, @Req() req: any) {
    const personalId = req.user?.personal?.id;
    return this.treinosService.create({ ...createTreinoDto, personal_id: personalId });
  }

  @Get()
  findAll(@Req() req: any) {
    let personalId;
    let alunoId;
    
    if (req.user?.type === 'PERSONAL') {
      personalId = req.user.personal?.id;
    } else if (req.user?.type === 'ALUNO') {
      alunoId = req.user.aluno?.id;
    }

    if (!personalId && !alunoId) {
      return []; 
    }

    return this.treinosService.findAll(personalId, alunoId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.treinosService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTreinoDto: any) {
    return this.treinosService.update(id, updateTreinoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.treinosService.remove(id);
  }
}
