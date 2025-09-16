const express = require('express');
const router = express.Router();

const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
} = require('../controllers/cartController');

const { protect } = require('../middleware/auth');
const { validateObjectId } = require('../utils/validators');

// Toutes les routes du panier nécessitent une authentification
router.use(protect);

// @route   GET /api/cart
// @desc    Obtenir le panier de l'utilisateur
// @access  Private
router.get('/', getCart);

// @route   POST /api/cart/items
// @desc    Ajouter un article au panier
// @access  Private
router.post('/items', addToCart);

// @route   PUT /api/cart/items/:productId
// @desc    Mettre à jour la quantité d'un article
// @access  Private
router.put('/items/:productId', validateObjectId('productId'), updateCartItem);

// @route   DELETE /api/cart/items/:productId
// @desc    Supprimer un article du panier
// @access  Private
router.delete('/items/:productId', validateObjectId('productId'), removeFromCart);

// @route   DELETE /api/cart
// @desc    Vider le panier
// @access  Private
router.delete('/', clearCart);

module.exports = router;
