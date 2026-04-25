const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const db = new Database('dev.db');

async function reset() {
  try {
    const hashedPassword = await bcrypt.hash('123456', 10);
    const result = db.prepare('UPDATE users SET password = ? WHERE LOWER(email) = ?')
      .run(hashedPassword, 'kayane@gmail.com');
    
    if (result.changes > 0) {
      console.log('Password reset successfully for kayane@gmail.com');
      console.log('New Password: 123456');
    } else {
      console.log('User kayane@gmail.com not found.');
    }
  } catch (err) {
    console.error('Error updating database:', err.message);
  } finally {
    db.close();
  }
}

reset();
