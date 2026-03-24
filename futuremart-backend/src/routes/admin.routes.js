const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getTopVendors,
  getTopProducts,
  getRevenueReport,
  getRecentActivities
} = require('../controllers/admin.controller');
const { protect, adminOnly } = require('../middleware/auth');

// All routes require authentication and admin role
router.use(protect);
router.use(adminOnly);

// Dashboard routes
router.get('/dashboard', getDashboardStats);
router.get('/top-vendors', getTopVendors);
router.get('/top-products', getTopProducts);
router.get('/revenue-report', getRevenueReport);
router.get('/recent-activities', getRecentActivities);

module.exports = router;
