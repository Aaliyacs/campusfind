// ============================================================
//  middleware/errorHandler.js  –  Global Error Handler
//  Catches all errors and returns a clean JSON response
// ============================================================

const errorHandler = (err, req, res, next) => {
  // Log error to console in development mode
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', err.stack);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle specific Mongoose errors with friendlier messages

  // 1. Duplicate key error (e.g. email already exists)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0]; // Which field is duplicate
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists. Please use a different one.`;
    statusCode = 400;
  }

  // 2. Mongoose validation error (e.g. required field missing)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join('. ');
    statusCode = 400;
  }

  // 3. Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    message = `Invalid ID format: ${err.value}`;
    statusCode = 400;
  }

  // 4. JWT errors
  if (err.name === 'JsonWebTokenError') {
    message = 'Invalid token. Please log in again.';
    statusCode = 401;
  }
  if (err.name === 'TokenExpiredError') {
    message = 'Your session has expired. Please log in again.';
    statusCode = 401;
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Only show stack trace in development (never in production!)
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
