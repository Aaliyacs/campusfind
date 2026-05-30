// ============================================================
//  controllers/userController.js  –  User Management Logic
//  Handles: Get Profile, Update Profile, Get Progress
// ============================================================

const User = require('../models/User');

// ============================================================
//  @route   GET /api/users/profile
//  @desc    Get full profile of logged-in user
//  @access  Private
// ============================================================
const getProfile = async (req, res, next) => {
  try {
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
//  @route   PUT /api/users/profile
//  @desc    Update user profile (username, avatar, classLevel)
//  @access  Private
// ============================================================
const updateProfile = async (req, res, next) => {
  try {
    // Only allow updating these safe fields (NOT password, role, XP etc.)
    const allowedUpdates = {
      username: req.body.username,
      avatar: req.body.avatar,
      classLevel: req.body.classLevel,
    };

    // Remove undefined fields
    Object.keys(allowedUpdates).forEach(
      (key) => allowedUpdates[key] === undefined && delete allowedUpdates[key]
    );

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      allowedUpdates,
      {
        new: true,             // Return the updated document
        runValidators: true,   // Run schema validation on the update
      }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully! ✅',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
//  @route   GET /api/users/progress
//  @desc    Get detailed progress breakdown by subject
//  @access  Private
// ============================================================
const getProgress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select(
      'username avatar totalXP coins level streak gamesPlayed totalCorrect totalQuestions subjectProgress badges classLevel'
    );

    // Calculate overall accuracy percentage
    const accuracy =
      user.totalQuestions > 0
        ? Math.round((user.totalCorrect / user.totalQuestions) * 100)
        : 0;

    // Calculate XP needed for next level
    const xpForNextLevel = user.level * 500;
    const xpProgress = user.totalXP % 500; // XP earned in current level

    res.status(200).json({
      success: true,
      progress: {
        ...user.toObject(),
        accuracy,
        xpForNextLevel,
        xpProgress,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
//  @route   GET /api/users  (Admin only)
//  @desc    Get all users (for admin dashboard)
//  @access  Private + Admin
// ============================================================
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, getProgress, getAllUsers };
