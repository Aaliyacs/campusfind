// ============================================================
//  server.js  –  EduPlay Backend Entry Point
//  This is the main file that starts the entire server
// ============================================================

// Load environment variables from .env file FIRST (before anything else)
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

// Import database connection function
const connectDB = require('./config/db');

// Import all route files
const authRoutes = require('./routes/authRoutes');
const quizRoutes = require('./routes/quizRoutes');
const scoreRoutes = require('./routes/scoreRoutes');
const userRoutes = require('./routes/userRoutes');

// Import global error handler
const errorHandler = require('./middleware/errorHandler');

// ============================================================
//  1. Connect to MongoDB
// ============================================================
connectDB();

// ============================================================
//  2. Create Express App
// ============================================================
const app = express();

// ============================================================
//  3. Middleware (runs on EVERY request before routes)
// ============================================================

// CORS: Allow our frontend to talk to this backend
// In development, allow all origins. In production, restrict to your domain.
app.use(
  cors({
    origin:
      process.env.NODE_ENV === 'production'
        ? 'https://your-eduplay-domain.com' // Change this to your real domain
        : '*',                               // Allow all in development
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse incoming JSON request bodies (so req.body works)
app.use(express.json());

// Parse URL-encoded form data (for HTML form submissions)
app.use(express.urlencoded({ extended: false }));

// ============================================================
//  4. API Routes
//  All routes are prefixed with /api
// ============================================================
app.use('/api/auth', authRoutes);      // Authentication
app.use('/api/quiz', quizRoutes);      // Quiz questions
app.use('/api/scores', scoreRoutes);   // Scores & leaderboard
app.use('/api/users', userRoutes);     // User profile & progress

// ============================================================
//  5. Health Check Route
//  Visit http://localhost:5000/api/health to test the server
// ============================================================
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '✅ EduPlay API is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ============================================================
//  6. Serve Frontend Static Files (in production)
//  When deployed, serve the HTML/CSS/JS frontend from Express
// ============================================================
if (process.env.NODE_ENV === 'production') {
  // Serve files from the parent directory (where index.html lives)
  app.use(express.static(path.join(__dirname, '..')));

  // Any route not matched by API will serve the frontend
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '..', 'index.html'));
  });
} else {
  // In development, just show a welcome message at root
  app.get('/', (req, res) => {
    res.json({
      message: '🎮 EduPlay API – Gamified Learning Platform',
      version: '1.0.0',
      docs: 'See README.md for API documentation',
      endpoints: {
        health: 'GET /api/health',
        auth: 'POST /api/auth/register | POST /api/auth/login',
        quiz: 'GET /api/quiz',
        scores: 'POST /api/scores | GET /api/scores/leaderboard',
        users: 'GET /api/users/profile | GET /api/users/progress',
      },
    });
  });
}

// ============================================================
//  7. 404 Handler (for any route not defined above)
// ============================================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ============================================================
//  8. Global Error Handler (MUST be last middleware)
// ============================================================
app.use(errorHandler);

// ============================================================
//  9. Start the Server
// ============================================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('==============================================');
  console.log(`🚀 EduPlay Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`📡 API URL: http://localhost:${PORT}/api`);
  console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
  console.log('==============================================');
});
