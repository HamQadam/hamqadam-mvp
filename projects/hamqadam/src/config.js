const PORT = 3000;
const JWT_SECRET = 'your-super-secret-key-for-jwt-in-production-v2';
const SALT_ROUNDS = 10;

// MySQL connection configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'your_strong_password', // <<<--- IMPORTANT: Use the password you set for your MySQL instance
    database: 'hamqadam_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4'
};

module.exports = {
    dbConfig,
    PORT,
    JWT_SECRET,
    SALT_ROUNDS
}