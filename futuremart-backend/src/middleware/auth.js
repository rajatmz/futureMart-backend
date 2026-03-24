const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ROLES, VENDOR_STATUS } = require('../config/constants');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route. Please login.'
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'User account is deactivated'
        });
      }

      req.user = user;
      next();
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Token is invalid or expired'
      });
    }
  } catch (error) {
    next(error);
  }
};

// Authorize specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};

// Check if vendor is approved
exports.requireApprovedVendor = (req, res, next) => {
  if (req.user.role !== ROLES.VENDOR) {
    return res.status(403).json({
      success: false,
      message: 'This route is only for vendors'
    });
  }

  if (req.user.vendorStatus !== VENDOR_STATUS.APPROVED) {
    return res.status(403).json({
      success: false,
      message: 'Your vendor account is not approved yet. Please wait for admin approval.'
    });
  }

  next();
};

// Admin only middleware
exports.adminOnly = (req, res, next) => {
  if (req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({
      success: false,
      message: 'This route is only accessible by admin'
    });
  }
  next();
};

// Customer only middleware
exports.customerOnly = (req, res, next) => {
  if (req.user.role !== ROLES.CUSTOMER) {
    return res.status(403).json({
      success: false,
      message: 'This route is only accessible by customers'
    });
  }
  next();
};
