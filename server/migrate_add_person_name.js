const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'erp.db');
const db = new sqlite3.Database(dbPath);

console.log('Adding person_name column to transactions table...');

db.run(`ALTER TABLE transactions ADD COLUMN person_name TEXT`, (err) => {
    if (err) {
        if (err.message.includes('duplicate column name')) {
            console.log('✓ Column person_name already exists');
        } else {
            console.error('Error adding column:', err.message);
        }
    } else {
        console.log('✓ Successfully added person_name column');
    }

    db.close(() => {
        console.log('Migration complete!');
    });
});
