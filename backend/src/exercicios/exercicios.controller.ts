import { Controller, Get, Post, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ExerciciosService } from './exercicios.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('exercicios')
export class ExerciciosController {
  constructor(private readonly exerciciosService: ExerciciosService) {}

  @Get()
  findAll(@Query('search') search?: string, @Req() req?: any) {
    const personalId = req?.user?.personal?.id;
    return this.exerciciosService.findAll(search, personalId);
  }

  @Post()
  create(@Body() data: any, @Req() req: any) {
    const personalId = req?.user?.personal?.id;
    return this.exerciciosService.create({ ...data, personal_id: personalId });
  }
}
