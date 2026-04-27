import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AlunosModule } from './alunos/alunos.module';
import { TreinosModule } from './treinos/treinos.module';
import { DietasModule } from './dietas/dietas.module';
import { EvolucaoModule } from './evolucao/evolucao.module';
import { ExerciciosModule } from './exercicios/exercicios.module';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { MailModule } from './mail/mail.module';
import { InvitesModule } from './invites/invites.module';

import { UploadsController } from './uploads/uploads.controller';
import { AvaliacoesModule } from './avaliacoes/avaliacoes.module';
import { NutricaoModule } from './nutricao/nutricao.module';

@Module({
  imports: [
    AuthModule, 
    UsersModule, 
    AlunosModule, 
    TreinosModule, 
    DietasModule, 
    EvolucaoModule, 
    ExerciciosModule, 
    PrismaModule, 
    MailModule,
    InvitesModule,
    AvaliacoesModule,
    NutricaoModule
  ],
  controllers: [AppController, UploadsController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
