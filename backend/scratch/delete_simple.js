const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  try {
    const lastUser = await prisma.user.findFirst({
      where: { type: 'ALUNO' },
      orderBy: { created_at: 'desc' }
    });
    if (lastUser) {
      console.log(`Deletando ${lastUser.email}...`);
      await prisma.user.delete({ where: { id: lastUser.id } });
      console.log('Deletado com sucesso!');
    } else {
      console.log('Nenhum aluno encontrado.');
    }
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}
run();
