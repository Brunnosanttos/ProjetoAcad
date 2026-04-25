const Database = require('better-sqlite3');
const db = new Database('dev.db');

function listUsers() {
  try {
    const users = db.prepare('SELECT id, name, email, type, status FROM users').all();
    console.log('--- Database Users ---');
    console.table(users);
  } catch (err) {
    console.error('Error reading database:', err.message);
  } finally {
    db.close();
  }
}

listUsers();
