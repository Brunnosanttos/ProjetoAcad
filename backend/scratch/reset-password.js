const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const db = new Database('dev.db');

async function reset() {
  try {
    const hashedPassword = await bcrypt.hash('123456', 10);
    const result = db.prepare('UPDATE users SET password = ? WHERE email = ?')
      .run(hashedPassword, 'admin@gmail.com');
    
    if (result.changes > 0) {
      console.log('Password reset successfully for admin@gmail.com');
      console.log('New Password: 123456');
    } else {
      console.log('User admin@gmail.com not found.');
    }
  } catch (err) {
    console.error('Error updating database:', err.message);
  } finally {
    db.close();
  }
}

reset();
