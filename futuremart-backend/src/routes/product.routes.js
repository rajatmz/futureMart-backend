const express = require('express');
const router = express.Router();
const {
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts,
  getAllProducts,
  getProduct,
  getCategories
} = require('../controllers/product.controller');
const { protect, requireApprovedVendor } = require('../middleware/auth');
const {
  createProductValidator,
  updateProductValidator,
  productIdValidator,
  listProductsValidator
} = require('../validators/product.validator');
const { handleValidationErrors } = require('../utils/helpers');

// Public routes
router.get('/categories', getCategories);
router.get('/', listProductsValidator, handleValidationErrors, getAllProducts);
router.get('/:id', productIdValidator, handleValidationErrors, getProduct);

// Vendor routes (require approved vendor)
router.post(
  '/',
  protect,
  requireApprovedVendor,
  createProductValidator,
  handleValidationErrors,
  createProduct
);

router.get(
  '/vendor/my-products',
  protect,
  requireApprovedVendor,
  listProductsValidator,
  handleValidationErrors,
  getMyProducts
);

router.put(
  '/:id',
  protect,
  requireApprovedVendor,
  updateProductValidator,
  handleValidationErrors,
  updateProduct
);

router.delete(
  '/:id',
  protect,
  requireApprovedVendor,
  productIdValidator,
  handleValidationErrors,
  deleteProduct
);

module.exports = router;
