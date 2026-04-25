const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const db = new Database('dev.db');

async function reset() {
  try {
    const hashedPassword = await bcrypt.hash('123456', 10);
    const emails = ['Kayane@gmail.com', 'kayane@gmail.com'];
    for (const email of emails) {
      const result = db.prepare('UPDATE users SET password = ? WHERE email = ?')
        .run(hashedPassword, email);
      
      if (result.changes > 0) {
        console.log(`Password reset successfully for ${email}`);
      } else {
        console.log(`User ${email} not found.`);
      }
    }
    console.log('New Password for both: 123456');
  } catch (err) {
    console.error('Error updating database:', err.message);
  } finally {
    db.close();
  }
}

reset();
