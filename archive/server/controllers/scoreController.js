// ============================================================
//  controllers/scoreController.js  –  Score & Progress Logic
//  Handles: Save Score, Get My Scores, Get Leaderboard
// ============================================================

const Score = require('../models/Score');
const User = require('../models/User');

// ============================================================
//  @route   POST /api/scores
//  @desc    Save a game session score and update user progress
//  @access  Private
// ============================================================
const saveScore = async (req, res, next) => {
  try {
    const { subject, classLevel, gameMode, score, totalQuestions, correctAnswers, timeTaken } = req.body;

    // Calculate rewards based on performance
    const accuracy = totalQuestions > 0 ? correctAnswers / totalQuestions : 0;
    const xpEarned = Math.round(score * 0.5 + accuracy * 100); // XP formula
    const coinsEarned = Math.round(score * 0.1 + 5);           // Coins formula

    // 1. Save this game session to the Score collection
    const newScore = await Score.create({
      user: req.user._id,
      subject,
      classLevel,
      gameMode,
      score,
      totalQuestions,
      correctAnswers,
      timeTaken,
      xpEarned,
      coinsEarned,
    });

    // 2. Update the user's cumulative stats
    const user = await User.findById(req.user._id);

    // Add XP and coins
    user.totalXP += xpEarned;
    user.coins += coinsEarned;
    user.gamesPlayed += 1;
    user.totalCorrect += correctAnswers;
    user.totalQuestions += totalQuestions;

    // Recalculate user level based on new XP
    user.calculateLevel();

    // Update subject-specific progress
    const subjIndex = user.subjectProgress.findIndex((p) => p.subject === subject);
    if (subjIndex >= 0) {
      // Subject already exists — update it
      user.subjectProgress[subjIndex].questionsAnswered += totalQuestions;
      user.subjectProgress[subjIndex].correctAnswers += correctAnswers;
      user.subjectProgress[subjIndex].lastPlayed = new Date();
      if (score > user.subjectProgress[subjIndex].highScore) {
        user.subjectProgress[subjIndex].highScore = score; // New high score!
      }
    } else {
      // First time playing this subject — add a new entry
      user.subjectProgress.push({
        subject,
        questionsAnswered: totalQuestions,
        correctAnswers,
        highScore: score,
        lastPlayed: new Date(),
      });
    }

    // 3. Check for new badges to award
    const newBadges = [];

    // Badge: First Game Ever
    if (user.gamesPlayed === 1) {
      newBadges.push({ id: 'first_game', name: 'First Game!', icon: '🎮' });
    }
    // Badge: Perfect Score (100% accuracy)
    if (accuracy === 1 && totalQuestions > 0) {
      const hasPerfect = user.badges.some((b) => b.id === 'perfect_score');
      if (!hasPerfect) newBadges.push({ id: 'perfect_score', name: 'Perfect Score!', icon: '🌟' });
    }
    // Badge: XP Milestone (reach 1000 XP)
    if (user.totalXP >= 1000) {
      const hasXP = user.badges.some((b) => b.id === 'xp_1000');
      if (!hasXP) newBadges.push({ id: 'xp_1000', name: 'XP Master!', icon: '⚡' });
    }
    // Badge: 7-day streak
    if (user.streak >= 7) {
      const hasStreak = user.badges.some((b) => b.id === 'streak_7');
      if (!hasStreak) newBadges.push({ id: 'streak_7', name: '7-Day Streak!', icon: '🔥' });
    }

    // Add new badges to user's collection
    newBadges.forEach((badge) => user.badges.push(badge));

    // Save all user updates
    await user.save({ validateBeforeSave: false });

    res.status(201).json({
      success: true,
      message: 'Score saved! 🎯',
      score: newScore,
      rewards: { xpEarned, coinsEarned },
      newBadges,
      userStats: {
        totalXP: user.totalXP,
        coins: user.coins,
        level: user.level,
        gamesPlayed: user.gamesPlayed,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
//  @route   GET /api/scores/me
//  @desc    Get the logged-in user's game history
//  @access  Private
// ============================================================
const getMyScores = async (req, res, next) => {
  try {
    const scores = await Score.find({ user: req.user._id })
      .sort({ createdAt: -1 }) // Newest first
      .limit(20);               // Last 20 sessions

    res.status(200).json({
      success: true,
      count: scores.length,
      scores,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
//  @route   GET /api/scores/leaderboard
//  @desc    Get the top 10 players by XP
//  @access  Private
// ============================================================
const getLeaderboard = async (req, res, next) => {
  try {
    const { subject } = req.query;

    let leaderboard;

    if (subject) {
      // Subject-specific leaderboard: highest score in that subject
      leaderboard = await Score.aggregate([
        { $match: { subject: subject.toLowerCase() } },
        {
          $group: {
            _id: '$user',
            highScore: { $max: '$score' },
            gamesPlayed: { $sum: 1 },
          },
        },
        { $sort: { highScore: -1 } },
        { $limit: 10 },
        {
          $lookup: {                      // Join with User collection for names
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'userInfo',
          },
        },
        { $unwind: '$userInfo' },
        {
          $project: {
            username: '$userInfo.username',
            avatar: '$userInfo.avatar',
            classLevel: '$userInfo.classLevel',
            highScore: 1,
            gamesPlayed: 1,
          },
        },
      ]);
    } else {
      // Overall leaderboard by total XP
      leaderboard = await User.find()
        .select('username avatar classLevel totalXP level gamesPlayed')
        .sort({ totalXP: -1 })
        .limit(10);
    }

    res.status(200).json({
      success: true,
      leaderboard,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { saveScore, getMyScores, getLeaderboard };
