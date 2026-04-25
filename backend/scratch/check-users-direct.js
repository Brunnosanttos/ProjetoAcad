const Database = require('better-sqlite3');
const db = new Database('dev.db');

try {
  const users = db.prepare('SELECT name, email, type FROM users').all();
  console.log('--- USERS IN DATABASE ---');
  console.table(users);
} catch (err) {
  console.error('Error reading database:', err.message);
} finally {
  db.close();
}
