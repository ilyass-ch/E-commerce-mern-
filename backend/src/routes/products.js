const express = require('express');
const router = express.Router();

const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock
} = require('../controllers/productController');

const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const {
  uploadMultiple,
  uploadSingle,
  validateBase64Images
} = require('../middleware/upload');
const {
  validateProduct,
  validateObjectId,
  validatePagination,
  validateSearch
} = require('../utils/validators');

// Routes publiques
// @route   GET /api/products
// @desc    Obtenir tous les produits avec filtres et pagination
// @access  Public
router.get('/', validatePagination, validateSearch, getProducts);

// @route   GET /api/products/:id
// @desc    Obtenir un produit par ID ou slug
// @access  Public
router.get('/:id', getProduct);

// Routes protégées (Admin seulement)
// @route   POST /api/products
// @desc    Créer un nouveau produit
// @access  Private/Admin
router.post('/',
  protect,
  requireAdmin,
  createProduct
);

// @route   PUT /api/products/:id
// @desc    Mettre à jour un produit
// @access  Private/Admin
router.put('/:id',
  protect,
  requireAdmin,
  validateObjectId('id'),
  updateProduct
);

// @route   DELETE /api/products/:id
// @desc    Supprimer un produit
// @access  Private/Admin
router.delete('/:id', protect, requireAdmin, validateObjectId('id'), deleteProduct);

// @route   PATCH /api/products/:id/stock
// @desc    Mettre à jour le stock d'un produit
// @access  Private/Admin
router.patch('/:id/stock', protect, requireAdmin, validateObjectId('id'), updateStock);

module.exports = router;
