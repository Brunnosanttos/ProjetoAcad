const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const users = await prisma.user.findMany({
    where: { type: 'PERSONAL' }
  });
  
  console.log('--- Personals in Users Table ---');
  console.log(users.map(u => ({ id: u.id, email: u.email })));

  const personals = await prisma.personal.findMany();
  console.log('--- Records in Personals Table ---');
  console.log(personals.map(p => ({ id: p.id, user_id: p.user_id })));

  await prisma.$disconnect();
}

check().catch(console.error);
