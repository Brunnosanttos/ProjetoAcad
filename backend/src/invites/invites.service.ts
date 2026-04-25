import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class InvitesService {
  constructor(public prisma: PrismaService) {}

  async findPersonalByUserId(userId: string) {
    if (!userId) return null;
    return this.prisma.personal.findUnique({
      where: { user_id: userId }
    });
  }

  async createInvite(personalId: string, studentName: string, objetivo?: string) {
    const token = crypto.randomBytes(16).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 dias

    return this.prisma.invite.create({
      data: {
        personal_id: personalId,
        student_name: studentName,
        objetivo,
        token,
        expires_at: expiresAt,
      },
    });
  }

  async validateInvite(token: string) {
    const invite = await this.prisma.invite.findUnique({
      where: { token },
      include: {
        personal: {
          include: { user: true }
        }
      }
    });

    if (!invite || invite.status !== 'pending' || invite.expires_at < new Date()) {
      throw new NotFoundException('Convite inválido ou expirado.');
    }

    return {
      student_name: invite.student_name,
      personal_name: invite.personal.user.name,
    };
  }

  async getInvitesByPersonal(personalId: string) {
    return this.prisma.invite.findMany({
      where: { personal_id: personalId },
      orderBy: { created_at: 'desc' },
    });
  }

  async deleteInvite(id: string, personalId: string) {
    return this.prisma.invite.delete({
      where: { id, personal_id: personalId },
    });
  }
}
