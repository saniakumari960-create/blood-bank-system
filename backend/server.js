const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// CORS
const corsOptions = {
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};
app.use(cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const { testConnection } = require('./config/database');

// Routes
const authRoutes = require('./routes/authRoutes');
const donorRoutes = require('./routes/donorRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const requestRoutes = require('./routes/requestRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api', analyticsRoutes);

// Test endpoint
app.get('/api/test', (req, res) => {
    res.json({
        message: 'Server is running!',
        status: 'OK',
        timestamp: new Date().toISOString(),
        version: '2.0.0'
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Something went wrong!',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
});

// Start server
const startServer = async () => {
    const dbConnected = await testConnection();
    if (!dbConnected) {
        console.log('⚠️ Server starting without database connection.');
    }

    app.listen(PORT, () => {
        console.log(`
    ╔══════════════════════════════════════════════════════════════╗
    ║                                                              ║
    ║     🩸 BLOOD BANK MANAGEMENT SYSTEM API 🩸                  ║
    ║                                                              ║
    ║     ✅ Server running on http://localhost:${PORT}             ║
    ║     ✅ Environment: ${process.env.NODE_ENV || 'development'}    ║
    ║     ✅ Database: ${process.env.DB_NAME || 'blood_bank_system'} ║
    ║     ✅ Auth: JWT enabled                                     ║
    ║                                                              ║
    ║     📍 Test API: http://localhost:${PORT}/api/test            ║
    ║     🔐 Auth: http://localhost:${PORT}/api/auth/login         ║
    ║                                                              ║
    ╚══════════════════════════════════════════════════════════════╝
        `);
    });
};

startServer();

module.exports = app;