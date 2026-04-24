const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const bcrypt = require('bcrypt');

const adapter = new PrismaBetterSqlite3({ url: 'dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding data...');
  
  const hashedPassword = await bcrypt.hash('123456', 10);
  
  // Create Personal Trainer
  const user = await prisma.user.upsert({
    where: { email: 'admin@fitpro.com' },
    update: {},
    create: {
      name: 'Bruno Personal',
      email: 'admin@fitpro.com',
      password: hashedPassword,
      type: 'PERSONAL',
    }
  });

  await prisma.personal.upsert({
    where: { user_id: user.id },
    update: {},
    create: { user_id: user.id }
  });

  console.log('Seed completed! User: admin@fitpro.com / 123456');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
