const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'erp.db');

console.log('🚀 Starting Vehicle System Migration...');
console.log('Database path:', dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
        process.exit(1);
    }
    console.log('✅ Connected to database');
    runMigration();
});

function runMigration() {
    db.serialize(() => {
        console.log('\n📋 Step 1: Creating odometer_readings table...');

        // 1. Create odometer_readings table
        db.run(`CREATE TABLE IF NOT EXISTS odometer_readings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vehicle_id INTEGER NOT NULL,
            reading INTEGER NOT NULL,
            date TEXT NOT NULL,
            notes TEXT,
            FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE CASCADE
        )`, (err) => {
            if (err) {
                console.error('❌ Error creating odometer_readings table:', err.message);
            } else {
                console.log('✅ odometer_readings table created successfully');
            }
        });

        // 2. Create index for better performance
        console.log('\n📋 Step 2: Creating indexes...');
        db.run(`CREATE INDEX IF NOT EXISTS idx_odometer_vehicle_date 
                ON odometer_readings(vehicle_id, date DESC)`, (err) => {
            if (err) {
                console.error('❌ Error creating index:', err.message);
            } else {
                console.log('✅ Index created successfully');
            }
        });

        // 3. Check if we need to add new columns to vehicle_transactions
        console.log('\n📋 Step 3: Checking vehicle_transactions schema...');
        db.all("PRAGMA table_info(vehicle_transactions)", [], (err, columns) => {
            if (err) {
                console.error('❌ Error checking schema:', err.message);
                return;
            }

            const columnNames = columns.map(col => col.name);
            const needsFuelLiters = !columnNames.includes('fuel_liters');
            const needsOdometerReading = !columnNames.includes('odometer_reading');
            const needsMetadata = !columnNames.includes('metadata');

            if (needsFuelLiters || needsOdometerReading || needsMetadata) {
                console.log('📋 Step 4: Adding new columns to vehicle_transactions...');

                // SQLite doesn't support adding multiple columns at once
                if (needsFuelLiters) {
                    db.run(`ALTER TABLE vehicle_transactions ADD COLUMN fuel_liters REAL DEFAULT 0`, (err) => {
                        if (err) console.error('❌ Error adding fuel_liters:', err.message);
                        else console.log('✅ Added fuel_liters column');
                    });
                }

                if (needsOdometerReading) {
                    db.run(`ALTER TABLE vehicle_transactions ADD COLUMN odometer_reading INTEGER`, (err) => {
                        if (err) console.error('❌ Error adding odometer_reading:', err.message);
                        else console.log('✅ Added odometer_reading column');
                    });
                }

                if (needsMetadata) {
                    db.run(`ALTER TABLE vehicle_transactions ADD COLUMN metadata TEXT`, (err) => {
                        if (err) console.error('❌ Error adding metadata:', err.message);
                        else console.log('✅ Added metadata column');
                    });
                }
            } else {
                console.log('✅ All columns already exist');
            }

            // 4. Create index on vehicle_transactions
            console.log('\n📋 Step 5: Creating transaction indexes...');
            db.run(`CREATE INDEX IF NOT EXISTS idx_vehicle_tx_type 
                    ON vehicle_transactions(vehicle_id, type, date DESC)`, (err) => {
                if (err) {
                    console.error('❌ Error creating transaction index:', err.message);
                } else {
                    console.log('✅ Transaction index created successfully');
                }

                // Final step
                finalizeMigration();
            });
        });
    });
}

function finalizeMigration() {
    console.log('\n📊 Verifying migration...');

    db.all("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name", [], (err, tables) => {
        if (err) {
            console.error('❌ Error verifying tables:', err.message);
        } else {
            console.log('✅ Current tables:', tables.map(t => t.name).join(', '));
        }

        db.close((err) => {
            if (err) {
                console.error('❌ Error closing database:', err.message);
            } else {
                console.log('\n✅ Migration completed successfully!');
                console.log('🎉 Vehicle system is ready for advanced features!');
            }
        });
    });
}
