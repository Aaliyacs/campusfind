// ============================================================
//  controllers/authController.js  –  Authentication Logic
//  Handles: Register, Login, Get Profile, Logout
// ============================================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ============================================================
//  Helper: Generate a JWT token for a user
// ============================================================
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },               // Payload: store the user's ID
    process.env.JWT_SECRET,        // Secret key from .env
    { expiresIn: process.env.JWT_EXPIRES_IN } // Expiry from .env
  );
};

// ============================================================
//  @route   POST /api/auth/register
//  @desc    Register a new student account
//  @access  Public (anyone can register)
// ============================================================
const register = async (req, res, next) => {
  try {
    const { username, email, password, classLevel, avatar } = req.body;

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Create the new user (password is auto-hashed by the model middleware)
    const user = await User.create({
      username,
      email,
      password,
      classLevel: classLevel || 1,
      avatar: avatar || '🎓',
    });

    // Generate a JWT token for immediate login after registration
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: `Welcome to EduPlay, ${user.username}! 🎉`,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        classLevel: user.classLevel,
        avatar: user.avatar,
        totalXP: user.totalXP,
        coins: user.coins,
        level: user.level,
        streak: user.streak,
        badges: user.badges,
      },
    });
  } catch (error) {
    next(error); // Pass error to the global error handler
  }
};

// ============================================================
//  @route   POST /api/auth/login
//  @desc    Log in an existing user
//  @access  Public
// ============================================================
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // Find user by email — include password (it's hidden by default via `select: false`)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Compare entered password with the hashed password in the database
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Update streak: check if user logged in yesterday or today
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to midnight

    if (user.lastLoginDate) {
      const lastLogin = new Date(user.lastLoginDate);
      lastLogin.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today - lastLogin) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        user.streak += 1; // Logged in consecutively — increase streak
      } else if (diffDays > 1) {
        user.streak = 1;  // Missed a day — reset streak
      }
      // If diffDays === 0, same day login — don't change streak
    } else {
      user.streak = 1;    // First ever login
    }

    user.lastLoginDate = new Date();
    await user.save({ validateBeforeSave: false });

    // Generate JWT token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: `Welcome back, ${user.username}! 🔥 Streak: ${user.streak} days`,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        classLevel: user.classLevel,
        avatar: user.avatar,
        totalXP: user.totalXP,
        coins: user.coins,
        level: user.level,
        streak: user.streak,
        badges: user.badges,
        subjectProgress: user.subjectProgress,
        gamesPlayed: user.gamesPlayed,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
//  @route   GET /api/auth/me
//  @desc    Get the currently logged-in user's profile
//  @access  Private (requires JWT token)
// ============================================================
const getMe = async (req, res, next) => {
  try {
    // req.user is set by the protect middleware
    const user = await User.findById(req.user._id);

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
//  @route   POST /api/auth/logout
//  @desc    Logout (client-side: just delete the token)
//  @access  Private
// ============================================================
const logout = (req, res) => {
  // JWT is stateless — logout is handled on the client by deleting the token
  // We just send a success message to confirm
  res.status(200).json({
    success: true,
    message: 'Logged out successfully. See you soon! 👋',
  });
};

module.exports = { register, login, getMe, logout };
