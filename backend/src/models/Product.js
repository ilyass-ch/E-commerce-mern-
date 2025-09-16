const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom du produit est requis'],
    trim: true,
    maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    trim: true,
    maxlength: [2000, 'La description ne peut pas dépasser 2000 caractères']
  },
  shortDescription: {
    type: String,
    trim: true,
    maxlength: [200, 'La description courte ne peut pas dépasser 200 caractères']
  },
  price: {
    type: Number,
    required: [true, 'Le prix est requis'],
    min: [0, 'Le prix ne peut pas être négatif']
  },
  comparePrice: {
    type: Number,
    min: [0, 'Le prix de comparaison ne peut pas être négatif']
  },
  cost: {
    type: Number,
    min: [0, 'Le coût ne peut pas être négatif']
  },
  sku: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    uppercase: true
  },
  barcode: {
    type: String,
    sparse: true,
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'La catégorie est requise']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  images: [{
    data: {
      type: String, // Base64 data URL (data:image/jpeg;base64,...)
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    alt: {
      type: String,
      default: ''
    },
    isPrimary: {
      type: Boolean,
      default: false
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  stock: {
    quantity: {
      type: Number,
      required: [true, 'La quantité en stock est requise'],
      min: [0, 'La quantité ne peut pas être négative'],
      default: 0
    },
    trackQuantity: {
      type: Boolean,
      default: true
    },
    allowBackorder: {
      type: Boolean,
      default: false
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: [0, 'Le seuil ne peut pas être négatif']
    }
  },
  dimensions: {
    weight: { type: Number, min: 0 },
    length: { type: Number, min: 0 },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 }
  },
  seo: {
    title: { type: String, maxlength: 60 },
    description: { type: String, maxlength: 160 },
    keywords: [{ type: String, trim: true }]
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isDigital: {
    type: Boolean,
    default: false
  },
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0, min: 0 }
  },
  salesCount: {
    type: Number,
    default: 0,
    min: 0
  },
  viewCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual pour le statut du stock
productSchema.virtual('stockStatus').get(function() {
  if (!this.stock.trackQuantity) return 'unlimited';
  if (this.stock.quantity <= 0) return this.stock.allowBackorder ? 'backorder' : 'out_of_stock';
  if (this.stock.quantity <= this.stock.lowStockThreshold) return 'low_stock';
  return 'in_stock';
});

// Virtual pour le pourcentage de réduction
productSchema.virtual('discountPercentage').get(function() {
  if (!this.comparePrice || this.comparePrice <= this.price) return 0;
  return Math.round(((this.comparePrice - this.price) / this.comparePrice) * 100);
});

// Virtual pour l'image principale
productSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary || this.images[0] || null;
});

// Index pour améliorer les performances
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ price: 1 });
productSchema.index({ 'rating.average': -1 });
productSchema.index({ salesCount: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ slug: 1 });
productSchema.index({ sku: 1 });

// Middleware pour générer le slug avant sauvegarde
productSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  
  // Générer un SKU automatique si non fourni
  if (this.isNew && !this.sku) {
    this.sku = `PRD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
  }
  
  next();
});

// Méthode pour incrémenter le nombre de vues
productSchema.methods.incrementViewCount = function() {
  this.viewCount += 1;
  return this.save();
};

// Méthode pour mettre à jour le stock
productSchema.methods.updateStock = function(quantity, operation = 'subtract') {
  if (!this.stock.trackQuantity) return this;
  
  if (operation === 'subtract') {
    this.stock.quantity = Math.max(0, this.stock.quantity - quantity);
  } else if (operation === 'add') {
    this.stock.quantity += quantity;
  }
  
  return this.save();
};

// Méthode statique pour rechercher des produits
productSchema.statics.search = function(query, options = {}) {
  const {
    category,
    minPrice,
    maxPrice,
    inStock = true,
    isActive = true,
    sort = '-createdAt',
    page = 1,
    limit = 20
  } = options;

  const filter = { isActive };
  
  if (query) {
    filter.$text = { $search: query };
  }
  
  if (category) {
    filter.category = category;
  }
  
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }
  
  if (inStock) {
    filter.$or = [
      { 'stock.trackQuantity': false },
      { 'stock.quantity': { $gt: 0 } },
      { 'stock.allowBackorder': true }
    ];
  }

  return this.find(filter)
    .populate('category', 'name slug')
    .sort(sort)
    .limit(limit * 1)
    .skip((page - 1) * limit);
};

module.exports = mongoose.model('Product', productSchema);
