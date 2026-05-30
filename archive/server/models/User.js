// ============================================================
//  models/User.js  –  User Schema (Blueprint for user data)
//  Defines what a "User" looks like in our MongoDB database
// ============================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // For hashing passwords

// Define the structure (schema) of a User document
const userSchema = new mongoose.Schema(
  {
    // --- Basic Info ---
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,           // Removes extra spaces
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [20, 'Username cannot exceed 20 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,       // Always store email in lowercase
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,         // Never return password field in queries by default
    },

    // --- Role ---
    role: {
      type: String,
      enum: ['student', 'admin'], // Only these two values allowed
      default: 'student',
    },

    // --- Student Profile ---
    classLevel: {
      type: Number,
      min: 1,
      max: 10,
      default: 1,
    },
    avatar: {
      type: String,
      default: '🎓',          // Default emoji avatar
    },

    // --- Gamification & Progress ---
    totalXP: {
      type: Number,
      default: 0,
    },
    coins: {
      type: Number,
      default: 0,
    },
    level: {
      type: Number,
      default: 1,
    },
    streak: {
      type: Number,
      default: 0,             // Consecutive daily login days
    },
    lastLoginDate: {
      type: Date,
      default: null,
    },

    // --- Subject Progress (one entry per subject) ---
    subjectProgress: [
      {
        subject: { type: String },           // e.g. "math", "science"
        questionsAnswered: { type: Number, default: 0 },
        correctAnswers: { type: Number, default: 0 },
        highScore: { type: Number, default: 0 },
        lastPlayed: { type: Date },
      },
    ],

    // --- Badges Earned ---
    badges: [
      {
        id: { type: String },                // e.g. "first_win"
        name: { type: String },              // e.g. "First Win!"
        icon: { type: String },              // e.g. "🏆"
        earnedAt: { type: Date, default: Date.now },
      },
    ],

    // --- Game Stats ---
    gamesPlayed: { type: Number, default: 0 },
    totalCorrect: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
  },
  {
    // Automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

// ============================================================
//  MIDDLEWARE: Hash password before saving to database
//  This runs automatically every time a user is saved
// ============================================================
userSchema.pre('save', async function (next) {
  // Only hash if the password was actually changed (not on other updates)
  if (!this.isModified('password')) return next();

  // Hash the password with a "salt rounds" of 12 (higher = more secure but slower)
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);

  next(); // Continue saving
});

// ============================================================
//  METHOD: Compare entered password with stored hashed password
//  Used during login to verify the user's password
// ============================================================
userSchema.methods.comparePassword = async function (enteredPassword) {
  // bcrypt.compare() returns true if they match, false otherwise
  return await bcrypt.compare(enteredPassword, this.password);
};

// ============================================================
//  METHOD: Calculate user level based on XP
// ============================================================
userSchema.methods.calculateLevel = function () {
  // Every 500 XP = 1 level (Level 1 = 0-499 XP, Level 2 = 500-999 XP, etc.)
  this.level = Math.floor(this.totalXP / 500) + 1;
};

// Export the model so we can use it in other files
module.exports = mongoose.model('User', userSchema);
