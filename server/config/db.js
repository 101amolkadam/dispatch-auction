const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10, // Adjust based on simulated load
    queueLimit: 0
});

// Test connection
pool.getConnection()
    .then(conn => {
        console.log("MySQL Database connected successfully");
        conn.release();
    })
    .catch(err => {
        console.error("Database connection failed:", err.message);
    });

module.exports = pool;