const express = require('express');
const router = express.Router();

const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryProducts
} = require('../controllers/categoryController');

const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const {
  validateCategory,
  validateObjectId,
  validatePagination
} = require('../utils/validators');

// Routes publiques
// @route   GET /api/categories
// @desc    Obtenir toutes les catégories
// @access  Public
router.get('/', getCategories);

// @route   GET /api/categories/:id
// @desc    Obtenir une catégorie par ID ou slug
// @access  Public
router.get('/:id', getCategory);

// @route   GET /api/categories/:id/products
// @desc    Obtenir les produits d'une catégorie
// @access  Public
router.get('/:id/products', validatePagination, getCategoryProducts);

// Routes protégées (Admin seulement)
// @route   POST /api/categories
// @desc    Créer une nouvelle catégorie
// @access  Private/Admin
router.post('/', protect, requireAdmin, validateCategory, createCategory);

// @route   PUT /api/categories/:id
// @desc    Mettre à jour une catégorie
// @access  Private/Admin
router.put('/:id', protect, requireAdmin, validateObjectId('id'), validateCategory, updateCategory);

// @route   DELETE /api/categories/:id
// @desc    Supprimer une catégorie
// @access  Private/Admin
router.delete('/:id', protect, requireAdmin, validateObjectId('id'), deleteCategory);

module.exports = router;
