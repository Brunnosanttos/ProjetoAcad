import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'smtp.ethereal.email',
      port: parseInt(process.env.MAIL_PORT || '587'),
      secure: process.env.MAIL_SECURE === 'true',
      auth: {
        user: process.env.MAIL_USER || '',
        pass: process.env.MAIL_PASS || '',
      },
    });
  }

  private buildInviteHtml(name: string, link: string): string {
    return `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head><meta charset="UTF-8" /><title>Ative sua conta FitPro</title></head>
      <body style="margin:0;padding:0;background:#020617;font-family:Inter,Arial,sans-serif;color:#e2e8f0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
          <tr><td align="center">
            <table width="560" cellpadding="0" cellspacing="0"
              style="background:#0f172a;border-radius:20px;border:1px solid rgba(255,255,255,0.08);overflow:hidden;">
              <!-- Header -->
              <tr>
                <td style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px 40px;text-align:center;">
                  <h1 style="margin:0;font-size:28px;font-weight:800;color:#fff;letter-spacing:-0.5px;">
                    Fit<span style="color:#a5f3fc;">Pro</span>
                  </h1>
                  <p style="margin:6px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">Plataforma de Elite para Personal Trainers</p>
                </td>
              </tr>
              <!-- Body -->
              <tr>
                <td style="padding:40px;">
                  <h2 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#f1f5f9;">
                    Olá, ${name}! 👋
                  </h2>
                  <p style="margin:0 0 24px;color:#94a3b8;line-height:1.7;font-size:15px;">
                    Seu personal trainer te cadastrou no <strong style="color:#818cf8;">FitPro</strong>.
                    Para acessar seus treinos e dietas, você precisa ativar sua conta criando uma senha.
                  </p>
                  <div style="text-align:center;margin:32px 0;">
                    <a href="${link}"
                      style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;
                             font-weight:700;font-size:16px;text-decoration:none;padding:16px 40px;
                             border-radius:14px;letter-spacing:0.2px;box-shadow:0 8px 24px rgba(99,102,241,0.35);">
                      ✅ Ativar Minha Conta
                    </a>
                  </div>
                  <p style="margin:24px 0 8px;color:#64748b;font-size:13px;text-align:center;">
                    Ou copie e cole este link no seu navegador:
                  </p>
                  <p style="margin:0;background:#1e293b;border-radius:10px;padding:12px 16px;
                            font-size:12px;color:#818cf8;word-break:break-all;text-align:center;">
                    ${link}
                  </p>
                  <p style="margin:28px 0 0;color:#475569;font-size:13px;line-height:1.6;">
                    ⚠️ Este link é válido por <strong>24 horas</strong>. Após expirar, peça ao seu personal
                    para reenviar o convite.
                  </p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.05);text-align:center;">
                  <p style="margin:0;color:#334155;font-size:12px;">
                    Você recebeu este email porque foi cadastrado no FitPro. Se não reconhece, ignore.
                  </p>
                </td>
              </tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `;
  }

  private buildResetPasswordHtml(name: string, link: string): string {
    return `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head><meta charset="UTF-8" /><title>Redefina sua senha FitPro</title></head>
      <body style="margin:0;padding:0;background:#020617;font-family:Inter,Arial,sans-serif;color:#e2e8f0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
          <tr><td align="center">
            <table width="560" cellpadding="0" cellspacing="0"
              style="background:#0f172a;border-radius:20px;border:1px solid rgba(255,255,255,0.08);overflow:hidden;">
              <!-- Header -->
              <tr>
                <td style="background:linear-gradient(135deg,#f43f5e,#fb7185);padding:32px 40px;text-align:center;">
                  <h1 style="margin:0;font-size:28px;font-weight:800;color:#fff;letter-spacing:-0.5px;">
                    Fit<span style="color:#ffe4e6;">Pro</span>
                  </h1>
                  <p style="margin:6px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">Recuperação de Acesso</p>
                </td>
              </tr>
              <!-- Body -->
              <tr>
                <td style="padding:40px;">
                  <h2 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#f1f5f9;">
                    Esqueceu sua senha? 🔐
                  </h2>
                  <p style="margin:0 0 24px;color:#94a3b8;line-height:1.7;font-size:15px;">
                    Olá, <strong>${name}</strong>. Recebemos uma solicitação para redefinir a senha da sua conta no FitPro. 
                    Se você não solicitou isso, pode ignorar este e-mail com segurança.
                  </p>
                  <div style="text-align:center;margin:32px 0;">
                    <a href="${link}"
                      style="display:inline-block;background:linear-gradient(135deg,#f43f5e,#fb7185);color:#fff;
                             font-weight:700;font-size:16px;text-decoration:none;padding:16px 40px;
                             border-radius:14px;letter-spacing:0.2px;box-shadow:0 8px 24px rgba(244,63,94,0.35);">
                      🚀 Redefinir Minha Senha
                    </a>
                  </div>
                  <p style="margin:24px 0 8px;color:#64748b;font-size:13px;text-align:center;">
                    Ou copie e cole este link no seu navegador:
                  </p>
                  <p style="margin:0;background:#1e293b;border-radius:10px;padding:12px 16px;
                             font-size:12px;color:#fb7185;word-break:break-all;text-align:center;">
                    ${link}
                  </p>
                  <p style="margin:28px 0 0;color:#475569;font-size:13px;line-height:1.6;">
                    ⚠️ Este link é válido por apenas <strong>1 hora</strong> por motivos de segurança.
                  </p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.05);text-align:center;">
                  <p style="margin:0;color:#334155;font-size:12px;">
                    FitPro - Acelerando sua evolução física.
                  </p>
                </td>
              </tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `;
  }

  async sendForgotPasswordEmail(to: string, name: string, token: string): Promise<void> {
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const link = `${appUrl}/redefinir-senha?token=${token}`;

    if (!process.env.MAIL_HOST || !process.env.MAIL_USER) {
      this.logger.warn('--- AVISO: SMTP não configurado (Forgot Password) ---');
      this.logger.warn(`Usuário: ${name} (${to})`);
      this.logger.warn(`Link de Reset: ${link}`);
      this.logger.warn('----------------------------------------------------');
      return;
    }

    try {
      await this.transporter.sendMail({
        from: `"FitPro Support" <${process.env.MAIL_FROM}>`,
        to,
        subject: '🔐 Redefinição de Senha - FitPro',
        html: this.buildResetPasswordHtml(name, link),
      });
      this.logger.log(`Password reset email sent to ${to}`);
    } catch (err) {
      this.logger.error(`Failed to send forgot password email to ${to}: ${err.message}`);
    }
  }

  async sendInvite(to: string, name: string, token: string): Promise<void> {
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const link = `${appUrl}/ativar?token=${token}`;

    // If no SMTP configured, just log the link and return
    if (!process.env.MAIL_HOST || !process.env.MAIL_USER) {
      this.logger.warn('--- AVISO: SMTP não configurado ---');
      this.logger.warn(`Aluno: ${name} (${to})`);
      this.logger.warn(`Link de Ativação: ${link}`);
      this.logger.warn('----------------------------------');
      return;
    }

    try {
      const info = await this.transporter.sendMail({
        from: `"FitPro" <${process.env.MAIL_FROM || 'noreply@fitpro.com'}>`,
        to,
        subject: '🏋️ Ative sua conta FitPro e comece seus treinos!',
        html: this.buildInviteHtml(name, link),
      });
      this.logger.log(`Invite email sent to ${to} — messageId: ${info.messageId}`);
    } catch (err) {
      this.logger.error(`Failed to send invite email to ${to}: ${err.message}`);
    }
  }

  async sendVerificationCode(to: string, name: string, code: string): Promise<void> {
    if (!process.env.MAIL_HOST || !process.env.MAIL_USER) {
      this.logger.warn(`--- CÓDIGO DE VERIFICAÇÃO (${to}): ${code} ---`);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: `"FitPro Segurança" <${process.env.MAIL_FROM}>`,
        to,
        subject: `${code} é seu código de verificação FitPro`,
        html: `
          <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; color: #333;">
            <h2 style="color: #6366f1;">Verificação de E-mail</h2>
            <p>Olá, <b>${name}</b>!</p>
            <p>Você está criando sua conta no FitPro. Use o código abaixo para confirmar seu e-mail:</p>
            <div style="background: #f3f4f6; padding: 20px; border-radius: 10px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1f2937; margin: 20px 0;">
              ${code}
            </div>
            <p style="font-size: 12px; color: #6b7280;">Este código expira em 10 minutos. Se você não solicitou este cadastro, ignore este e-mail.</p>
          </div>
        `,
      });
      this.logger.log(`Verification code sent to ${to}`);
    } catch (err) {
      this.logger.error(`Failed to send verification code to ${to}: ${err.message}`);
    }
  }
}
