module.exports = {
  // User Roles
  ROLES: {
    ADMIN: 'admin',
    VENDOR: 'vendor',
    CUSTOMER: 'customer'
  },

  // Vendor Status
  VENDOR_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected'
  },

  // Product Status
  PRODUCT_STATUS: {
    ACTIVE: 'active',
    INACTIVE: 'inactive'
  },

  // Order Status
  ORDER_STATUS: {
    PLACED: 'placed',
    CONFIRMED: 'confirmed',
    PACKED: 'packed',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled'
  },

  // Payment Status
  PAYMENT_STATUS: {
    PENDING: 'pending',
    PAID: 'paid',
    FAILED: 'failed',
    REFUNDED: 'refunded'
  },

  // Stock Change Types
  STOCK_CHANGE_TYPE: {
    ORDER_PLACED: 'order_placed',
    ORDER_CANCELLED: 'order_cancelled',
    MANUAL_UPDATE: 'manual_update',
    ADMIN_ADJUSTMENT: 'admin_adjustment'
  },

  // Valid Order Status Transitions
  ORDER_STATUS_TRANSITIONS: {
    placed: ['confirmed', 'cancelled'],
    confirmed: ['packed', 'cancelled'],
    packed: ['shipped'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: []
  }
};
