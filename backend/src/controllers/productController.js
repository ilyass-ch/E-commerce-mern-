const Product = require('../models/Product');
const Category = require('../models/Category');
const logger = require('../utils/logger');
const { validationResult } = require('express-validator');

// @desc    Obtenir tous les produits avec filtres et pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      sort = '-createdAt',
      category,
      minPrice,
      maxPrice,
      inStock,
      featured,
      search
    } = req.query;

    const options = {
      category,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      inStock: inStock === 'true',
      sort,
      page: parseInt(page),
      limit: parseInt(limit)
    };

    // Si featured est demandé, modifier le filtre
    let query = Product.search(search, options);
    
    if (featured === 'true') {
      query = query.where('isFeatured').equals(true);
    }

    const products = await query;
    
    // Compter le total pour la pagination
    const totalQuery = Product.find(query.getQuery());
    if (featured === 'true') {
      totalQuery.where('isFeatured').equals(true);
    }
    const total = await totalQuery.countDocuments();

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalProducts: total,
          hasNext: page * limit < total,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des produits:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des produits'
    });
  }
};

// @desc    Obtenir un produit par ID ou slug
// @route   GET /api/products/:id
// @access  Public
const getProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Chercher par ID MongoDB ou par slug
    const query = id.match(/^[0-9a-fA-F]{24}$/) 
      ? { _id: id } 
      : { slug: id };

    const product = await Product.findOne({ ...query, isActive: true })
      .populate('category', 'name slug description');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Incrémenter le compteur de vues (en arrière-plan)
    product.incrementViewCount().catch(err => 
      logger.error('Erreur lors de l\'incrémentation des vues:', err)
    );

    res.json({
      success: true,
      data: { product }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération du produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération du produit'
    });
  }
};

// @desc    Créer un nouveau produit
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    // Validation de base
    if (!req.body.name || !req.body.price) {
      return res.status(400).json({
        success: false,
        message: 'Nom et prix sont requis'
      });
    }

    // Vérifier que la catégorie existe si fournie
    if (req.body.category) {
      const category = await Category.findById(req.body.category);
      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Catégorie non trouvée'
        });
      }
    }

    // Préparer les données du produit
    const productData = { ...req.body };

    // Traitement des images directement depuis le body
    if (req.body.images && Array.isArray(req.body.images)) {
      productData.images = req.body.images.map((imageData, index) => {
        if (typeof imageData === 'string') {
          // Si c'est une chaîne base64 complète (data:image/...)
          if (imageData.startsWith('data:')) {
            const [header, data] = imageData.split(',');
            const contentType = header.match(/data:([^;]+)/)?.[1] || 'image/jpeg';

            return {
              data: data,
              contentType: contentType,
              filename: `image-${index + 1}.${contentType.split('/')[1]}`,
              size: Math.round(data.length * 0.75),
              isPrimary: index === 0
            };
          } else {
            // Si c'est juste les données base64
            return {
              data: imageData,
              contentType: 'image/jpeg',
              filename: `image-${index + 1}.jpg`,
              size: Math.round(imageData.length * 0.75),
              isPrimary: index === 0
            };
          }
        } else if (typeof imageData === 'object' && imageData.data) {
          // Si c'est déjà un objet image
          return {
            ...imageData,
            isPrimary: index === 0
          };
        }
        return null;
      }).filter(Boolean);
    }

    const product = new Product(productData);
    await product.save();

    const populatedProduct = await Product.findById(product._id)
      .populate('category', 'name slug description');

    logger.info(`Nouveau produit créé: ${product.name} par ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      data: { product: populatedProduct }
    });

  } catch (error) {
    logger.error('Erreur lors de la création du produit:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({
        success: false,
        message: `${field} existe déjà`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création du produit'
    });
  }
};

// @desc    Mettre à jour un produit
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que la catégorie existe si elle est fournie
    if (req.body.category) {
      const category = await Category.findById(req.body.category);
      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Catégorie non trouvée'
        });
      }
    }

    // Préparer les données de mise à jour
    const updateData = { ...req.body };

    // Traitement des images directement depuis le body
    if (req.body.images && Array.isArray(req.body.images)) {
      updateData.images = req.body.images.map((imageData, index) => {
        if (typeof imageData === 'string') {
          // Si c'est une chaîne base64 complète (data:image/...)
          if (imageData.startsWith('data:')) {
            const [header, data] = imageData.split(',');
            const contentType = header.match(/data:([^;]+)/)?.[1] || 'image/jpeg';

            return {
              data: data,
              contentType: contentType,
              filename: `image-${index + 1}.${contentType.split('/')[1]}`,
              size: Math.round(data.length * 0.75),
              isPrimary: index === 0
            };
          } else {
            // Si c'est juste les données base64
            return {
              data: imageData,
              contentType: 'image/jpeg',
              filename: `image-${index + 1}.jpg`,
              size: Math.round(imageData.length * 0.75),
              isPrimary: index === 0
            };
          }
        } else if (typeof imageData === 'object' && imageData.data) {
          // Si c'est déjà un objet image
          return {
            ...imageData,
            isPrimary: index === 0
          };
        }
        return null;
      }).filter(Boolean);
    }

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('category', 'name slug description');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    logger.info(`Produit mis à jour: ${product.name} par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Produit mis à jour avec succès',
      data: { product }
    });

  } catch (error) {
    logger.error('Erreur lors de la mise à jour du produit:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({
        success: false,
        message: `${field} existe déjà`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour du produit'
    });
  }
};

// @desc    Supprimer un produit
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    await Product.findByIdAndDelete(id);

    logger.info(`Produit supprimé: ${product.name} par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Produit supprimé avec succès'
    });

  } catch (error) {
    logger.error('Erreur lors de la suppression du produit:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression du produit'
    });
  }
};

// @desc    Mettre à jour le stock d'un produit
// @route   PATCH /api/products/:id/stock
// @access  Private/Admin
const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, operation = 'set' } = req.body;

    if (typeof quantity !== 'number' || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantité invalide'
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    if (operation === 'set') {
      product.stock.quantity = quantity;
    } else if (operation === 'add') {
      product.stock.quantity += quantity;
    } else if (operation === 'subtract') {
      product.stock.quantity = Math.max(0, product.stock.quantity - quantity);
    }

    await product.save();

    logger.info(`Stock mis à jour pour ${product.name}: ${product.stock.quantity} par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Stock mis à jour avec succès',
      data: {
        product: {
          _id: product._id,
          name: product.name,
          stock: product.stock,
          stockStatus: product.stockStatus
        }
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la mise à jour du stock:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour du stock'
    });
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock
};
