const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
require('dotenv').config();

const url = process.env.DATABASE_URL?.replace('file:', '') || 'dev.db';
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('--- Iniciando Seed ---');

  // 1. Garantir que o Personal (Bruno) existe
  let personalUser = await prisma.user.findUnique({
    where: { email: 'admin@fitpro.com' },
    include: { personal: true }
  });

  if (!personalUser) {
    console.log('Criando usuário admin...');
    personalUser = await prisma.user.create({
      data: {
        name: "Bruno Personal",
        email: "admin@fitpro.com",
        password: "123", // Note: Seed uses plain text for simplicity in this script, though app uses bcrypt
        type: "PERSONAL",
        personal: { create: {} }
      },
      include: { personal: true }
    });
  } else if (!personalUser.personal) {
    console.log('Criando registro de Personal para o admin...');
    await prisma.personal.create({
      data: { user_id: personalUser.id }
    });
    personalUser = await prisma.user.findUnique({
      where: { email: 'admin@fitpro.com' },
      include: { personal: true }
    });
  }

  const personalId = personalUser.personal.id;
  console.log('Personal ID:', personalId);

  // 2. Criar Alunos de Teste
  const students = [
    { name: 'Ricardo Silva', email: 'ricardo@email.com', objetivo: 'Hipertrofia', peso: 85, bf: 18 },
    { name: 'Ana Oliveira', email: 'ana@email.com', objetivo: 'Emagrecimento', peso: 72, bf: 24 },
    { name: 'Juliana Costa', email: 'juliana@email.com', objetivo: 'Performance', peso: 64, bf: 14 },
  ];

  for (const s of students) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        name: s.name,
        email: s.email,
        password: '123',
        type: 'ALUNO',
        aluno: {
          create: {
            personal_id: personalId,
            objetivo: s.objetivo,
            peso_atual: s.peso,
            bf_atual: s.bf
          }
        }
      }
    });
    console.log(`Aluno garantido: ${user.name}`);
  }

  console.log('--- Seed finalizado com sucesso! ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
