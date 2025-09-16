const express = require('express');
const router = express.Router();

const {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  getUserOrders
} = require('../controllers/orderController');

const { protect } = require('../middleware/auth');
const { requireAdmin, requireAdminOrOwner } = require('../middleware/admin');
const {
  validateOrder,
  validateObjectId,
  validatePagination
} = require('../utils/validators');

// Toutes les routes nécessitent une authentification
router.use(protect);

// @route   GET /api/orders/my
// @desc    Obtenir les commandes de l'utilisateur connecté
// @access  Private
router.get('/my', validatePagination, getUserOrders);

// @route   GET /api/orders
// @desc    Obtenir toutes les commandes (Admin)
// @access  Private/Admin
router.get('/', requireAdmin, validatePagination, getOrders);

// @route   GET /api/orders/:id
// @desc    Obtenir une commande par ID
// @access  Private/Admin ou propriétaire
router.get('/:id', validateObjectId('id'), getOrder);

// @route   POST /api/orders
// @desc    Créer une nouvelle commande
// @access  Private
router.post('/', validateOrder, createOrder);

// @route   PATCH /api/orders/:id/status
// @desc    Mettre à jour le statut d'une commande
// @access  Private/Admin
router.patch('/:id/status', validateObjectId('id'), requireAdmin, updateOrderStatus);

module.exports = router;
