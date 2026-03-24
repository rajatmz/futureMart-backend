const express = require('express');
const router = express.Router();
const {
  getAllVendors,
  getPendingVendors,
  approveVendor,
  rejectVendor,
  getAllCustomers,
  getUserById,
  deactivateUser,
  activateUser
} = require('../controllers/user.controller');
const { protect, adminOnly } = require('../middleware/auth');

// All routes require authentication and admin role
router.use(protect);
router.use(adminOnly);

// Vendor management routes
router.get('/vendors', getAllVendors);
router.get('/vendors/pending', getPendingVendors);
router.put('/vendors/:id/approve', approveVendor);
router.put('/vendors/:id/reject', rejectVendor);

// Customer management routes
router.get('/customers', getAllCustomers);

// General user routes
router.get('/:id', getUserById);
router.put('/:id/deactivate', deactivateUser);
router.put('/:id/activate', activateUser);

module.exports = router;
