const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const { PRODUCT_STATUS, STOCK_CHANGE_TYPE } = require('../config/constants');
const { asyncHandler, getPagination, paginatedResponse } = require('../utils/helpers');

// @desc    Create product (Vendor only)
// @route   POST /api/products
// @access  Private/Vendor (Approved)
exports.createProduct = asyncHandler(async (req, res) => {
  const { productName, description, price, discountPrice, stock, sku, category, status } = req.body;

  // Check for duplicate SKU
  const existingSku = await Product.findOne({ sku: sku.toUpperCase() });
  if (existingSku) {
    return res.status(400).json({
      success: false,
      message: 'Product with this SKU already exists'
    });
  }

  // Validate discount price
  if (discountPrice && discountPrice > price) {
    return res.status(400).json({
      success: false,
      message: 'Discount price cannot be greater than price'
    });
  }

  const product = await Product.create({
    productName,
    description,
    price,
    discountPrice,
    stock,
    sku: sku.toUpperCase(),
    category,
    status: status || PRODUCT_STATUS.ACTIVE,
    vendorId: req.user._id
  });

  // Create stock log for initial stock
  if (stock > 0) {
    await StockLog.createLog({
      productId: product._id,
      previousStock: 0,
      newStock: stock,
      changeType: STOCK_CHANGE_TYPE.MANUAL_UPDATE,
      changedBy: req.user._id,
      note: 'Initial stock on product creation'
    });
  }

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

// @desc    Update product (Vendor only - own products)
// @route   PUT /api/products/:id
// @access  Private/Vendor (Approved)
exports.updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findOne({
    _id: req.params.id,
    vendorId: req.user._id,
    isDeleted: false
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found or you do not have permission to update it'
    });
  }

  const { productName, description, price, discountPrice, stock, category, status } = req.body;

  // Validate discount price if both price and discountPrice are being updated
  const newPrice = price !== undefined ? price : product.price;
  const newDiscountPrice = discountPrice !== undefined ? discountPrice : product.discountPrice;

  if (newDiscountPrice && newDiscountPrice > newPrice) {
    return res.status(400).json({
      success: false,
      message: 'Discount price cannot be greater than price'
    });
  }

  // Track stock changes
  const previousStock = product.stock;
  const newStock = stock !== undefined ? stock : previousStock;

  // Update product
  const updates = {};
  if (productName !== undefined) updates.productName = productName;
  if (description !== undefined) updates.description = description;
  if (price !== undefined) updates.price = price;
  if (discountPrice !== undefined) updates.discountPrice = discountPrice;
  if (stock !== undefined) updates.stock = stock;
  if (category !== undefined) updates.category = category;
  if (status !== undefined) updates.status = status;

  product = await Product.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  );

  // Create stock log if stock changed
  if (stock !== undefined && previousStock !== newStock) {
    await StockLog.createLog({
      productId: product._id,
      previousStock,
      newStock,
      changeType: STOCK_CHANGE_TYPE.MANUAL_UPDATE,
      changedBy: req.user._id,
      note: 'Manual stock update by vendor'
    });
  }

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product
  });
});

// @desc    Delete product (Vendor only - own products) - Soft delete
// @route   DELETE /api/products/:id
// @access  Private/Vendor (Approved)
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    vendorId: req.user._id,
    isDeleted: false
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found or you do not have permission to delete it'
    });
  }

  await product.softDelete();

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully'
  });
});

// @desc    Get vendor's own products
// @route   GET /api/products/my-products
// @access  Private/Vendor (Approved)
exports.getMyProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { status, category, search } = req.query;

  const query = {
    vendorId: req.user._id,
    isDeleted: false
  };

  if (status) query.status = status;
  if (category) query.category = category;
  if (search) {
    query.$or = [
      { productName: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const [products, total] = await Promise.all([
    Product.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Product.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(products, total, page, limit)
  });
});

// @desc    Get all active products (Public/Customer)
// @route   GET /api/products
// @access  Public
exports.getAllProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { category, search, minPrice, maxPrice, sortBy, sortOrder } = req.query;

  const query = {
    status: PRODUCT_STATUS.ACTIVE,
    isDeleted: false,
    stock: { $gt: 0 }
  };

  if (category) query.category = category;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = parseFloat(minPrice);
    if (maxPrice) query.price.$lte = parseFloat(maxPrice);
  }
  if (search) {
    query.$or = [
      { productName: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  // Sorting
  const sort = {};
  if (sortBy) {
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
  } else {
    sort.createdAt = -1;
  }

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('vendorId', 'name businessName')
      .skip(skip)
      .limit(limit)
      .sort(sort),
    Product.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(products, total, page, limit)
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    isDeleted: false
  }).populate('vendorId', 'name businessName');

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  res.status(200).json({
    success: true,
    data: product
  });
});

// @desc    Get product categories
// @route   GET /api/products/categories
// @access  Public
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category', {
    status: PRODUCT_STATUS.ACTIVE,
    isDeleted: false
  });

  res.status(200).json({
    success: true,
    data: categories
  });
});
