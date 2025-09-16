const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'La quantité doit être au moins 1'],
    default: 1
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Le prix ne peut pas être négatif']
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  totalItems: {
    type: Number,
    default: 0,
    min: 0
  },
  totalPrice: {
    type: Number,
    default: 0,
    min: 0
  },
  lastModified: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
    index: { expireAfterSeconds: 0 }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual pour vérifier si le panier est vide
cartSchema.virtual('isEmpty').get(function() {
  return this.items.length === 0;
});

// Index pour améliorer les performances
cartSchema.index({ user: 1 });
cartSchema.index({ lastModified: 1 });

// Middleware pour calculer les totaux avant sauvegarde
cartSchema.pre('save', function(next) {
  this.totalItems = this.items.reduce((total, item) => total + item.quantity, 0);
  this.totalPrice = this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  this.lastModified = new Date();
  
  // Étendre la date d'expiration si le panier est modifié
  this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  
  next();
});

// Méthode pour ajouter un article au panier
cartSchema.methods.addItem = function(productId, quantity, price) {
  const existingItemIndex = this.items.findIndex(
    item => item.product.toString() === productId.toString()
  );

  if (existingItemIndex > -1) {
    // Mettre à jour la quantité si l'article existe déjà
    this.items[existingItemIndex].quantity += quantity;
    this.items[existingItemIndex].price = price; // Mettre à jour le prix au cas où il aurait changé
  } else {
    // Ajouter un nouvel article
    this.items.push({
      product: productId,
      quantity,
      price
    });
  }

  return this.save();
};

// Méthode pour mettre à jour la quantité d'un article
cartSchema.methods.updateItemQuantity = function(productId, quantity) {
  const itemIndex = this.items.findIndex(
    item => item.product.toString() === productId.toString()
  );

  if (itemIndex > -1) {
    if (quantity <= 0) {
      // Supprimer l'article si la quantité est 0 ou négative
      this.items.splice(itemIndex, 1);
    } else {
      this.items[itemIndex].quantity = quantity;
    }
  }

  return this.save();
};

// Méthode pour supprimer un article du panier
cartSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(
    item => item.product.toString() !== productId.toString()
  );

  return this.save();
};

// Méthode pour vider le panier
cartSchema.methods.clear = function() {
  this.items = [];
  return this.save();
};

// Méthode pour obtenir le panier avec les détails des produits
cartSchema.methods.getPopulatedCart = function() {
  return this.populate({
    path: 'items.product',
    select: 'name slug price images stock isActive',
    populate: {
      path: 'category',
      select: 'name slug'
    }
  });
};

// Méthode statique pour obtenir ou créer un panier pour un utilisateur
cartSchema.statics.getOrCreateCart = async function(userId) {
  let cart = await this.findOne({ user: userId });
  
  if (!cart) {
    cart = new this({ user: userId });
    await cart.save();
  }
  
  return cart;
};

// Méthode statique pour nettoyer les paniers expirés
cartSchema.statics.cleanExpiredCarts = function() {
  return this.deleteMany({
    expiresAt: { $lt: new Date() }
  });
};

module.exports = mongoose.model('Cart', cartSchema);
