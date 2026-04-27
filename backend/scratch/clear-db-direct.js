const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'dev.db');
const db = new Database(dbPath);

try {
    console.log('Limpando tabela de usuários...');
    // Foreign keys are enabled by default in some setups, but let's make sure
    db.prepare('PRAGMA foreign_keys = ON').run();
    
    // Deleting from users will cascade to personals, alunos, etc. due to the schema onDelete: Cascade
    const result = db.prepare('DELETE FROM users').run();
    console.log(`Sucesso: ${result.changes} registros removidos da tabela users.`);
} catch (error) {
    console.error('Erro ao limpar banco de dados:', error);
} finally {
    db.close();
}
