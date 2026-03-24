const User = require('../models/User');
const { ROLES, VENDOR_STATUS } = require('../config/constants');
const { asyncHandler } = require('../utils/helpers');

// @desc    Register customer
// @route   POST /api/auth/register/customer
// @access  Public
exports.registerCustomer = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'User with this email already exists'
    });
  }

  // Create customer
  const user = await User.create({
    name,
    email,
    password,
    phone,
    address,
    role: ROLES.CUSTOMER
  });

  // Generate token
  const token = user.generateAuthToken();

  res.status(201).json({
    success: true,
    message: 'Customer registered successfully',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    }
  });
});

// @desc    Register vendor
// @route   POST /api/auth/register/vendor
// @access  Public
exports.registerVendor = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address, businessName, businessDescription } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'User with this email already exists'
    });
  }

  // Create vendor with pending status
  const user = await User.create({
    name,
    email,
    password,
    phone,
    address,
    businessName,
    businessDescription,
    role: ROLES.VENDOR,
    vendorStatus: VENDOR_STATUS.PENDING
  });

  // Generate token
  const token = user.generateAuthToken();

  res.status(201).json({
    success: true,
    message: 'Vendor registered successfully. Please wait for admin approval.',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        vendorStatus: user.vendorStatus,
        businessName: user.businessName
      },
      token
    }
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Check if user exists
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  // Check if account is active
  if (!user.isActive) {
    return res.status(401).json({
      success: false,
      message: 'Your account has been deactivated. Please contact support.'
    });
  }

  // Check password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  // Generate token
  const token = user.generateAuthToken();

  const userData = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  };

  // Include vendor status if vendor
  if (user.role === ROLES.VENDOR) {
    userData.vendorStatus = user.vendorStatus;
    userData.businessName = user.businessName;
  }

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: userData,
      token
    }
  });
});

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  const userData = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    createdAt: user.createdAt
  };

  // Include vendor specific fields
  if (user.role === ROLES.VENDOR) {
    userData.vendorStatus = user.vendorStatus;
    userData.businessName = user.businessName;
    userData.businessDescription = user.businessDescription;
  }

  res.status(200).json({
    success: true,
    data: userData
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/me
// @access  Private
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'address'];

  // Vendors can also update business info
  if (req.user.role === ROLES.VENDOR) {
    allowedFields.push('businessName', 'businessDescription');
  }

  const updates = {};
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    updates,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: user
  });
});
