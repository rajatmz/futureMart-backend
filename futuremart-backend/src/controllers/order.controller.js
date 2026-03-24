const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const { ORDER_STATUS, PAYMENT_STATUS, PRODUCT_STATUS, STOCK_CHANGE_TYPE, ROLES } = require('../config/constants');
const { asyncHandler, getPagination, paginatedResponse } = require('../utils/helpers');

// @desc    Place order (Customer only)
// @route   POST /api/orders
// @access  Private/Customer
exports.placeOrder = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { items, address } = req.body;

    // Validate and process items
    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);

      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      if (product.isDeleted) {
        throw new Error(`Product "${product.productName}" is no longer available`);
      }

      if (product.status !== PRODUCT_STATUS.ACTIVE) {
        throw new Error(`Product "${product.productName}" is not active`);
      }

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for "${product.productName}". Available: ${product.stock}, Requested: ${item.quantity}`);
      }

      const priceAtPurchase = product.discountPrice || product.price;
      const itemTotal = priceAtPurchase * item.quantity;

      orderItems.push({
        productId: product._id,
        productName: product.productName,
        quantity: item.quantity,
        priceAtPurchase,
        vendorId: product.vendorId
      });

      totalAmount += itemTotal;

      // Update stock
      const previousStock = product.stock;
      product.stock -= item.quantity;
      await product.save({ session });

      // Create stock log
      await StockLog.create([{
        productId: product._id,
        previousStock,
        newStock: product.stock,
        changeType: STOCK_CHANGE_TYPE.ORDER_PLACED,
        changedBy: req.user._id,
        note: `Stock reduced for order`
      }], { session });
    }

    // Generate order number
    const orderNumber = await Order.generateOrderNumber();

    // Create order
    const order = await Order.create([{
      orderNumber,
      customerId: req.user._id,
      items: orderItems,
      totalAmount,
      orderStatus: ORDER_STATUS.PLACED,
      paymentStatus: PAYMENT_STATUS.PENDING,
      address,
      statusHistory: [{
        status: ORDER_STATUS.PLACED,
        changedAt: new Date(),
        changedBy: req.user._id,
        note: 'Order placed'
      }]
    }], { session });

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order[0]
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
});

// @desc    Get my orders (Customer)
// @route   GET /api/orders/my-orders
// @access  Private/Customer
exports.getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { status } = req.query;

  const query = { customerId: req.user._id };
  if (status) query.orderStatus = status;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('items.productId', 'productName images')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Order.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(orders, total, page, limit)
  });
});

// @desc    Get vendor orders (Vendor)
// @route   GET /api/orders/vendor-orders
// @access  Private/Vendor
exports.getVendorOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { status } = req.query;

  const query = { 'items.vendorId': req.user._id };
  if (status) query.orderStatus = status;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('customerId', 'name email')
      .populate('items.productId', 'productName')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Order.countDocuments(query)
  ]);

  // Filter items to show only vendor's products
  const vendorOrders = orders.map(order => {
    const orderObj = order.toObject();
    orderObj.items = orderObj.items.filter(
      item => item.vendorId.toString() === req.user._id.toString()
    );
    orderObj.vendorTotal = orderObj.items.reduce(
      (sum, item) => sum + (item.priceAtPurchase * item.quantity), 0
    );
    return orderObj;
  });

  res.status(200).json({
    success: true,
    ...paginatedResponse(vendorOrders, total, page, limit)
  });
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { status, customerId, vendorId } = req.query;

  const query = {};
  if (status) query.orderStatus = status;
  if (customerId) query.customerId = customerId;
  if (vendorId) query['items.vendorId'] = vendorId;

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('customerId', 'name email')
      .populate('items.productId', 'productName')
      .populate('items.vendorId', 'name businessName')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Order.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    ...paginatedResponse(orders, total, page, limit)
  });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customerId', 'name email phone')
    .populate('items.productId', 'productName images')
    .populate('items.vendorId', 'name businessName');

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  // Check access based on role
  if (req.user.role === ROLES.CUSTOMER && order.customerId._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'You do not have access to this order'
    });
  }

  if (req.user.role === ROLES.VENDOR) {
    const hasVendorItems = order.items.some(
      item => item.vendorId._id.toString() === req.user._id.toString()
    );
    if (!hasVendorItems) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this order'
      });
    }
  }

  res.status(200).json({
    success: true,
    data: order
  });
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Vendor/Admin
exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  // Vendor can only update status for orders containing their products
  if (req.user.role === ROLES.VENDOR) {
    const hasVendorItems = order.items.some(
      item => item.vendorId.toString() === req.user._id.toString()
    );
    if (!hasVendorItems) {
      return res.status(403).json({
        success: false,
        message: 'You cannot update status for this order'
      });
    }
  }

  // Validate status transition
  if (!order.canTransitionTo(status)) {
    return res.status(400).json({
      success: false,
      message: `Cannot transition from "${order.orderStatus}" to "${status}"`
    });
  }

  // Update order status
  order.orderStatus = status;
  order.statusHistory.push({
    status,
    changedAt: new Date(),
    changedBy: req.user._id,
    note
  });

  // If delivered, mark payment as paid
  if (status === ORDER_STATUS.DELIVERED) {
    order.paymentStatus = PAYMENT_STATUS.PAID;
  }

  await order.save();

  res.status(200).json({
    success: true,
    message: 'Order status updated successfully',
    data: order
  });
});

// @desc    Cancel order (Customer only - if status is 'placed')
// @route   PUT /api/orders/:id/cancel
// @access  Private/Customer
exports.cancelOrder = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const order = await Order.findById(req.params.id).session(session);

    if (!order) {
      throw new Error('Order not found');
    }

    // Verify ownership
    if (order.customerId.toString() !== req.user._id.toString()) {
      throw new Error('You do not have permission to cancel this order');
    }

    // Check if order can be cancelled
    if (order.orderStatus !== ORDER_STATUS.PLACED) {
      throw new Error('Order can only be cancelled when status is "placed"');
    }

    // Restore stock for each item
    for (const item of order.items) {
      const product = await Product.findById(item.productId).session(session);
      if (product) {
        const previousStock = product.stock;
        product.stock += item.quantity;
        await product.save({ session });

        // Create stock log
        await StockLog.create([{
          productId: product._id,
          previousStock,
          newStock: product.stock,
          changeType: STOCK_CHANGE_TYPE.ORDER_CANCELLED,
          changedBy: req.user._id,
          orderId: order._id,
          note: `Stock restored due to order cancellation`
        }], { session });
      }
    }

    // Update order status
    order.orderStatus = ORDER_STATUS.CANCELLED;
    order.cancelledAt = new Date();
    order.cancelledBy = req.user._id;
    order.cancellationReason = req.body.reason || 'Cancelled by customer';
    order.statusHistory.push({
      status: ORDER_STATUS.CANCELLED,
      changedAt: new Date(),
      changedBy: req.user._id,
      note: req.body.reason || 'Cancelled by customer'
    });

    await order.save({ session });

    await session.commitTransaction();

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      data: order
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
});
