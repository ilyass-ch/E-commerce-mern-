const Cart = require('../models/Cart');
const Product = require('../models/Product');
const logger = require('../utils/logger');

// @desc    Obtenir le panier de l'utilisateur
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res) => {
  try {
    const cart = await Cart.getOrCreateCart(req.user._id);
    await cart.getPopulatedCart();

    res.json({
      success: true,
      data: { cart }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération du panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération du panier'
    });
  }
};

// @desc    Ajouter un article au panier
// @route   POST /api/cart/items
// @access  Private
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'ID du produit requis'
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'La quantité doit être au moins 1'
      });
    }

    // Vérifier que le produit existe et est actif
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé ou indisponible'
      });
    }

    // Vérifier le stock si nécessaire
    if (product.stock.trackQuantity && product.stock.quantity < quantity) {
      if (!product.stock.allowBackorder) {
        return res.status(400).json({
          success: false,
          message: 'Stock insuffisant'
        });
      }
    }

    // Obtenir ou créer le panier
    const cart = await Cart.getOrCreateCart(req.user._id);

    // Ajouter l'article au panier
    await cart.addItem(productId, quantity, product.price);
    await cart.getPopulatedCart();

    logger.info(`Article ajouté au panier: ${product.name} x${quantity} par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Article ajouté au panier',
      data: { cart }
    });

  } catch (error) {
    logger.error('Erreur lors de l\'ajout au panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de l\'ajout au panier'
    });
  }
};

// @desc    Mettre à jour la quantité d'un article
// @route   PUT /api/cart/items/:productId
// @access  Private
const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'La quantité ne peut pas être négative'
      });
    }

    // Vérifier que le produit existe
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Vérifier le stock si nécessaire
    if (quantity > 0 && product.stock.trackQuantity && product.stock.quantity < quantity) {
      if (!product.stock.allowBackorder) {
        return res.status(400).json({
          success: false,
          message: 'Stock insuffisant'
        });
      }
    }

    const cart = await Cart.getOrCreateCart(req.user._id);
    await cart.updateItemQuantity(productId, quantity);
    await cart.getPopulatedCart();

    logger.info(`Quantité mise à jour dans le panier: ${product.name} x${quantity} par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Quantité mise à jour',
      data: { cart }
    });

  } catch (error) {
    logger.error('Erreur lors de la mise à jour du panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour du panier'
    });
  }
};

// @desc    Supprimer un article du panier
// @route   DELETE /api/cart/items/:productId
// @access  Private
const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.getOrCreateCart(req.user._id);
    await cart.removeItem(productId);
    await cart.getPopulatedCart();

    logger.info(`Article supprimé du panier: ${productId} par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Article supprimé du panier',
      data: { cart }
    });

  } catch (error) {
    logger.error('Erreur lors de la suppression du panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression du panier'
    });
  }
};

// @desc    Vider le panier
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.getOrCreateCart(req.user._id);
    await cart.clear();

    logger.info(`Panier vidé par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Panier vidé',
      data: { cart }
    });

  } catch (error) {
    logger.error('Erreur lors du vidage du panier:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors du vidage du panier'
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};
