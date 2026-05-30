// ============================================================
//  controllers/quizController.js  –  Quiz Management Logic
//  Handles: Get Questions, Add Question (Admin), Delete (Admin)
// ============================================================

const Quiz = require('../models/Quiz');

// ============================================================
//  @route   GET /api/quiz
//  @desc    Get quiz questions (filter by subject & classLevel)
//  @access  Private (students must be logged in)
// ============================================================
const getQuestions = async (req, res, next) => {
  try {
    // Extract filters from query string
    // Example: GET /api/quiz?subject=math&classLevel=5&limit=10
    const { subject, classLevel, difficulty, limit = 10 } = req.query;

    // Build a filter object based on what was provided
    const filter = { isActive: true };
    if (subject) filter.subject = subject.toLowerCase();
    if (classLevel) filter.classLevel = Number(classLevel);
    if (difficulty) filter.difficulty = difficulty;

    // Fetch questions from DB, randomly shuffle using aggregation
    const questions = await Quiz.aggregate([
      { $match: filter },          // Apply filters
      { $sample: { size: Number(limit) } }, // Randomly pick `limit` questions
    ]);

    res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
//  @route   POST /api/quiz
//  @desc    Add a new question (Admin only)
//  @access  Private + Admin
// ============================================================
const addQuestion = async (req, res, next) => {
  try {
    const { subject, classLevel, question, options, correctAnswer, explanation, difficulty, points } = req.body;

    // Attach the admin user as creator
    const newQuestion = await Quiz.create({
      subject,
      classLevel,
      question,
      options,
      correctAnswer,
      explanation,
      difficulty,
      points,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Question added successfully! ✅',
      question: newQuestion,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
//  @route   DELETE /api/quiz/:id
//  @desc    Delete a question by ID (Admin only)
//  @access  Private + Admin
// ============================================================
const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Quiz.findById(req.params.id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: 'Question not found.',
      });
    }

    await question.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Question deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
//  @route   POST /api/quiz/seed
//  @desc    Seed the database with sample questions (Admin only)
//  @access  Private + Admin
// ============================================================
const seedQuestions = async (req, res, next) => {
  try {
    // Sample questions for different subjects and class levels
    const sampleQuestions = [
      // --- MATH ---
      {
        subject: 'math', classLevel: 1,
        question: 'What is 2 + 3?',
        options: ['4', '5', '6', '7'], correctAnswer: 1,
        explanation: '2 + 3 = 5', difficulty: 'easy', points: 10,
      },
      {
        subject: 'math', classLevel: 3,
        question: 'What is 12 × 5?',
        options: ['55', '60', '65', '70'], correctAnswer: 1,
        explanation: '12 × 5 = 60', difficulty: 'medium', points: 15,
      },
      {
        subject: 'math', classLevel: 5,
        question: 'What is 25% of 200?',
        options: ['25', '40', '50', '75'], correctAnswer: 2,
        explanation: '25% of 200 = 200 × 0.25 = 50', difficulty: 'medium', points: 20,
      },
      // --- SCIENCE ---
      {
        subject: 'science', classLevel: 2,
        question: 'What do plants need to make their own food?',
        options: ['Water and sugar', 'Sunlight, water and CO₂', 'Soil and water', 'Only sunlight'],
        correctAnswer: 1,
        explanation: 'Photosynthesis uses sunlight, water, and CO₂ to make food.',
        difficulty: 'easy', points: 10,
      },
      {
        subject: 'science', classLevel: 5,
        question: 'What is the chemical formula for water?',
        options: ['CO₂', 'O₂', 'H₂O', 'NaCl'], correctAnswer: 2,
        explanation: 'Water is made of 2 Hydrogen and 1 Oxygen atoms: H₂O.',
        difficulty: 'easy', points: 10,
      },
      // --- ENGLISH ---
      {
        subject: 'english', classLevel: 2,
        question: 'Which of the following is a noun?',
        options: ['Run', 'Beautiful', 'Dog', 'Quickly'], correctAnswer: 2,
        explanation: 'A noun is a person, place, or thing. "Dog" is a thing.',
        difficulty: 'easy', points: 10,
      },
      // --- HISTORY ---
      {
        subject: 'history', classLevel: 4,
        question: 'Who was the first President of India?',
        options: ['Jawaharlal Nehru', 'Sardar Patel', 'Dr. Rajendra Prasad', 'B.R. Ambedkar'],
        correctAnswer: 2,
        explanation: 'Dr. Rajendra Prasad was the first President of India (1950–1962).',
        difficulty: 'medium', points: 15,
      },
      // --- GEOGRAPHY ---
      {
        subject: 'geography', classLevel: 3,
        question: 'Which is the largest continent?',
        options: ['Africa', 'North America', 'Asia', 'Europe'], correctAnswer: 2,
        explanation: 'Asia is the largest continent by both area and population.',
        difficulty: 'easy', points: 10,
      },
    ];

    // Insert all sample questions (skip duplicates)
    await Quiz.insertMany(sampleQuestions, { ordered: false });

    res.status(201).json({
      success: true,
      message: `✅ Database seeded with ${sampleQuestions.length} sample questions!`,
    });
  } catch (error) {
    // If some duplicates exist, still return partial success
    next(error);
  }
};

module.exports = { getQuestions, addQuestion, deleteQuestion, seedQuestions };
