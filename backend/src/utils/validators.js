const { body, param, query } = require('express-validator');

// Validation pour l'inscription
const validateRegister = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('Le prénom est requis')
    .isLength({ min: 2, max: 50 })
    .withMessage('Le prénom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s-']+$/)
    .withMessage('Le prénom ne peut contenir que des lettres, espaces, tirets et apostrophes'),

  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Le nom est requis')
    .isLength({ min: 2, max: 50 })
    .withMessage('Le nom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s-']+$/)
    .withMessage('Le nom ne peut contenir que des lettres, espaces, tirets et apostrophes'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('L\'email est requis')
    .isEmail()
    .withMessage('Format d\'email invalide')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 6 })
    .withMessage('Le mot de passe doit contenir au moins 6 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre')
];

// Validation pour la connexion
const validateLogin = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('L\'email est requis')
    .isEmail()
    .withMessage('Format d\'email invalide')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Le mot de passe est requis')
];

// Validation pour le refresh token
const validateRefreshToken = [
  body('refreshToken')
    .notEmpty()
    .withMessage('Le refresh token est requis')
    .isJWT()
    .withMessage('Format de refresh token invalide')
];

// Validation pour les produits
const validateProduct = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Le nom du produit est requis')
    .isLength({ min: 2, max: 100 })
    .withMessage('Le nom doit contenir entre 2 et 100 caractères'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('La description est requise')
    .isLength({ min: 10, max: 2000 })
    .withMessage('La description doit contenir entre 10 et 2000 caractères'),

  body('price')
    .isFloat({ min: 0 })
    .withMessage('Le prix doit être un nombre positif'),

  body('category')
    .notEmpty()
    .withMessage('La catégorie est requise')
    .isMongoId()
    .withMessage('ID de catégorie invalide'),

  body('stock')
    .isInt({ min: 0 })
    .withMessage('Le stock doit être un nombre entier positif'),

  body('sku')
    .optional()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Le SKU doit contenir entre 3 et 50 caractères')
];

// Validation pour les catégories
const validateCategory = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Le nom de la catégorie est requis')
    .isLength({ min: 2, max: 50 })
    .withMessage('Le nom doit contenir entre 2 et 50 caractères'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('La description ne peut pas dépasser 500 caractères')
];

// Validation pour les commandes
const validateOrder = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('La commande doit contenir au moins un article'),

  body('items.*.product')
    .isMongoId()
    .withMessage('ID de produit invalide'),

  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('La quantité doit être un nombre entier positif'),

  body('shippingAddress.street')
    .trim()
    .notEmpty()
    .withMessage('L\'adresse de livraison est requise'),

  body('shippingAddress.city')
    .trim()
    .notEmpty()
    .withMessage('La ville est requise'),

  body('shippingAddress.postalCode')
    .trim()
    .notEmpty()
    .withMessage('Le code postal est requis')
    .matches(/^[0-9]{5}$/)
    .withMessage('Format de code postal invalide (5 chiffres)')
];

// Validation pour les paramètres MongoDB ObjectId
const validateObjectId = (paramName = 'id') => [
  param(paramName)
    .isMongoId()
    .withMessage(`${paramName} invalide`)
];

// Validation pour la pagination
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Le numéro de page doit être un entier positif'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('La limite doit être entre 1 et 100'),

  query('sort')
    .optional()
    .isIn(['name', 'price', 'createdAt', 'updatedAt', '-name', '-price', '-createdAt', '-updatedAt'])
    .withMessage('Critère de tri invalide')
];

// Validation pour la recherche
const validateSearch = [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Le terme de recherche doit contenir entre 1 et 100 caractères')
];

module.exports = {
  validateRegister,
  validateLogin,
  validateRefreshToken,
  validateProduct,
  validateCategory,
  validateOrder,
  validateObjectId,
  validatePagination,
  validateSearch
};
