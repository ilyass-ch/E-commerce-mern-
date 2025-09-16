const Category = require('../models/Category');
const Product = require('../models/Product');
const logger = require('../utils/logger');
const { validationResult } = require('express-validator');

// @desc    Obtenir toutes les catégories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const { includeInactive = false } = req.query;
    
    const filter = includeInactive === 'true' ? {} : { isActive: true };
    
    const categories = await Category.find(filter)
      .populate('subcategories')
      .populate('productCount')
      .sort({ sortOrder: 1, name: 1 });

    res.json({
      success: true,
      data: { categories }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des catégories:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des catégories'
    });
  }
};

// @desc    Obtenir une catégorie par ID ou slug
// @route   GET /api/categories/:id
// @access  Public
const getCategory = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Chercher par ID MongoDB ou par slug
    const query = id.match(/^[0-9a-fA-F]{24}$/) 
      ? { _id: id } 
      : { slug: id };

    const category = await Category.findOne({ ...query, isActive: true })
      .populate('subcategories')
      .populate('productCount');

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Catégorie non trouvée'
      });
    }

    // Obtenir la hiérarchie de la catégorie
    const hierarchy = await category.getHierarchy();

    res.json({
      success: true,
      data: { 
        category,
        hierarchy
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération de la catégorie:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération de la catégorie'
    });
  }
};

// @desc    Créer une nouvelle catégorie
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    // Vérifier que la catégorie parent existe si fournie
    if (req.body.parentCategory) {
      const parentCategory = await Category.findById(req.body.parentCategory);
      if (!parentCategory) {
        return res.status(400).json({
          success: false,
          message: 'Catégorie parent non trouvée'
        });
      }
    }

    const category = new Category(req.body);
    await category.save();

    const populatedCategory = await Category.findById(category._id)
      .populate('subcategories')
      .populate('productCount');

    logger.info(`Nouvelle catégorie créée: ${category.name} par ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Catégorie créée avec succès',
      data: { category: populatedCategory }
    });

  } catch (error) {
    logger.error('Erreur lors de la création de la catégorie:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Une catégorie avec ce nom existe déjà'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création de la catégorie'
    });
  }
};

// @desc    Mettre à jour une catégorie
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { id } = req.params;

    // Vérifier que la catégorie parent existe si fournie
    if (req.body.parentCategory) {
      const parentCategory = await Category.findById(req.body.parentCategory);
      if (!parentCategory) {
        return res.status(400).json({
          success: false,
          message: 'Catégorie parent non trouvée'
        });
      }

      // Empêcher qu'une catégorie soit son propre parent
      if (req.body.parentCategory === id) {
        return res.status(400).json({
          success: false,
          message: 'Une catégorie ne peut pas être son propre parent'
        });
      }
    }

    const category = await Category.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    ).populate('subcategories').populate('productCount');

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Catégorie non trouvée'
      });
    }

    logger.info(`Catégorie mise à jour: ${category.name} par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Catégorie mise à jour avec succès',
      data: { category }
    });

  } catch (error) {
    logger.error('Erreur lors de la mise à jour de la catégorie:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Une catégorie avec ce nom existe déjà'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour de la catégorie'
    });
  }
};

// @desc    Supprimer une catégorie
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Catégorie non trouvée'
      });
    }

    // Vérifier s'il y a des produits dans cette catégorie
    const productCount = await Product.countDocuments({ category: id });
    if (productCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer la catégorie. ${productCount} produit(s) y sont associés.`
      });
    }

    // Vérifier s'il y a des sous-catégories
    const subcategoryCount = await Category.countDocuments({ parentCategory: id });
    if (subcategoryCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer la catégorie. ${subcategoryCount} sous-catégorie(s) y sont associées.`
      });
    }

    await Category.findByIdAndDelete(id);

    logger.info(`Catégorie supprimée: ${category.name} par ${req.user.email}`);

    res.json({
      success: true,
      message: 'Catégorie supprimée avec succès'
    });

  } catch (error) {
    logger.error('Erreur lors de la suppression de la catégorie:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression de la catégorie'
    });
  }
};

// @desc    Obtenir les produits d'une catégorie
// @route   GET /api/categories/:id/products
// @access  Public
const getCategoryProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      page = 1,
      limit = 20,
      sort = '-createdAt',
      minPrice,
      maxPrice,
      inStock
    } = req.query;

    // Chercher par ID MongoDB ou par slug
    const query = id.match(/^[0-9a-fA-F]{24}$/) 
      ? { _id: id } 
      : { slug: id };

    const category = await Category.findOne({ ...query, isActive: true });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Catégorie non trouvée'
      });
    }

    const options = {
      category: category._id,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      inStock: inStock === 'true',
      sort,
      page: parseInt(page),
      limit: parseInt(limit)
    };

    const products = await Product.search('', options);
    const total = await Product.countDocuments({
      category: category._id,
      isActive: true,
      ...(options.minPrice || options.maxPrice ? {
        price: {
          ...(options.minPrice && { $gte: options.minPrice }),
          ...(options.maxPrice && { $lte: options.maxPrice })
        }
      } : {}),
      ...(options.inStock ? {
        $or: [
          { 'stock.trackQuantity': false },
          { 'stock.quantity': { $gt: 0 } },
          { 'stock.allowBackorder': true }
        ]
      } : {})
    });

    res.json({
      success: true,
      data: {
        category,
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
    logger.error('Erreur lors de la récupération des produits de la catégorie:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des produits'
    });
  }
};

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryProducts
};
