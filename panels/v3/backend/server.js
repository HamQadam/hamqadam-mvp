// backend/server.js

// ---------------------------------
// |  Imports and Configuration    |
// ---------------------------------
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initializeDatabase } = require('./db/init');
const allRoutes = require('./routes'); // Import aggregated routes from routes/index.js

const app = express();
const PORT = 3000;

// ---------------------------------
// |        Middleware Setup       |
// ---------------------------------
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Serve static files from the new frontend directory structure
app.use(express.static(path.join(__dirname, '../frontend/public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// ---------------------------------
// |          API Routes           |
// ---------------------------------
// Use the aggregated routes with a base path of /api
app.use('/api', allRoutes);


// ---------------------------------
// |         Serve Main App        |
// ---------------------------------
// For any route that is not an API route, send the main index.html file
app.get(/^((?!\/api).)*$/, (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
});


// ---------------------------------
// |     Initialize and Start      |
// ---------------------------------
(async () => {
    try {
        // Initialize Database (create tables, seed seed)
        await initializeDatabase();

        // Start Server
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log("The Ham-Qadam backend is ready to receive requests.");
        });

    } catch (error) {
        console.error("Failed to start the server:", error);
        process.exit(1);
    }
})();

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('SIGINT signal received: closing server...');
    // Add database pool closing if needed, from config/db.js
    process.exit(0);
});
