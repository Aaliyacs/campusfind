// ============================================================
//  middleware/auth.js  –  JWT Authentication Middleware
//  Protects routes so only logged-in users can access them
// ============================================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ============================================================
//  protect  –  Verifies the JWT token on every protected request
// ============================================================
const protect = async (req, res, next) => {
  let token;

  // JWT tokens are sent in the Authorization header like:
  // Authorization: Bearer <token>
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    // Extract just the token part (remove "Bearer ")
    token = req.headers.authorization.split(' ')[1];
  }

  // If no token found, deny access
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Please log in first.',
    });
  }

  try {
    // Verify the token using our secret key
    // If valid: decoded = { id: '...', iat: ..., exp: ... }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user in database using the id stored in the token
    // .select('-password') means: return everything EXCEPT the password
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Token is invalid.',
      });
    }

    // Pass control to the next middleware or route handler
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.',
    });
  }
};

// ============================================================
//  adminOnly  –  Restricts a route to admin users only
//  MUST be used AFTER protect middleware
// ============================================================
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next(); // User is admin, allow access
  } else {
    res.status(403).json({
      success: false,
      message: 'Access denied. Admins only.',
    });
  }
};

module.exports = { protect, adminOnly };
