// ============================================================
//  routes/quizRoutes.js  –  Quiz API Routes
//  Base path: /api/quiz
// ============================================================

const express = require('express');
const router = express.Router();

const { getQuestions, addQuestion, deleteQuestion, seedQuestions } = require('../controllers/quizController');
const { protect, adminOnly } = require('../middleware/auth');

// GET  /api/quiz          →  Get questions (with filters)  [Student]
router.get('/', protect, getQuestions);

// POST /api/quiz          →  Add a new question            [Admin only]
router.post('/', protect, adminOnly, addQuestion);

// POST /api/quiz/seed     →  Seed sample questions         [Admin only]
router.post('/seed', protect, adminOnly, seedQuestions);

// DELETE /api/quiz/:id    →  Delete a question by ID       [Admin only]
router.delete('/:id', protect, adminOnly, deleteQuestion);

module.exports = router;
