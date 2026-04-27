const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Limpando tabela de usuários...');
  try {
    const deleted = await prisma.user.deleteMany({});
    console.log(`Sucesso: ${deleted.count} usuários removidos.`);
  } catch (error) {
    console.error('Erro ao limpar usuários:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
