const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { ROLES, VENDOR_STATUS, ORDER_STATUS, PAYMENT_STATUS, PRODUCT_STATUS } = require('../config/constants');
const { asyncHandler } = require('../utils/helpers');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = asyncHandler(async (req, res) => {
  // Get all counts in parallel
  const [
    totalCustomers,
    totalVendors,
    approvedVendors,
    pendingVendors,
    totalProducts,
    activeProducts,
    totalOrders,
    ordersByStatus,
    revenueData
  ] = await Promise.all([
    // Total customers
    User.countDocuments({ role: ROLES.CUSTOMER }),

    // Total vendors
    User.countDocuments({ role: ROLES.VENDOR }),

    // Approved vendors
    User.countDocuments({ role: ROLES.VENDOR, vendorStatus: VENDOR_STATUS.APPROVED }),

    // Pending vendors
    User.countDocuments({ role: ROLES.VENDOR, vendorStatus: VENDOR_STATUS.PENDING }),

    // Total products
    Product.countDocuments({ isDeleted: false }),

    // Active products
    Product.countDocuments({ status: PRODUCT_STATUS.ACTIVE, isDeleted: false }),

    // Total orders
    Order.countDocuments(),

    // Orders by status
    Order.aggregate([
      {
        $group: {
          _id: '$orderStatus',
          count: { $sum: 1 }
        }
      }
    ]),

    // Total revenue (from delivered/paid orders)
    Order.aggregate([
      {
        $match: {
          $or: [
            { orderStatus: ORDER_STATUS.DELIVERED },
            { paymentStatus: PAYMENT_STATUS.PAID }
          ]
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 }
        }
      }
    ])
  ]);

  // Format orders by status
  const orderStatusCounts = {};
  Object.values(ORDER_STATUS).forEach(status => {
    orderStatusCounts[status] = 0;
  });
  ordersByStatus.forEach(item => {
    orderStatusCounts[item._id] = item.count;
  });

  res.status(200).json({
    success: true,
    data: {
      users: {
        totalCustomers,
        totalVendors,
        approvedVendors,
        pendingVendors,
        rejectedVendors: totalVendors - approvedVendors - pendingVendors
      },
      products: {
        totalProducts,
        activeProducts,
        inactiveProducts: totalProducts - activeProducts
      },
      orders: {
        totalOrders,
        byStatus: orderStatusCounts
      },
      revenue: {
        totalRevenue: revenueData[0]?.totalRevenue || 0,
        paidOrdersCount: revenueData[0]?.orderCount || 0
      }
    }
  });
});

// @desc    Get top 5 vendors by sales
// @route   GET /api/admin/top-vendors
// @access  Private/Admin
exports.getTopVendors = asyncHandler(async (req, res) => {
  const topVendors = await Order.aggregate([
    // Only consider delivered/paid orders
    {
      $match: {
        $or: [
          { orderStatus: ORDER_STATUS.DELIVERED },
          { paymentStatus: PAYMENT_STATUS.PAID }
        ]
      }
    },
    // Unwind items to calculate per vendor
    { $unwind: '$items' },
    // Group by vendor
    {
      $group: {
        _id: '$items.vendorId',
        totalSales: { $sum: { $multiply: ['$items.priceAtPurchase', '$items.quantity'] } },
        totalOrders: { $addToSet: '$_id' },
        totalItemsSold: { $sum: '$items.quantity' }
      }
    },
    // Calculate unique orders count
    {
      $addFields: {
        orderCount: { $size: '$totalOrders' }
      }
    },
    // Sort by total sales
    { $sort: { totalSales: -1 } },
    // Limit to top 5
    { $limit: 5 },
    // Lookup vendor details
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'vendor'
      }
    },
    { $unwind: '$vendor' },
    // Project final output
    {
      $project: {
        _id: 1,
        vendorName: '$vendor.name',
        businessName: '$vendor.businessName',
        email: '$vendor.email',
        totalSales: 1,
        orderCount: 1,
        totalItemsSold: 1
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: topVendors
  });
});

// @desc    Get top 5 selling products
// @route   GET /api/admin/top-products
// @access  Private/Admin
exports.getTopProducts = asyncHandler(async (req, res) => {
  const topProducts = await Order.aggregate([
    // Only consider delivered/paid orders
    {
      $match: {
        $or: [
          { orderStatus: ORDER_STATUS.DELIVERED },
          { paymentStatus: PAYMENT_STATUS.PAID }
        ]
      }
    },
    // Unwind items
    { $unwind: '$items' },
    // Group by product
    {
      $group: {
        _id: '$items.productId',
        productName: { $first: '$items.productName' },
        totalQuantitySold: { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.priceAtPurchase', '$items.quantity'] } },
        orderCount: { $addToSet: '$_id' }
      }
    },
    // Calculate unique orders
    {
      $addFields: {
        orderCount: { $size: '$orderCount' }
      }
    },
    // Sort by quantity sold
    { $sort: { totalQuantitySold: -1 } },
    // Limit to top 5
    { $limit: 5 },
    // Lookup product details
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'product'
      }
    },
    {
      $unwind: {
        path: '$product',
        preserveNullAndEmptyArrays: true
      }
    },
    // Project final output
    {
      $project: {
        _id: 1,
        productName: 1,
        sku: '$product.sku',
        category: '$product.category',
        currentStock: '$product.stock',
        totalQuantitySold: 1,
        totalRevenue: 1,
        orderCount: 1
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: topProducts
  });
});

// @desc    Get revenue report by date range
// @route   GET /api/admin/revenue-report
// @access  Private/Admin
exports.getRevenueReport = asyncHandler(async (req, res) => {
  const { startDate, endDate, groupBy = 'day' } = req.query;

  const matchStage = {
    $or: [
      { orderStatus: ORDER_STATUS.DELIVERED },
      { paymentStatus: PAYMENT_STATUS.PAID }
    ]
  };

  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  let dateFormat;
  switch (groupBy) {
    case 'month':
      dateFormat = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
      break;
    case 'year':
      dateFormat = { $dateToString: { format: '%Y', date: '$createdAt' } };
      break;
    default:
      dateFormat = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
  }

  const report = await Order.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: dateFormat,
        totalRevenue: { $sum: '$totalAmount' },
        orderCount: { $sum: 1 },
        avgOrderValue: { $avg: '$totalAmount' }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const totalRevenue = report.reduce((sum, item) => sum + item.totalRevenue, 0);
  const totalOrders = report.reduce((sum, item) => sum + item.orderCount, 0);

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalRevenue,
        totalOrders,
        avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0
      },
      breakdown: report
    }
  });
});

// @desc    Get recent activities
// @route   GET /api/admin/recent-activities
// @access  Private/Admin
exports.getRecentActivities = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;

  const [recentOrders, recentVendors, recentProducts] = await Promise.all([
    // Recent orders
    Order.find()
      .populate('customerId', 'name email')
      .select('orderNumber totalAmount orderStatus createdAt')
      .sort({ createdAt: -1 })
      .limit(limit),

    // Recent vendor registrations
    User.find({ role: ROLES.VENDOR })
      .select('name email businessName vendorStatus createdAt')
      .sort({ createdAt: -1 })
      .limit(limit),

    // Recent products
    Product.find({ isDeleted: false })
      .populate('vendorId', 'name businessName')
      .select('productName price stock status createdAt')
      .sort({ createdAt: -1 })
      .limit(limit)
  ]);

  res.status(200).json({
    success: true,
    data: {
      recentOrders,
      recentVendors,
      recentProducts
    }
  });
});
