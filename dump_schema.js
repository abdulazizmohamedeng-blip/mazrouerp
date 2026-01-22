const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./server/erp.db');

db.serialize(() => {
    db.all("SELECT sql FROM sqlite_master WHERE type='table'", (err, tables) => {
        if (err) {
            console.error(err);
            return;
        }
        tables.forEach(t => console.log(t.sql));
    });
});

db.close();
