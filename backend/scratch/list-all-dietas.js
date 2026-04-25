const Database = require('better-sqlite3');
const db = new Database('dev.db');

try {
  const data = db.prepare(`
    SELECT u.name, d.id as dieta_id 
    FROM users u 
    JOIN alunos a ON a.user_id = u.id 
    JOIN dietas d ON d.aluno_id = a.id
  `).all();
  console.log('--- DIETAS ASSIGNED ---');
  console.table(data);
} catch (err) {
  console.error('Error:', err.message);
} finally {
  db.close();
}
