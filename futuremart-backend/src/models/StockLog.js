const mongoose = require('mongoose');
const { STOCK_CHANGE_TYPE } = require('../config/constants');

const stockLogSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Product ID is required']
  },
  previousStock: {
    type: Number,
    required: true
  },
  newStock: {
    type: Number,
    required: true
  },
  changeType: {
    type: String,
    enum: Object.values(STOCK_CHANGE_TYPE),
    required: true
  },
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  note: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for faster queries
stockLogSchema.index({ productId: 1, createdAt: -1 });
stockLogSchema.index({ changedBy: 1 });
stockLogSchema.index({ changeType: 1 });

// Static method to create stock log
stockLogSchema.statics.createLog = async function(data) {
  return await this.create({
    productId: data.productId,
    previousStock: data.previousStock,
    newStock: data.newStock,
    changeType: data.changeType,
    changedBy: data.changedBy,
    orderId: data.orderId,
    note: data.note
  });
};

// Get stock change amount
stockLogSchema.methods.getChangeAmount = function() {
  return this.newStock - this.previousStock;
};

module.exports = mongoose.model('StockLog', stockLogSchema);
