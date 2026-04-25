const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Encontrar o último usuário do tipo ALUNO criado
  const lastUser = await prisma.user.findFirst({
    where: { type: 'ALUNO' },
    orderBy: { created_at: 'desc' },
  });

  if (!lastUser) {
    console.log('Nenhum aluno encontrado para excluir.');
    return;
  }

  console.log(`Excluindo aluno: ${lastUser.name} (${lastUser.email})...`);

  // Ao excluir o User, o Aluno será excluído em cascata (conforme definido no schema)
  await prisma.user.delete({
    where: { id: lastUser.id },
  });

  console.log('Aluno excluído com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
