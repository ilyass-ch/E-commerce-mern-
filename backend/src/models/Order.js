const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  total: {
    type: Number,
    required: true,
    min: 0
  }
});

const addressSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  company: { type: String, trim: true },
  street: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  postalCode: { type: String, required: true, trim: true },
  country: { type: String, required: true, trim: true, default: 'France' },
  phone: { type: String, trim: true }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: [
      'credit_card',
      'paypal',
      'apple_pay',
      'google_pay',
      'bank_transfer',
      'cash_on_delivery',
      'stripe',
      'klarna',
      'crypto'
    ],
    required: true
  },
  shippingAddress: {
    type: addressSchema,
    required: true
  },
  billingAddress: {
    type: addressSchema,
    required: true
  },
  pricing: {
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    codFee: { type: Number, default: 0, min: 0 }, // Frais paiement à la livraison
    total: { type: Number, required: true, min: 0 }
  },
  shipping: {
    method: { type: String, default: 'standard' },
    trackingNumber: { type: String, trim: true },
    estimatedDelivery: { type: Date },
    actualDelivery: { type: Date }
  },
  notes: {
    customer: { type: String, trim: true, maxlength: 500 },
    admin: { type: String, trim: true, maxlength: 1000 }
  },
  timeline: [{
    status: { type: String, required: true },
    date: { type: Date, default: Date.now },
    note: { type: String, trim: true }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual pour le nom complet de l'adresse de livraison
orderSchema.virtual('shippingAddress.fullName').get(function() {
  return `${this.shippingAddress.firstName} ${this.shippingAddress.lastName}`;
});

// Virtual pour le nom complet de l'adresse de facturation
orderSchema.virtual('billingAddress.fullName').get(function() {
  return `${this.billingAddress.firstName} ${this.billingAddress.lastName}`;
});

// Virtual pour vérifier si la commande peut être annulée
orderSchema.virtual('canBeCancelled').get(function() {
  return ['pending', 'confirmed'].includes(this.status);
});

// Virtual pour vérifier si la commande est complète
orderSchema.virtual('isCompleted').get(function() {
  return ['delivered', 'cancelled', 'refunded'].includes(this.status);
});

// Index pour améliorer les performances
orderSchema.index({ user: 1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'pricing.total': 1 });

// Middleware pour générer le numéro de commande avant sauvegarde
orderSchema.pre('save', function(next) {
  if (this.isNew && !this.orderNumber) {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 5).toUpperCase();
    this.orderNumber = `ORD-${timestamp}-${random}`;
  }
  
  // Ajouter l'événement à la timeline si le statut change
  if (this.isModified('status') && !this.isNew) {
    this.timeline.push({
      status: this.status,
      date: new Date(),
      note: `Statut changé vers: ${this.status}`
    });
  }
  
  next();
});

// Méthode pour calculer le total de la commande
orderSchema.methods.calculateTotal = function() {
  const subtotal = this.items.reduce((sum, item) => sum + item.total, 0);
  this.pricing.subtotal = subtotal;
  this.pricing.total = subtotal + this.pricing.shipping + this.pricing.tax + this.pricing.codFee - this.pricing.discount;
  return this.pricing.total;
};

// Méthode pour mettre à jour le statut
orderSchema.methods.updateStatus = function(newStatus, note = '') {
  this.status = newStatus;
  this.timeline.push({
    status: newStatus,
    date: new Date(),
    note: note || `Statut changé vers: ${newStatus}`
  });
  return this.save();
};

// Méthode pour ajouter une note admin
orderSchema.methods.addAdminNote = function(note) {
  this.notes.admin = note;
  return this.save();
};

// Méthode statique pour obtenir les statistiques de commandes
orderSchema.statics.getOrderStats = function(startDate, endDate) {
  const matchStage = {};
  
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$pricing.total' },
        averageOrderValue: { $avg: '$pricing.total' },
        statusBreakdown: {
          $push: {
            status: '$status',
            total: '$pricing.total'
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        totalOrders: 1,
        totalRevenue: { $round: ['$totalRevenue', 2] },
        averageOrderValue: { $round: ['$averageOrderValue', 2] },
        statusBreakdown: 1
      }
    }
  ]);
};

// Méthode statique pour obtenir les ventes par période
orderSchema.statics.getSalesByPeriod = function(period = 'day', limit = 30) {
  const groupBy = {
    day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
    week: { $dateToString: { format: '%Y-W%U', date: '$createdAt' } },
    month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }
  };

  return this.aggregate([
    {
      $match: {
        status: { $nin: ['cancelled', 'refunded'] },
        createdAt: { $gte: new Date(Date.now() - limit * 24 * 60 * 60 * 1000) }
      }
    },
    {
      $group: {
        _id: groupBy[period],
        totalSales: { $sum: '$pricing.total' },
        orderCount: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } },
    { $limit: limit }
  ]);
};

module.exports = mongoose.model('Order', orderSchema);
