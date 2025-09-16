const express = require('express');
const router = express.Router();

const {
  getDashboardStats,
  getSalesAnalytics,
  getTopProducts,
  getCategoryAnalytics,
  getConversionStats,
  getUserAnalytics,
  getRecentActivities
} = require('../controllers/analyticsController');

const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');

// Toutes les routes analytics nécessitent une authentification admin
router.use(protect, requireAdmin);

// @route   GET /api/analytics/dashboard
// @desc    Obtenir les statistiques générales du dashboard
// @access  Private/Admin
router.get('/dashboard', getDashboardStats);

// @route   GET /api/analytics/sales
// @desc    Obtenir les ventes par période
// @access  Private/Admin
router.get('/sales', getSalesAnalytics);

// @route   GET /api/analytics/top-products
// @desc    Obtenir les produits les plus vendus
// @access  Private/Admin
router.get('/top-products', getTopProducts);

// @route   GET /api/analytics/categories
// @desc    Obtenir la répartition des ventes par catégorie
// @access  Private/Admin
router.get('/categories', getCategoryAnalytics);

// @route   GET /api/analytics/conversion
// @desc    Obtenir les statistiques de conversion
// @access  Private/Admin
router.get('/conversion', getConversionStats);

// @route   GET /api/analytics/users
// @desc    Obtenir les statistiques des utilisateurs
// @access  Private/Admin
router.get('/users', getUserAnalytics);

// @route   GET /api/analytics/recent-activities
// @desc    Obtenir les activités récentes
// @access  Private/Admin
router.get('/recent-activities', getRecentActivities);

module.exports = router;
