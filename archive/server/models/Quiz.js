// ============================================================
//  models/Quiz.js  –  Quiz Question Schema
//  Defines what a quiz question looks like in MongoDB
// ============================================================

const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema(
  {
    // Which subject this question belongs to
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      enum: ['math', 'science', 'english', 'history', 'geography', 'general'],
      lowercase: true,
    },

    // Which class level this question is for (1–10)
    classLevel: {
      type: Number,
      required: [true, 'Class level is required'],
      min: 1,
      max: 10,
    },

    // The actual question text
    question: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },

    // Four answer options
    options: {
      type: [String],         // Array of strings
      required: true,
      validate: {
        validator: (arr) => arr.length === 4,  // Must have exactly 4 options
        message: 'Exactly 4 options are required',
      },
    },

    // Index of the correct answer (0, 1, 2, or 3)
    correctAnswer: {
      type: Number,
      required: [true, 'Correct answer index is required'],
      min: 0,
      max: 3,
    },

    // Optional explanation shown after answering
    explanation: {
      type: String,
      default: '',
    },

    // Difficulty: easy, medium, hard
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },

    // Points awarded for a correct answer
    points: {
      type: Number,
      default: 10,
    },

    // Who created this question
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',            // References the User model
    },

    // Is this question active/visible?
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);
