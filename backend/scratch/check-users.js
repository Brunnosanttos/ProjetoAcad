const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: {
      name: true,
      email: true,
      type: true
    }
  });
  console.log('--- USERS IN DATABASE ---');
  console.table(users);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
