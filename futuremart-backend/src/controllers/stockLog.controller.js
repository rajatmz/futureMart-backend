const StockLog = require('../models/StockLog');
const Product = require('../models/Product');
const { ROLES } = require('../config/constants');
const { asyncHandler, getPagination, paginatedResponse } = require('../utils/helpers');

// @desc    Get stock logs for vendor's products
// @route   GET /api/stock-logs/my-products
// @access  Private/Vendor
exports.getMyProductsStockLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { productId, changeType } = req.query;

  // Get vendor's product IDs
  const vendorProducts = await Product.find({
    vendorId: req.user._id
  }).select('_id');

  const productIds = vendorProducts.map(p => p._id);

  const query = {
    productId: { $in: productIds }
  };

  if (productId) {
    // Verify the product belongs to the vendor
    if (!productIds.some(id => id.toString() === productId)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this product\'s stock logs'
      });
    }
    query.productId = productId;
  }

  if (changeType) query.changeType = changeType;

  const [logs, total] = await Promise.all([
    StockLog.find(query)
      .populate('productId', 'productName sku')
      .populate('changedBy', 'name email')
      .populate('orderId', 'orderNumber')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    StockLog.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(logs, total, page, limit)
  });
});

// @desc    Get stock logs for a specific product (Vendor - own products)
// @route   GET /api/stock-logs/product/:productId
// @access  Private/Vendor
exports.getProductStockLogs = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { page, limit, skip } = getPagination(req.query);

  // Verify product ownership
  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  if (req.user.role === ROLES.VENDOR && product.vendorId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'You do not have access to this product\'s stock logs'
    });
  }

  const [logs, total] = await Promise.all([
    StockLog.find({ productId })
      .populate('changedBy', 'name email')
      .populate('orderId', 'orderNumber')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    StockLog.countDocuments({ productId })
  ]);

  res.status(200).json({
    success: true,
    product: {
      id: product._id,
      name: product.productName,
      sku: product.sku,
      currentStock: product.stock
    },
    ...paginatedResponse(logs, total, page, limit)
  });
});

// @desc    Get all stock logs (Admin)
// @route   GET /api/stock-logs
// @access  Private/Admin
exports.getAllStockLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { productId, changeType, vendorId } = req.query;

  const query = {};

  if (productId) query.productId = productId;
  if (changeType) query.changeType = changeType;

  // Filter by vendor's products
  if (vendorId) {
    const vendorProducts = await Product.find({ vendorId }).select('_id');
    query.productId = { $in: vendorProducts.map(p => p._id) };
  }

  const [logs, total] = await Promise.all([
    StockLog.find(query)
      .populate('productId', 'productName sku vendorId')
      .populate('changedBy', 'name email role')
      .populate('orderId', 'orderNumber')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    StockLog.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(logs, total, page, limit)
  });
});

// @desc    Admin adjust stock manually
// @route   POST /api/stock-logs/adjust
// @access  Private/Admin
exports.adminAdjustStock = asyncHandler(async (req, res) => {
  const { productId, newStock, note } = req.body;

  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  if (newStock < 0) {
    return res.status(400).json({
      success: false,
      message: 'Stock cannot be negative'
    });
  }

  const previousStock = product.stock;
  product.stock = newStock;
  await product.save();

  // Create stock log
  const stockLog = await StockLog.createLog({
    productId: product._id,
    previousStock,
    newStock,
    changeType: 'admin_adjustment',
    changedBy: req.user._id,
    note: note || 'Admin stock adjustment'
  });

  res.status(200).json({
    success: true,
    message: 'Stock adjusted successfully',
    data: {
      product: {
        id: product._id,
        name: product.productName,
        previousStock,
        newStock
      },
      stockLog
    }
  });
});
