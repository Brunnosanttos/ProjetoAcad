const Database = require('better-sqlite3');
const db = new Database('dev.db');

try {
  const user = db.prepare('SELECT id FROM users WHERE email = ?').get('Kayane@gmail.com');
  const aluno = db.prepare('SELECT id FROM alunos WHERE user_id = ?').get(user.id);
  const dietas = db.prepare('SELECT id FROM dietas WHERE aluno_id = ?').all(aluno.id);
  console.log('--- KAYANE DIETAS ---');
  console.table(dietas);
} catch (err) {
  console.error('Error:', err.message);
} finally {
  db.close();
}
