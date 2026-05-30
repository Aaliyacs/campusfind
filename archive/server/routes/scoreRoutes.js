// ============================================================
//  routes/scoreRoutes.js  –  Score API Routes
//  Base path: /api/scores
// ============================================================

const express = require('express');
const router = express.Router();

const { saveScore, getMyScores, getLeaderboard } = require('../controllers/scoreController');
const { protect } = require('../middleware/auth');

// POST /api/scores              →  Save a game session score
router.post('/', protect, saveScore);

// GET  /api/scores/me           →  Get logged-in user's score history
router.get('/me', protect, getMyScores);

// GET  /api/scores/leaderboard  →  Get top 10 leaderboard
router.get('/leaderboard', protect, getLeaderboard);

module.exports = router;
