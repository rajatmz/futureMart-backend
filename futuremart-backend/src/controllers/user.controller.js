const User = require('../models/User');
const { ROLES, VENDOR_STATUS } = require('../config/constants');
const { asyncHandler, getPagination, paginatedResponse } = require('../utils/helpers');

// @desc    Get all vendors (Admin only)
// @route   GET /api/users/vendors
// @access  Private/Admin
exports.getAllVendors = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { status } = req.query;

  const query = { role: ROLES.VENDOR };
  if (status) {
    query.vendorStatus = status;
  }

  const [vendors, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    User.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(vendors, total, page, limit)
  });
});

// @desc    Get pending vendors (Admin only)
// @route   GET /api/users/vendors/pending
// @access  Private/Admin
exports.getPendingVendors = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const query = {
    role: ROLES.VENDOR,
    vendorStatus: VENDOR_STATUS.PENDING
  };

  const [vendors, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    User.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(vendors, total, page, limit)
  });
});

// @desc    Approve vendor (Admin only)
// @route   PUT /api/users/vendors/:id/approve
// @access  Private/Admin
exports.approveVendor = asyncHandler(async (req, res) => {
  const vendor = await User.findOne({
    _id: req.params.id,
    role: ROLES.VENDOR
  });

  if (!vendor) {
    return res.status(404).json({
      success: false,
      message: 'Vendor not found'
    });
  }

  if (vendor.vendorStatus === VENDOR_STATUS.APPROVED) {
    return res.status(400).json({
      success: false,
      message: 'Vendor is already approved'
    });
  }

  vendor.vendorStatus = VENDOR_STATUS.APPROVED;
  await vendor.save();

  res.status(200).json({
    success: true,
    message: 'Vendor approved successfully',
    data: {
      id: vendor._id,
      name: vendor.name,
      email: vendor.email,
      businessName: vendor.businessName,
      vendorStatus: vendor.vendorStatus
    }
  });
});

// @desc    Reject vendor (Admin only)
// @route   PUT /api/users/vendors/:id/reject
// @access  Private/Admin
exports.rejectVendor = asyncHandler(async (req, res) => {
  const vendor = await User.findOne({
    _id: req.params.id,
    role: ROLES.VENDOR
  });

  if (!vendor) {
    return res.status(404).json({
      success: false,
      message: 'Vendor not found'
    });
  }

  if (vendor.vendorStatus === VENDOR_STATUS.REJECTED) {
    return res.status(400).json({
      success: false,
      message: 'Vendor is already rejected'
    });
  }

  vendor.vendorStatus = VENDOR_STATUS.REJECTED;
  await vendor.save();

  res.status(200).json({
    success: true,
    message: 'Vendor rejected successfully',
    data: {
      id: vendor._id,
      name: vendor.name,
      email: vendor.email,
      businessName: vendor.businessName,
      vendorStatus: vendor.vendorStatus
    }
  });
});

// @desc    Get all customers (Admin only)
// @route   GET /api/users/customers
// @access  Private/Admin
exports.getAllCustomers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const query = { role: ROLES.CUSTOMER };

  const [customers, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    User.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(customers, total, page, limit)
  });
});

// @desc    Get user by ID (Admin only)
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Deactivate user (Admin only)
// @route   PUT /api/users/:id/deactivate
// @access  Private/Admin
exports.deactivateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  if (user.role === ROLES.ADMIN) {
    return res.status(400).json({
      success: false,
      message: 'Cannot deactivate admin user'
    });
  }

  user.isActive = false;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'User deactivated successfully'
  });
});

// @desc    Activate user (Admin only)
// @route   PUT /api/users/:id/activate
// @access  Private/Admin
exports.activateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  user.isActive = true;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'User activated successfully'
  });
});
