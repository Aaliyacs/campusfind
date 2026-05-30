// ============================================================
//  routes/authRoutes.js  –  Authentication API Routes
//  Base path: /api/auth
// ============================================================

const express = require('express');
const router = express.Router();

// Import controller functions
const { register, login, getMe, logout } = require('../controllers/authController');

// Import middleware
const { protect } = require('../middleware/auth');

// ============================================================
//  Define Routes
//  Format: router.METHOD('/path', middlewares..., controllerFn)
// ============================================================

// POST /api/auth/register  →  Create new account
router.post('/register', register);

// POST /api/auth/login  →  Login with email + password
router.post('/login', login);

// GET /api/auth/me  →  Get current user (requires login)
router.get('/me', protect, getMe);

// POST /api/auth/logout  →  Logout
router.post('/logout', protect, logout);

module.exports = router;
