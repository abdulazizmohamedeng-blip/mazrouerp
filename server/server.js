const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[SERVER] ${new Date().toLocaleTimeString()} - ${req.method} ${req.url}`);
    if (req.method === 'POST') console.log('Body:', req.body);
    next();
});

// --- API Routes ---
app.get('/api/ping', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// 1. PRODUCTS API
// Get all products
app.get('/api/products', (req, res) => {
    db.all("SELECT * FROM products ORDER BY name", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add new product
app.post('/api/products', (req, res) => {
    const { name, type, density, length, width, thickness, price_per_unit, price_type, stock_quantity, alert_limit } = req.body;

    // Calculate volume if foam
    let volume_m3 = 0;
    if (length && width && thickness) {
        volume_m3 = (length * width * thickness) / 1000000; // cm to m3
    }

    const sql = `INSERT INTO products (name, type, density, length, width, thickness, volume_m3, price_per_unit, price_type, stock_quantity, alert_limit) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const params = [name, type, density, length, width, thickness, volume_m3, price_per_unit, price_type, stock_quantity, alert_limit];

    db.run(sql, params, function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID, ...req.body, volume_m3 });
    });
});

// Update stock (Simple decrement/increment)
app.patch('/api/products/:id/stock', (req, res) => {
    const { quantity, operation } = req.body; // operation: 'add', 'subtract'
    const operator = operation === 'add' ? '+' : '-';
    const sql = `UPDATE products SET stock_quantity = stock_quantity ${operator} ? WHERE id = ?`;

    db.run(sql, [quantity, req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Stock updated", changes: this.changes });
    });
});

// 2. INVOICES API
// Create Invoice
// 2. INVOICES API
// Create Invoice
app.post('/api/invoices', (req, res) => {
    const { customer_id, date, type, items, paid_amount, status, discount, invoice_number: requested_number } = req.body;

    // Use requested number or generate next
    const processInvoice = (invNum) => {
        // 1. Calculate Total
        let total_amount = items.reduce((sum, item) => sum + item.total_price, 0);
        let final_amount = total_amount - (discount || 0);

        // 2. Insert Invoice
        const sqlInvoice = `INSERT INTO invoices (invoice_number, customer_id, date, type, total_amount, paid_amount, status) VALUES (?, ?, ?, ?, ?, ?, ?)`;

        db.run(sqlInvoice, [invNum, customer_id, date, type, final_amount, paid_amount, status], function (err) {
            if (err) return res.status(400).json({ error: err.message });
            const invoiceId = this.lastID;

            // 3. Insert Items
            const sqlItem = `INSERT INTO invoice_items (invoice_id, product_id, product_name, quantity, dimensions, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?, ?)`;
            const stmt = db.prepare(sqlItem);

            items.forEach(item => {
                stmt.run(invoiceId, item.product_id, item.product_name, item.quantity, JSON.stringify(item.dimensions), item.unit_price, item.total_price);

                // 4. Update Stock
                if (type === 'sale') {
                    db.run(`UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?`, [item.quantity, item.product_id]);
                }
            });
            stmt.finalize();


            // 5. Update Treasury if Paid
            if (paid_amount > 0) {
                db.run(`INSERT INTO transactions (date, type, category, amount, person_name, description, ref_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [date, 'in', 'sales', paid_amount, customer_name || null, `فاتورة بيع رقم #${invNum}`, invoiceId]);
            }

            // 6. Update Customer Debt if not fully paid
            if (customer_id && (status === 'deferred' || status === 'partial')) {
                const remaining = final_amount - paid_amount;
                if (remaining > 0) {
                    db.run(`UPDATE customers SET total_debt = COALESCE(total_debt, 0) + ? WHERE id = ?`, [remaining, customer_id]);
                }
            }

            // 7. Update Counter
            db.run("UPDATE settings SET value = ? WHERE key = 'last_invoice_number'", [invNum]);

            res.json({ message: "Invoice created", invoice_id: invoiceId, invoice_number: invNum });
        });
    };

    if (requested_number) {
        processInvoice(requested_number);
    } else {
        db.get("SELECT value FROM settings WHERE key = 'last_invoice_number'", (err, row) => {
            if (err) return res.status(500).json({ error: "Failed to get invoice number" });
            let nextNum = parseInt(row.value || '1000') + 1;
            processInvoice(nextNum.toString());
        });
    }
});

// Get All Invoices
app.get('/api/invoices', (req, res) => {
    const sql = `
        SELECT i.*, c.name as customer_name 
        FROM invoices i 
        LEFT JOIN customers c ON i.customer_id = c.id 
        ORDER BY i.date DESC, i.id DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        // Fetch items for each invoice (N+1 problem but okay for local)
        const promises = rows.map(row => {
            return new Promise((resolve) => {
                db.all("SELECT * FROM invoice_items WHERE invoice_id = ?", [row.id], (err, items) => {
                    row.items = items.map(item => ({ ...item, dimensions: JSON.parse(item.dimensions || '{}') }));
                    resolve(row);
                });
            });
        });

        Promise.all(promises).then(completedRows => res.json(completedRows));
    });
});


// --- TREASURY API ---
app.get('/api/treasury/transactions', (req, res) => {
    db.all("SELECT * FROM transactions ORDER BY date DESC, id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/treasury/balance', (req, res) => {
    db.all("SELECT type, amount FROM transactions", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const balance = rows.reduce((acc, curr) => {
            return curr.type === 'in' ? acc + curr.amount : acc - curr.amount;
        }, 0);
        res.json({ balance });
    });
});


app.post('/api/treasury/transactions', (req, res) => {
    const { date, type, category, amount, person_name, description, ref_id } = req.body;
    db.run(`INSERT INTO transactions (date, type, category, amount, person_name, description, ref_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [date, type, category, amount, person_name || null, description, ref_id], function (err) {
            if (err) return res.status(400).json({ error: err.message });
            res.json({ id: this.lastID, ...req.body });
        });
});

app.delete('/api/treasury/transactions/:id', (req, res) => {
    db.run("DELETE FROM transactions WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Deleted" });
    });
});

app.patch('/api/treasury/transactions/:id', (req, res) => {
    const { amount, description, type, category } = req.body;
    db.run("UPDATE transactions SET amount = ?, description = ?, type = ?, category = ? WHERE id = ?",
        [amount, description, type, category, req.params.id], function (err) {
            if (err) return res.status(400).json({ error: err.message });
            res.json({ message: "Updated" });
        });
});

// --- VEHICLES API ---
app.get('/api/vehicles', (req, res) => {
    db.all("SELECT * FROM vehicles ORDER BY name", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/vehicles', (req, res) => {
    const { name, driver } = req.body;
    db.run("INSERT INTO vehicles (name, driver) VALUES (?, ?)", [name, driver], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID, name, driver, custody_balance: 0 });
    });
});

// Get vehicle transactions
app.get('/api/vehicles/:id/transactions', (req, res) => {
    db.all("SELECT * FROM vehicle_transactions WHERE vehicle_id = ? ORDER BY date DESC, id DESC",
        [req.params.id], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
});

// Add vehicle transaction (Enhanced for all types)
app.post('/api/vehicles/:id/transactions', (req, res) => {
    const { type, amount, description, fuel_liters, odometer_reading, metadata } = req.body;
    const vehicleId = req.params.id;
    const date = new Date().toISOString();

    // Get current balance
    db.get("SELECT custody_balance FROM vehicles WHERE id = ?", [vehicleId], (err, vehicle) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });

        let newBalance = vehicle.custody_balance || 0;

        // Update balance based on transaction type
        // Types: custody_in, trip_expense, violation, fuel, maintenance, trip_revenue
        if (type === 'custody_in') {
            newBalance += Number(amount);
        } else if (['trip_expense', 'violation', 'fuel', 'maintenance'].includes(type)) {
            newBalance -= Number(amount);
        } else if (type === 'trip_revenue') {
            newBalance += Number(amount);
        }

        // Insert transaction with new fields
        const sql = `INSERT INTO vehicle_transactions 
                    (vehicle_id, date, type, amount, description, balance_after, fuel_liters, odometer_reading, metadata) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        db.run(sql, [
            vehicleId,
            date,
            type,
            amount,
            description,
            newBalance,
            fuel_liters || null,
            odometer_reading || null,
            metadata ? JSON.stringify(metadata) : null
        ], function (err) {
            if (err) return res.status(400).json({ error: err.message });

            const transactionId = this.lastID;

            // Update vehicle balance
            db.run("UPDATE vehicles SET custody_balance = ? WHERE id = ?", [newBalance, vehicleId], (err) => {
                if (err) return res.status(400).json({ error: err.message });

                // Add to treasury for custody_in
                if (type === 'custody_in') {
                    db.run(`INSERT INTO transactions (date, type, category, amount, person_name, description, ref_id) 
                        VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [date, 'out', 'custody', amount, null, description, vehicleId]);
                }

                // Add to treasury for trip_revenue
                if (type === 'trip_revenue') {
                    db.run(`INSERT INTO transactions (date, type, category, amount, person_name, description, ref_id) 
                        VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [date, 'in', 'trip_revenue', amount, null, description, `vehicle_${vehicleId}`]);
                }

                // If odometer reading is provided, save it separately
                if (odometer_reading) {
                    db.run(`INSERT INTO odometer_readings (vehicle_id, reading, date, notes) 
                            VALUES (?, ?, ?, ?)`,
                        [vehicleId, odometer_reading, date, description]);
                }

                res.json({
                    id: transactionId,
                    vehicle_id: vehicleId,
                    date,
                    type,
                    amount,
                    description,
                    balance_after: newBalance,
                    fuel_liters,
                    odometer_reading
                });
            });
        });
    });
});

// Get vehicle statistics (Enhanced)
app.get('/api/vehicles/:id/stats', (req, res) => {
    const vehicleId = req.params.id;

    db.all("SELECT * FROM vehicle_transactions WHERE vehicle_id = ?", [vehicleId], (err, transactions) => {
        if (err) return res.status(500).json({ error: err.message });

        // Calculate stats for each type
        const custodyIn = transactions.filter(t => t.type === 'custody_in').reduce((sum, t) => sum + t.amount, 0);
        const tripExpenses = transactions.filter(t => t.type === 'trip_expense').reduce((sum, t) => sum + t.amount, 0);
        const violations = transactions.filter(t => t.type === 'violation').reduce((sum, t) => sum + t.amount, 0);
        const fuel = transactions.filter(t => t.type === 'fuel').reduce((sum, t) => sum + t.amount, 0);
        const maintenance = transactions.filter(t => t.type === 'maintenance').reduce((sum, t) => sum + t.amount, 0);
        const tripRevenue = transactions.filter(t => t.type === 'trip_revenue').reduce((sum, t) => sum + t.amount, 0);

        const tripCount = transactions.filter(t => t.type === 'trip_expense' || t.type === 'trip_revenue').length;

        // Fuel statistics
        const fuelTransactions = transactions.filter(t => t.type === 'fuel' && t.fuel_liters);
        const totalFuelLiters = fuelTransactions.reduce((sum, t) => sum + (t.fuel_liters || 0), 0);

        db.get("SELECT custody_balance FROM vehicles WHERE id = ?", [vehicleId], (err, vehicle) => {
            res.json({
                total_custody_in: custodyIn,
                total_trip_expenses: tripExpenses,
                total_violations: violations,
                total_fuel: fuel,
                total_fuel_liters: totalFuelLiters,
                total_maintenance: maintenance,
                total_trip_revenue: tripRevenue,
                trip_count: tripCount,
                current_balance: vehicle ? vehicle.custody_balance : 0,
                net_profit: tripRevenue - (tripExpenses + violations + fuel + maintenance)
            });
        });
    });
});

// --- ODOMETER READINGS API ---
// Get all odometer readings for a vehicle
app.get('/api/vehicles/:id/odometer', (req, res) => {
    db.all("SELECT * FROM odometer_readings WHERE vehicle_id = ? ORDER BY date DESC, id DESC",
        [req.params.id], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
});

// Get latest odometer reading
app.get('/api/vehicles/:id/odometer/latest', (req, res) => {
    db.get("SELECT * FROM odometer_readings WHERE vehicle_id = ? ORDER BY date DESC, id DESC LIMIT 1",
        [req.params.id], (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(row || null);
        });
});

// Add odometer reading
app.post('/api/vehicles/:id/odometer', (req, res) => {
    const { reading, notes } = req.body;
    const vehicleId = req.params.id;
    const date = new Date().toISOString();

    db.run(`INSERT INTO odometer_readings (vehicle_id, reading, date, notes) VALUES (?, ?, ?, ?)`,
        [vehicleId, reading, date, notes || null], function (err) {
            if (err) return res.status(400).json({ error: err.message });
            res.json({ id: this.lastID, vehicle_id: vehicleId, reading, date, notes });
        });
});

// Get fuel consumption statistics
app.get('/api/vehicles/:id/fuel-consumption', (req, res) => {
    const vehicleId = req.params.id;

    // Get all fuel transactions with odometer readings
    db.all(`SELECT * FROM vehicle_transactions 
            WHERE vehicle_id = ? AND type = 'fuel' AND odometer_reading IS NOT NULL 
            ORDER BY date ASC`,
        [vehicleId], (err, fuelTxs) => {
            if (err) return res.status(500).json({ error: err.message });

            if (fuelTxs.length < 2) {
                return res.json({
                    average_consumption: null,
                    total_distance: 0,
                    total_fuel: 0,
                    message: 'يحتاج إلى قراءتين على الأقل لحساب الاستهلاك'
                });
            }

            // Calculate consumption between each pair of readings
            let totalDistance = 0;
            let totalFuel = 0;
            const consumptionRecords = [];

            for (let i = 1; i < fuelTxs.length; i++) {
                const prev = fuelTxs[i - 1];
                const curr = fuelTxs[i];
                const distance = curr.odometer_reading - prev.odometer_reading;
                const fuel = curr.fuel_liters || 0;

                if (distance > 0 && fuel > 0) {
                    totalDistance += distance;
                    totalFuel += fuel;
                    consumptionRecords.push({
                        from_reading: prev.odometer_reading,
                        to_reading: curr.odometer_reading,
                        distance: distance,
                        fuel: fuel,
                        consumption: (distance / fuel).toFixed(2) // km per liter
                    });
                }
            }

            const averageConsumption = totalFuel > 0 ? (totalDistance / totalFuel).toFixed(2) : 0;

            res.json({
                average_consumption: parseFloat(averageConsumption),
                total_distance: totalDistance,
                total_fuel: totalFuel,
                records: consumptionRecords
            });
        });
});

// Delete vehicle
app.delete('/api/vehicles/:id', (req, res) => {
    db.run("DELETE FROM vehicles WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        // Also delete all transactions for this vehicle
        db.run("DELETE FROM vehicle_transactions WHERE vehicle_id = ?", [req.params.id]);
        res.json({ message: "Vehicle deleted", changes: this.changes });
    });
});

// --- CUSTOMERS API ---
app.get('/api/customers', (req, res) => {
    const sql = `
        SELECT c.*, 
        (
            COALESCE((SELECT SUM(total_amount - paid_amount) FROM invoices WHERE customer_id = c.id), 0) +
            COALESCE((SELECT SUM(amount) FROM transactions WHERE ref_id = 'cust_' + CAST(c.id AS NVARCHAR(50)) AND category = 'debt_adjustment'), 0) -
            COALESCE((SELECT SUM(amount) FROM transactions WHERE ref_id = 'cust_' + CAST(c.id AS NVARCHAR(50)) AND category = 'customer_payment'), 0)
        ) as total_debt
        FROM customers c
        ORDER BY c.name
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/customers', (req, res) => {
    const { code, name, phone, address } = req.body;
    db.run("INSERT INTO customers (code, name, phone, address) VALUES (?, ?, ?, ?)", [code, name, phone, address], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID, code, name, phone, address, total_debt: 0 });
    });
});

// Update Customer
app.patch('/api/customers/:id', (req, res) => {
    const { code, name, phone, address } = req.body;
    db.run("UPDATE customers SET code = ?, name = ?, phone = ?, address = ? WHERE id = ?",
        [code, name, phone, address, req.params.id], function (err) {
            if (err) return res.status(400).json({ error: err.message });
            res.json({ message: "Updated", changes: this.changes });
        });
});

// Delete Customer
app.delete('/api/customers/:id', (req, res) => {
    db.run("DELETE FROM customers WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Customer deleted", changes: this.changes });
    });
});

// Get Customer Transactions (Invoices + Payments)
app.get('/api/customers/:id/transactions', (req, res) => {
    const customerId = req.params.id;
    // Get invoices
    const sqlInvoices = `SELECT id, invoice_number, date, total_amount, paid_amount, 'invoice' as type FROM invoices WHERE customer_id = ?`;
    // Get payments and adjustments from treasury transactions
    const sqlPayments = `SELECT id, date, amount as total_amount, 0 as paid_amount, 
                        CASE WHEN category = 'debt_adjustment' THEN 'adjustment' ELSE 'payment' END as type, 
                        description FROM transactions WHERE ref_id = ? AND category IN ('customer_payment', 'debt_adjustment')`;

    db.all(sqlInvoices, [customerId], (err, invoices) => {
        if (err) return res.status(500).json({ error: err.message });
        db.all(sqlPayments, [`cust_${customerId}`], (err, payments) => {
            if (err) return res.status(500).json({ error: err.message });
            const all = [...invoices, ...payments].sort((a, b) => new Date(a.date) - new Date(b.date));
            res.json(all);
        });
    });
});

// Record Customer Payment
app.post('/api/customers/:id/payments', (req, res) => {
    const customer_id = req.params.id;
    const { amount, date, description, customer_name } = req.body;
    db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        db.run("UPDATE customers SET total_debt = COALESCE(total_debt, 0) - ? WHERE id = ?", [amount, customer_id], (err) => {
            if (err) { db.run("ROLLBACK"); return res.status(400).json({ error: err.message }); }
            db.run(`INSERT INTO transactions (date, type, category, amount, person_name, description, ref_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [date, 'in', 'customer_payment', amount, customer_name, description || `تحصيل من عميل: ${customer_name}`, `cust_${customer_id}`], function (err) {
                    if (err) { db.run("ROLLBACK"); return res.status(400).json({ error: err.message }); }
                    db.run("COMMIT");
                    res.json({ message: "Payment recorded", id: this.lastID });
                });
        });
    });
});

// Manual Debt Adjustment (Add Debt)
app.post('/api/customers/:id/adjust-debt', (req, res) => {
    const customer_id = req.params.id;
    const { amount, date, description, customer_name } = req.body;
    db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        db.run("UPDATE customers SET total_debt = COALESCE(total_debt, 0) + ? WHERE id = ?", [amount, customer_id], (err) => {
            if (err) { db.run("ROLLBACK"); return res.status(400).json({ error: err.message }); }
            db.run(`INSERT INTO transactions (date, type, category, amount, person_name, description, ref_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [date, 'out', 'debt_adjustment', amount, customer_name, description || `إضافة مديونية يدوية: ${customer_name}`, `cust_${customer_id}`], function (err) {
                    if (err) { db.run("ROLLBACK"); return res.status(400).json({ error: err.message }); }
                    db.run("COMMIT");
                    res.json({ message: "Debt adjusted", id: this.lastID });
                });
        });
    });
});

// --- TREASURY API (CRUD with Debt integration) ---
app.delete('/api/treasury/transactions/:id', (req, res) => {
    const id = req.params.id;
    db.get("SELECT * FROM transactions WHERE id = ?", [id], (err, tx) => {
        if (err || !tx) return res.status(404).json({ error: "Transaction not found" });

        db.serialize(() => {
            db.run("BEGIN TRANSACTION");

            const finalize = () => {
                db.run("DELETE FROM transactions WHERE id = ?", [id], function (err) {
                    if (err) { db.run("ROLLBACK"); return res.status(400).json({ error: err.message }); }
                    db.run("COMMIT");
                    res.json({ message: "Deleted successfully" });
                });
            };

            if (tx.ref_id && tx.ref_id.startsWith('cust_')) {
                const customerId = parseInt(tx.ref_id.replace('cust_', ''), 10);
                let adjustment = 0;
                const amount = Number(tx.amount || 0);

                if (tx.category === 'customer_payment') adjustment = amount; // Re-add debt
                if (tx.category === 'debt_adjustment') adjustment = -amount; // Subtract debt

                if (adjustment !== 0) {
                    db.run("UPDATE customers SET total_debt = COALESCE(total_debt, 0) + ? WHERE id = ?", [adjustment, customerId], (err) => {
                        if (err) {
                            db.run("ROLLBACK");
                            return res.status(400).json({ error: err.message });
                        }
                        finalize();
                    });
                } else {
                    finalize();
                }
            } else {
                finalize();
            }
        });
    });
});

app.patch('/api/treasury/transactions/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { amount, date, description } = req.body;

    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    db.get("SELECT * FROM transactions WHERE id = ?", [id], (err, tx) => {
        if (err || !tx) return res.status(404).json({ error: "Transaction not found" });

        db.serialize(() => {
            db.run("BEGIN TRANSACTION");

            const finalize = () => {
                db.run("UPDATE transactions SET amount = ?, date = ?, description = ? WHERE id = ?",
                    [Number(amount), date, description, id], function (err) {
                        if (err) {
                            console.error('Update error:', err);
                            db.run("ROLLBACK");
                            return res.status(400).json({ error: err.message });
                        }
                        db.run("COMMIT");
                        res.json({ message: "Updated successfully", id });
                    });
            };

            if (tx.ref_id && tx.ref_id.startsWith('cust_')) {
                const customerId = parseInt(tx.ref_id.replace('cust_', ''), 10);
                const oldAmount = Number(tx.amount || 0);
                const newAmount = Number(amount || 0);
                const diff = newAmount - oldAmount;
                let debtChange = 0;

                if (tx.category === 'customer_payment') debtChange = -diff;
                if (tx.category === 'debt_adjustment') debtChange = diff;

                if (!isNaN(debtChange) && debtChange !== 0) {
                    db.run("UPDATE customers SET total_debt = COALESCE(total_debt, 0) + ? WHERE id = ?", [debtChange, customerId], (err) => {
                        if (err) {
                            console.error('Customer update error:', err);
                            db.run("ROLLBACK");
                            return res.status(400).json({ error: err.message });
                        }
                        finalize();
                    });
                } else {
                    finalize();
                }
            } else {
                finalize();
            }
        });
    });
});

// --- FOAM TYPES API ---
app.get('/api/foam-types', (req, res) => {
    db.all("SELECT * FROM foam_types ORDER BY code", [], (err, rows) => {
        if (err) {
            console.error('[GET FOAM ERROR]', err);
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

app.post('/api/foam-types', (req, res) => {
    console.log('[POST FOAM] Body:', req.body);
    const { code, name, density, price_per_m3, default_length, default_width, default_thickness, notes } = req.body;
    const sql = `INSERT INTO foam_types (code, name, density, price_per_m3, default_length, default_width, default_thickness, notes) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    const params = [code, name, density, price_per_m3, default_length, default_width, default_thickness, notes];

    db.run(sql, params, function (err) {
        if (err) {
            console.error('[POST FOAM ERROR]', err);
            return res.status(400).json({ error: err.message });
        }
        res.json({ id: this.lastID, ...req.body });
    });
});

app.patch('/api/foam-types/:id', (req, res) => {
    const { code, name, density, price_per_m3, default_length, default_width, default_thickness, notes } = req.body;
    const sql = `UPDATE foam_types SET code = ?, name = ?, density = ?, price_per_m3 = ?, 
                 default_length = ?, default_width = ?, default_thickness = ?, notes = ? 
                 WHERE id = ?`;
    const params = [code, name, density, price_per_m3, default_length, default_width, default_thickness, notes, req.params.id];

    db.run(sql, params, function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Updated", changes: this.changes });
    });
});

app.delete('/api/foam-types/:id', (req, res) => {
    db.run("DELETE FROM foam_types WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Deleted", changes: this.changes });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
