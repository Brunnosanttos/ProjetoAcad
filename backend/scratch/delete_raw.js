const Database = require('better-sqlite3');
const db = new Database('dev.db', { verbose: console.log });

try {
  const lastUser = db.prepare("SELECT id, name, email FROM users WHERE type = 'ALUNO' ORDER BY created_at DESC LIMIT 1").get();
  
  if (lastUser) {
    console.log(`Encontrado: ${lastUser.name} (${lastUser.email})`);
    const result = db.prepare("DELETE FROM users WHERE id = ?").run(lastUser.id);
    console.log('Deletado! Linhas afetadas:', result.changes);
  } else {
    console.log('Nenhum aluno encontrado.');
  }
} catch (err) {
  console.error('Erro:', err.message);
} finally {
  db.close();
}
