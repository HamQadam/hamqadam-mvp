const {app, db} = require("./main");
const {PORT} = require("./config");
require('./middleware')
require('./authentication')
require('./file-upload')
require('./api-router')

// ---------------------------------
// |         Start Server          |
// ---------------------------------
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log("The Ham-Qadam backend is ready to receive requests.");
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('SIGINT signal received: closing MySQL pool...');
    await db.end();
    console.log('MySQL pool closed.');
    process.exit(0);
});