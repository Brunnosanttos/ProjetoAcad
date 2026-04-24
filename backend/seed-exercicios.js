const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const adapter = new PrismaBetterSqlite3({ url: 'dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  const exercicios = [
    // PEITO
    { nome: 'Supino Reto', descricao: 'Peito' },
    { nome: 'Supino Inclinado', descricao: 'Peito' },
    { nome: 'Supino Declinado', descricao: 'Peito' },
    { nome: 'Supino Reto Halteres', descricao: 'Peito' },
    { nome: 'Supino Inclinado Halteres', descricao: 'Peito' },
    { nome: 'Crucifixo Reto', descricao: 'Peito' },
    { nome: 'Crucifixo Inclinado', descricao: 'Peito' },
    { nome: 'Cross Over', descricao: 'Peito' },
    { nome: 'Peck Deck', descricao: 'Peito' },
    { nome: 'Flexão de Braço', descricao: 'Peito' },
    { nome: 'Pullover', descricao: 'Peito / Costas' },

    // COSTAS
    { nome: 'Puxada Aberta', descricao: 'Costas' },
    { nome: 'Puxada Fechada', descricao: 'Costas' },
    { nome: 'Puxada Neutra', descricao: 'Costas' },
    { nome: 'Remada Curvada', descricao: 'Costas' },
    { nome: 'Remada Unilateral', descricao: 'Costas' },
    { nome: 'Remada Sentado Cabo', descricao: 'Costas' },
    { nome: 'Remada Cavalinho', descricao: 'Costas' },
    { nome: 'Remada Fechada', descricao: 'Costas' },
    { nome: 'Levantamento Terra', descricao: 'Costas / Pernas' },
    { nome: 'Barra Fixa', descricao: 'Costas' },
    { nome: 'Serrote', descricao: 'Costas' },
    { nome: 'Hiperextensão Lombar', descricao: 'Lombar' },
    { nome: 'Good Morning', descricao: 'Lombar' },

    // OMBROS
    { nome: 'Desenvolvimento Ombro', descricao: 'Ombros' },
    { nome: 'Desenvolvimento Arnold', descricao: 'Ombros' },
    { nome: 'Desenvolvimento Halteres', descricao: 'Ombros' },
    { nome: 'Elevação Lateral', descricao: 'Ombros' },
    { nome: 'Elevação Frontal', descricao: 'Ombros' },
    { nome: 'Elevação Posterior', descricao: 'Ombros' },
    { nome: 'Pássaro', descricao: 'Ombros' },
    { nome: 'Encolhimento de Ombros', descricao: 'Trapézio' },
    { nome: 'Crucifixo Inverso', descricao: 'Ombros' },

    // BÍCEPS
    { nome: 'Rosca Direta', descricao: 'Bíceps' },
    { nome: 'Rosca Alternada', descricao: 'Bíceps' },
    { nome: 'Rosca Martelo', descricao: 'Bíceps' },
    { nome: 'Rosca Scott', descricao: 'Bíceps' },
    { nome: 'Rosca Concentrada', descricao: 'Bíceps' },
    { nome: 'Rosca Inversa', descricao: 'Bíceps / Antebraço' },
    { nome: 'Rosca 21', descricao: 'Bíceps' },
    { nome: 'Rosca Cabo', descricao: 'Bíceps' },

    // TRÍCEPS
    { nome: 'Tríceps Corda', descricao: 'Tríceps' },
    { nome: 'Tríceps Testa', descricao: 'Tríceps' },
    { nome: 'Tríceps Francês', descricao: 'Tríceps' },
    { nome: 'Tríceps Pulley Barra', descricao: 'Tríceps' },
    { nome: 'Tríceps Coice', descricao: 'Tríceps' },
    { nome: 'Tríceps Banco', descricao: 'Tríceps' },
    { nome: 'Paralelas', descricao: 'Tríceps' },
    { nome: 'Mergulho', descricao: 'Tríceps' },

    // PERNAS
    { nome: 'Agachamento Livre', descricao: 'Pernas' },
    { nome: 'Agachamento Hack', descricao: 'Pernas' },
    { nome: 'Agachamento Sumô', descricao: 'Pernas' },
    { nome: 'Agachamento Búlgaro', descricao: 'Pernas' },
    { nome: 'Leg Press 45°', descricao: 'Pernas' },
    { nome: 'Leg Press Horizontal', descricao: 'Pernas' },
    { nome: 'Cadeira Extensora', descricao: 'Quadríceps' },
    { nome: 'Cadeira Flexora', descricao: 'Posterior' },
    { nome: 'Mesa Flexora', descricao: 'Posterior' },
    { nome: 'Stiff', descricao: 'Posterior / Glúteo' },
    { nome: 'Avanço', descricao: 'Pernas' },
    { nome: 'Passada', descricao: 'Pernas' },
    { nome: 'Afundo', descricao: 'Pernas' },
    { nome: 'Elevação Pélvica', descricao: 'Glúteo' },
    { nome: 'Abdutor', descricao: 'Glúteo / Abdutor' },
    { nome: 'Adutor', descricao: 'Adutor' },
    { nome: 'Panturrilha em Pé', descricao: 'Panturrilha' },
    { nome: 'Panturrilha Sentado', descricao: 'Panturrilha' },
    { nome: 'Panturrilha no Leg Press', descricao: 'Panturrilha' },
    { nome: 'Glúteo no Cabo', descricao: 'Glúteo' },
    { nome: 'Glúteo 4 Apoios', descricao: 'Glúteo' },
    { nome: 'Agachamento Sumô Haltere', descricao: 'Glúteo / Pernas' },

    // ABDÔMEN
    { nome: 'Abdominal Supra', descricao: 'Abdômen' },
    { nome: 'Abdominal Infra', descricao: 'Abdômen' },
    { nome: 'Prancha', descricao: 'Abdômen' },
    { nome: 'Prancha Lateral', descricao: 'Abdômen' },
    { nome: 'Abdominal Oblíquo', descricao: 'Abdômen' },
    { nome: 'Crunch', descricao: 'Abdômen' },
    { nome: 'Crunch no Cabo', descricao: 'Abdômen' },
    { nome: 'Elevação de Pernas', descricao: 'Abdômen' },
    { nome: 'Russian Twist', descricao: 'Abdômen' },
    { nome: 'Bicicleta', descricao: 'Abdômen' },
    { nome: 'Dead Bug', descricao: 'Abdômen' },
    { nome: 'Vacuo Abdominal', descricao: 'Abdômen' },

    // FUNCIONAL / CARDIO
    { nome: 'Burpee', descricao: 'Funcional' },
    { nome: 'Polichinelo', descricao: 'Cardio' },
    { nome: 'Corrida Estacionária', descricao: 'Cardio' },
    { nome: 'Mountain Climber', descricao: 'Funcional' },
    { nome: 'Kettlebell Swing', descricao: 'Funcional' },
    { nome: 'Clean', descricao: 'Funcional' },
    { nome: 'Box Jump', descricao: 'Funcional' },
    { nome: 'Battle Rope', descricao: 'Cardio' },
    { nome: 'Agachamento com Salto', descricao: 'Funcional' },
    { nome: 'Corda Naval', descricao: 'Cardio' },
  ];

  let criados = 0;
  for (const ex of exercicios) {
    const slug = `seed-${ex.nome.toLowerCase().replace(/ /g, '-').replace(/[°º]/g, '')}`;
    await prisma.exercicio.upsert({
      where: { id: slug },
      update: {},
      create: { id: slug, nome: ex.nome, descricao: ex.descricao }
    });
    criados++;
  }

  console.log(`✅ ${criados} exercícios cadastrados com sucesso!`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
