const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'erp.db');

// Create connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database ' + dbPath, err.message);
  } else {
    console.log('Connected to the SQLite database.');
    initDB();
  }
});

// Initialize Tables
function initDB() {
  db.serialize(() => {
    // 1. Products
    db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            density REAL DEFAULT 0,
            length REAL DEFAULT 0,
            width REAL DEFAULT 0,
            thickness REAL DEFAULT 0,
            volume_m3 REAL DEFAULT 0,
            price_per_unit REAL NOT NULL,
            price_type TEXT DEFAULT 'per_piece',
            stock_quantity INTEGER DEFAULT 0,
            alert_limit INTEGER DEFAULT 5
        )`);

    // 2. Customers
    db.run(`CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE,
            name TEXT NOT NULL,
            phone TEXT,
            address TEXT,
            total_debt REAL DEFAULT 0
        )`);

    // 3. Invoices
    db.run(`CREATE TABLE IF NOT EXISTS invoices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            invoice_number TEXT UNIQUE NOT NULL,
            customer_id INTEGER,
            date TEXT NOT NULL,
            type TEXT DEFAULT 'sale',
            total_amount REAL DEFAULT 0,
            paid_amount REAL DEFAULT 0,
            status TEXT DEFAULT 'paid',
            FOREIGN KEY (customer_id) REFERENCES customers (id)
        )`);

    // 4. Invoice Items
    db.run(`CREATE TABLE IF NOT EXISTS invoice_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            invoice_id INTEGER NOT NULL,
            product_id INTEGER,
            product_name TEXT,
            quantity REAL DEFAULT 1,
            dimensions TEXT,
            unit_price REAL DEFAULT 0,
            total_price REAL DEFAULT 0,
            FOREIGN KEY (invoice_id) REFERENCES invoices (id),
            FOREIGN KEY (product_id) REFERENCES products (id)
        )`);

    // 5. Transactions
    db.run(`CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            type TEXT NOT NULL,
            category TEXT DEFAULT 'general',
            amount REAL DEFAULT 0,
            person_name TEXT,
            description TEXT,
            ref_id TEXT
        )`);

    // 6. Vehicles
    db.run(`CREATE TABLE IF NOT EXISTS vehicles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            driver TEXT,
            custody_balance REAL DEFAULT 0
        )`);

    // 7. Vehicle Transactions
    db.run(`CREATE TABLE IF NOT EXISTS vehicle_transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vehicle_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            type TEXT NOT NULL,
            amount REAL DEFAULT 0,
            description TEXT,
            balance_after REAL DEFAULT 0,
            FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
        )`);

    // 8. Settings
    db.run(`CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT
        )`);

    // 9. Foam Master Data
    db.run(`CREATE TABLE IF NOT EXISTS foam_types (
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
        )`);

    // Seed
    db.get("SELECT value FROM settings WHERE key = 'last_invoice_number'", (err, row) => {
      if (!row) {
        db.run("INSERT INTO settings (key, value) VALUES ('last_invoice_number', '1000')");
      }
    });

    console.log('Database tables initialized (SQLite).');
  });
}

module.exports = db;
