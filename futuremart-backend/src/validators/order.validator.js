const { body, param, query } = require('express-validator');
const { ORDER_STATUS } = require('../config/constants');

exports.placeOrderValidator = [
  body('items')
    .isArray({ min: 1 }).withMessage('Order must have at least one item'),
  body('items.*.productId')
    .isMongoId().withMessage('Invalid product ID'),
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('address')
    .notEmpty().withMessage('Address is required'),
  body('address.street')
    .trim()
    .notEmpty().withMessage('Street address is required'),
  body('address.city')
    .trim()
    .notEmpty().withMessage('City is required'),
  body('address.state')
    .trim()
    .notEmpty().withMessage('State is required'),
  body('address.zipCode')
    .trim()
    .notEmpty().withMessage('Zip code is required')
];

exports.updateOrderStatusValidator = [
  param('id')
    .isMongoId().withMessage('Invalid order ID'),
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(Object.values(ORDER_STATUS)).withMessage('Invalid order status')
];

exports.orderIdValidator = [
  param('id')
    .isMongoId().withMessage('Invalid order ID')
];

exports.listOrdersValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(Object.values(ORDER_STATUS)).withMessage('Invalid order status')
];
