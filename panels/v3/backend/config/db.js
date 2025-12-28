// backend/config/db.js
// --------------------
// این فایل مسئول ایجاد و مدیریت اتصال به دیتابیس است.
// با اکسپورت کردن pool، می‌توانیم در تمام کنترلرها از یک اتصال مشترک استفاده کنیم.

const mysql = require('mysql2/promise');

// تنظیمات اتصال به دیتابیس
const dbConfig = {
    host: 'localhost',
    user: 'root',
    // <<<--- !مهم: رمز عبور مای‌اسکیول خود را در اینجا وارد کنید
    password: 'your_strong_password',
    database: 'hamqadam_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4'
};

// ایجاد یک Pool از کانکشن‌ها برای استفاده بهینه
const pool = mysql.createPool(dbConfig);

// لاگ کردن وضعیت اتصال برای اطمینان
pool.getConnection()
    .then(connection => {
        console.log("Successfully connected to the MySQL database pool.");
        connection.release();
    })
    .catch(err => {
        console.error("Fatal Error: Could not connect to the database.", err.message);
        // در صورت عدم اتصال، برنامه باید خارج شود
        process.exit(1);
    });

module.exports = pool;