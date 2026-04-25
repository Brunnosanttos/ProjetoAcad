const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkPersonals() {
  const personals = await prisma.personal.findMany({
    include: { user: true }
  });
  console.log('--- Personals ---');
  console.table(personals.map(p => ({
    id: p.id,
    userId: p.user_id,
    name: p.user.name,
    email: p.user.email
  })));
  await prisma.$disconnect();
}

checkPersonals();
