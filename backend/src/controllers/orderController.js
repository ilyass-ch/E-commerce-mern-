const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const logger = require('../utils/logger');
const { validationResult } = require('express-validator');

// @desc    Obtenir toutes les commandes (Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sort = '-createdAt',
      status,
      paymentStatus,
      search
    } = req.query;

    const filter = {};

    // Filtres
    if (status) {
      filter.status = status;
    }

    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shippingAddress.firstName': { $regex: search, $options: 'i' } },
        { 'shippingAddress.lastName': { $regex: search, $options: 'i' } }
      ];
    }

    const orders = await Order.find(filter)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name images')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalOrders: total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des commandes:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des commandes'
    });
  }
};

// @desc    Obtenir une commande par ID
// @route   GET /api/orders/:id
// @access  Private/Admin ou propriétaire
const getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name images sku');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée'
      });
    }

    // Vérifier les droits d'accès
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      });
    }

    res.json({
      success: true,
      data: { order }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération de la commande:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération de la commande'
    });
  }
};

// @desc    Obtenir les commandes de l'utilisateur connecté
// @route   GET /api/orders/my
// @access  Private
const getUserOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      status
    } = req.query;

    const filter = { user: req.user._id };

    if (status) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('items.product', 'name images')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalOrders: total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des commandes utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des commandes'
    });
  }
};

// @desc    Créer une nouvelle commande
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const {
      items,
      shippingAddress,
      billingAddress,
      paymentMethod,
      notes
    } = req.body;

    // Vérifier que tous les produits existent et calculer les totaux
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findOne({ _id: item.product, isActive: true });
      
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Produit non trouvé: ${item.product}`
        });
      }

      // Vérifier le stock
      if (product.stock.trackQuantity && product.stock.quantity < item.quantity) {
        if (!product.stock.allowBackorder) {
          return res.status(400).json({
            success: false,
            message: `Stock insuffisant pour ${product.name}`
          });
        }
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        total: itemTotal
      });

      // Mettre à jour le stock
      if (product.stock.trackQuantity) {
        await product.updateStock(item.quantity, 'subtract');
      }

      // Incrémenter le compteur de ventes
      product.salesCount += item.quantity;
      await product.save();
    }

    // Calculer les frais
    let shipping = subtotal > 50 ? 0 : 5.99; // Livraison gratuite au-dessus de 50€

    // Frais supplémentaires pour paiement à la livraison
    const codFee = paymentMethod === 'cash_on_delivery' ? 2.00 : 0;

    const tax = subtotal * 0.20; // TVA 20%
    const total = subtotal + shipping + tax + codFee;

    // Créer la commande
    const order = new Order({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentMethod,
      pricing: {
        subtotal,
        shipping,
        tax,
        codFee,
        total
      },
      notes: {
        customer: notes
      }
    });

    await order.save();

    // Vider le panier de l'utilisateur
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      await cart.clear();
    }

    // Populer la commande pour la réponse
    await order.populate('items.product', 'name images');

    logger.info(`Nouvelle commande créée: ${order.orderNumber} par ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Commande créée avec succès',
      data: { order }
    });

  } catch (error) {
    logger.error('Erreur lors de la création de la commande:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création de la commande'
    });
  }
};

// @desc    Mettre à jour le statut d'une commande
// @route   PATCH /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Statut invalide'
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée'
      });
    }

    // Mettre à jour le statut
    await order.updateStatus(status, note);

    // Si la commande est annulée, remettre les produits en stock
    if (status === 'cancelled' && order.status !== 'cancelled') {
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product && product.stock.trackQuantity) {
          await product.updateStock(item.quantity, 'add');
          product.salesCount = Math.max(0, product.salesCount - item.quantity);
          await product.save();
        }
      }
    }

    logger.info(`Statut de commande mis à jour: ${order.orderNumber} -> ${status} par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Statut mis à jour avec succès',
      data: { order }
    });

  } catch (error) {
    logger.error('Erreur lors de la mise à jour du statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour du statut'
    });
  }
};

module.exports = {
  getOrders,
  getOrder,
  getUserOrders,
  createOrder,
  updateOrderStatus
};
