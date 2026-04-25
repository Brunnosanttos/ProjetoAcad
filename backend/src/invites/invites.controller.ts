import { Controller, Post, Get, Body, Param, UseGuards, Request, Delete, BadRequestException, NotFoundException } from '@nestjs/common';
import { InvitesService } from './invites.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('invites')
export class InvitesController {
  constructor(private readonly invitesService: InvitesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Request() req: any, @Body('student_name') studentName: string, @Body('objetivo') objetivo?: string) {
    try {
      const user = req.user;
      // Detailed logging for ID finding
      const userId = user.sub || user.userId || user.id || user.id_user;
      
      if (!userId) {
        throw new BadRequestException('ID do usuário não encontrado no token de acesso.');
      }

      const personal = await this.invitesService.findPersonalByUserId(userId);

      if (!personal) {
        throw new NotFoundException(`Perfil de personal não encontrado para o usuário ID: ${userId}`);
      }

      const invite = await this.invitesService.createInvite(personal.id, studentName, objetivo);
      const appUrl = process.env.APP_URL || 'http://localhost:3000';
      
      return {
        ...invite,
        invite_link: `${appUrl}/convite/${invite.token}`
      };
    } catch (err) {
      return {
        statusCode: err.status || 500,
        message: err.message || 'Erro interno ao gerar convite',
        error: err.name
      };
    }
  }

  @Get(':token')
  validate(@Param('token') token: string) {
    return this.invitesService.validateInvite(token);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async list(@Request() req: any) {
    const user = req.user;
    const userId = user.userId || user.sub || user.id;
    const personal = await this.invitesService.findPersonalByUserId(userId);
    
    if (!personal) throw new NotFoundException('Personal não encontrado.');
    
    return this.invitesService.getInvitesByPersonal(personal.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Request() req: any, @Param('id') id: string) {
    const user = req.user;
    const userId = user.userId || user.sub || user.id;
    const personal = await this.invitesService.findPersonalByUserId(userId);
    
    if (!personal) throw new NotFoundException('Personal não encontrado.');
    
    return this.invitesService.deleteInvite(id, personal.id);
  }
}
