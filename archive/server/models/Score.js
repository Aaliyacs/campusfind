// ============================================================
//  models/Score.js  –  Score / Game Session Schema
//  Records every game session a student plays
// ============================================================

const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema(
  {
    // Which user played
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Subject of the game session
    subject: {
      type: String,
      required: true,
      lowercase: true,
    },

    // Class level played at
    classLevel: {
      type: Number,
      required: true,
    },

    // Game mode played (quiz, puzzle, dragdrop, story)
    gameMode: {
      type: String,
      enum: ['quiz', 'puzzle', 'dragdrop', 'story'],
      default: 'quiz',
    },

    // Score achieved in this session
    score: {
      type: Number,
      required: true,
      default: 0,
    },

    // Total questions in this session
    totalQuestions: {
      type: Number,
      default: 0,
    },

    // How many were answered correctly
    correctAnswers: {
      type: Number,
      default: 0,
    },

    // Time taken to complete in seconds
    timeTaken: {
      type: Number,
      default: 0,
    },

    // XP earned this session
    xpEarned: {
      type: Number,
      default: 0,
    },

    // Coins earned this session
    coinsEarned: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }  // createdAt = when game was played
);

module.exports = mongoose.model('Score', scoreSchema);
