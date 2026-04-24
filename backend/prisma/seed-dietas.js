const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
require('dotenv').config();

const url = process.env.DATABASE_URL?.replace('file:', '') || 'dev.db';
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('--- Atualizando Seed com Dietas ---');

  const personalUser = await prisma.user.findUnique({
    where: { email: 'admin@fitpro.com' },
    include: { personal: true }
  });

  const personalId = personalUser.personal.id;

  const alumnos = await prisma.aluno.findMany({
    where: { personal_id: personalId },
    include: { dietas: true }
  });

  for (const a of alumnos) {
    if (a.dietas.length === 0) {
      console.log(`Criando dieta inicial para ${a.id}...`);
      await prisma.dieta.create({
        data: {
          aluno_id: a.id
        }
      });
    }
  }

  console.log('--- Seed de Dietas finalizado! ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
