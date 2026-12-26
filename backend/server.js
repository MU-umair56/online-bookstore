
const express = require("express");
const path = require("path");
const { exec } = require("child_process");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

const routes = require("./routes");

app.use(express.json());

// API Routes
app.use("/api", routes);

// Serve Frontend
app.use(express.static(path.join(__dirname, "../public")));

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Centralized error handling
app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(500).json({
        message: "Internal Server Error"
    });
});

// Start server only when running locally
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);

        // Automatically open browser on Windows
        if (process.env.NODE_ENV !== "production") {
            exec(`start "" "http://localhost:${PORT}"`);
        }
    });
}

// Export Express application
module.exports = app;
