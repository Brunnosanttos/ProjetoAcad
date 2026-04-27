const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'dev.db');
const db = new Database(dbPath);

try {
    console.log('Limpando todas as tabelas relacionadas a usuários...');
    
    // Disable foreign keys to allow mass deletion
    db.prepare('PRAGMA foreign_keys = OFF').run();
    
    const tables = [
        'invites',
        'evolucao',
        'dieta_alimentos',
        'dietas',
        'treino_alunos',
        'treino_exercicios',
        'treinos',
        'alunos',
        'personals',
        'users'
    ];

    for (const table of tables) {
        const result = db.prepare(`DELETE FROM ${table}`).run();
        console.log(`- ${table}: ${result.changes} registros removidos.`);
    }

    // Re-enable foreign keys
    db.prepare('PRAGMA foreign_keys = ON').run();
    
    console.log('Banco de dados limpo com sucesso!');
} catch (error) {
    console.error('Erro ao limpar banco de dados:', error);
} finally {
    db.close();
}
