const sql = require('mssql/msnodesqlv8');

// Configuration for Windows Authentication
// Make sure you have installed: npm install msnodesqlv8
const config = {
    server: 'localhost',
    database: 'ErpDatabase',
    driver: 'msnodesqlv8',
    options: {
        trustedConnection: true
    }
};

module.exports = config;
