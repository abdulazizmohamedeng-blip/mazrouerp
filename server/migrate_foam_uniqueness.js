const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'erp.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    console.log('Starting migration: Foam uniqueness...');

    // 1. Rename existing table
    db.run("ALTER TABLE foam_types RENAME TO foam_types_old", (err) => {
        if (err) {
            console.error('Error renaming table. Perhaps it does not exist or migration already ran?', err.message);
            process.exit(1);
        }
    });

    // 2. Create new table with composite UNIQUE constraint
    db.run(`CREATE TABLE foam_types (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL,
        name TEXT NOT NULL,
        density REAL NOT NULL,
        price_per_m3 REAL NOT NULL,
        default_length REAL,
        default_width REAL,
        default_thickness REAL,
        notes TEXT,
        UNIQUE(code, density)
    )`, (err) => {
        if (err) {
            console.error('Error creating new foam_types table:', err.message);
            process.exit(1);
        }
    });

    // 3. Copy data from old to new
    db.run(`INSERT INTO foam_types (id, code, name, density, price_per_m3, default_length, default_width, default_thickness, notes)
            SELECT id, code, name, density, price_per_m3, default_length, default_width, default_thickness, notes 
            FROM foam_types_old`, (err) => {
        if (err) {
            console.error('Error copying data:', err.message);
            db.run("ALTER TABLE foam_types_old RENAME TO foam_types"); // Rollback rename
            process.exit(1);
        }
    });

    // 4. Drop old table
    db.run("DROP TABLE foam_types_old", (err) => {
        if (err) {
            console.error('Error dropping old table:', err.message);
        } else {
            console.log('Migration completed successfully: foam_types now has UNIQUE(code, density)');
        }
        db.close();
    });
});
