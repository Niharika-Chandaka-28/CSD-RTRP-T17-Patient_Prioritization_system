const mysql = require('mysql2');

// ! IMPORTANT: Replace 'root' and 'password' with your local MySQL credentials
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',      // <-- Change this to your workbench username
    password: 'root1234',  // <-- Change this to your workbench password
    database: 'hospital_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const promisePool = pool.promise();

module.exports = promisePool;
