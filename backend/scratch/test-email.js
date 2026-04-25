const nodemailer = require('nodemailer');
require('dotenv').config();

async function testEmail() {
  console.log('--- Testando Configuração de E-mail ---');
  console.log(`Host: ${process.env.MAIL_HOST}`);
  console.log(`User: ${process.env.MAIL_USER}`);
  
  if (!process.env.MAIL_USER || process.env.MAIL_USER.includes('seu-email')) {
    console.error('ERRO: Você precisa configurar seu e-mail no arquivo .env primeiro!');
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT),
    secure: process.env.MAIL_SECURE === 'true',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  try {
    console.log('Tentando conectar ao servidor SMTP...');
    await transporter.verify();
    console.log('✅ Conexão bem-sucedida!');

    console.log('Enviando e-mail de teste...');
    const info = await transporter.sendMail({
      from: `"FitPro Teste" <${process.env.MAIL_FROM}>`,
      to: process.env.MAIL_USER, // Envia para si mesmo
      subject: 'Teste de Configuração FitPro 🏋️',
      text: 'Se você recebeu este e-mail, a configuração do Gmail no FitPro está funcionando perfeitamente!',
      html: '<h1>Sucesso!</h1><p>A configuração do Gmail no <b>FitPro</b> está funcionando perfeitamente!</p>',
    });

    console.log(`✅ E-mail enviado! MessageId: ${info.messageId}`);
    console.log('Verifique sua caixa de entrada (e a pasta de spam).');
  } catch (error) {
    console.error('❌ Erro ao enviar e-mail:');
    console.error(error.message);
    if (error.message.includes('Invalid login')) {
      console.log('\nDICA: Verifique se a "Senha de App" está correta e se o e-mail no .env não tem espaços.');
    }
  }
}

testEmail();
