// ============================================================
//  routes/userRoutes.js  –  User API Routes
//  Base path: /api/users
// ============================================================

const express = require('express');
const router = express.Router();

const { getProfile, updateProfile, getProgress, getAllUsers } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

// GET  /api/users/profile   →  Get logged-in user's profile
router.get('/profile', protect, getProfile);

// PUT  /api/users/profile   →  Update profile (username, avatar, class)
router.put('/profile', protect, updateProfile);

// GET  /api/users/progress  →  Get progress breakdown by subject
router.get('/progress', protect, getProgress);

// GET  /api/users           →  Get all users [Admin only]
router.get('/', protect, adminOnly, getAllUsers);

module.exports = router;
