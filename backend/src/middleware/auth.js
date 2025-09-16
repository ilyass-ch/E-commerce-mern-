const jwt = require('jsonwebtoken');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const { verifyAccessToken, verifyRefreshToken } = require('../config/jwt');
const logger = require('../utils/logger');

// Middleware pour protéger les routes avec access token
const protect = async (req, res, next) => {
  try {
    let token;

    // Vérifier si le token est dans l'en-tête Authorization
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Vérifier si le token existe
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Accès refusé. Token manquant.'
      });
    }

    try {
      // Vérifier le token
      const decoded = verifyAccessToken(token);
      
      // Récupérer l'utilisateur depuis la base de données
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Token invalide. Utilisateur non trouvé.'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Compte désactivé.'
        });
      }

      // Ajouter l'utilisateur à la requête
      req.user = user;
      next();

    } catch (error) {
      logger.error('Erreur de vérification du token:', error.message);
      
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expiré.',
          code: 'TOKEN_EXPIRED'
        });
      }

      return res.status(401).json({
        success: false,
        message: 'Token invalide.'
      });
    }

  } catch (error) {
    logger.error('Erreur dans le middleware d\'authentification:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de l\'authentification.'
    });
  }
};

// Middleware pour vérifier le refresh token
const verifyRefreshTokenMiddleware = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token manquant.'
      });
    }

    try {
      // Vérifier le refresh token JWT
      const decoded = verifyRefreshToken(refreshToken);
      
      // Vérifier si le token existe en base et est valide
      const tokenDoc = await RefreshToken.findOne({ 
        token: refreshToken,
        userId: decoded.id 
      });

      if (!tokenDoc || !tokenDoc.isValid()) {
        return res.status(401).json({
          success: false,
          message: 'Refresh token invalide ou expiré.'
        });
      }

      // Récupérer l'utilisateur
      const user = await User.findById(decoded.id);
      
      if (!user || !user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Utilisateur non trouvé ou désactivé.'
        });
      }

      req.user = user;
      req.refreshTokenDoc = tokenDoc;
      next();

    } catch (error) {
      logger.error('Erreur de vérification du refresh token:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Refresh token invalide.'
      });
    }

  } catch (error) {
    logger.error('Erreur dans le middleware de refresh token:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la vérification du refresh token.'
    });
  }
};

// Middleware optionnel pour récupérer l'utilisateur si connecté
const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      try {
        const decoded = verifyAccessToken(token);
        const user = await User.findById(decoded.id).select('-password');
        
        if (user && user.isActive) {
          req.user = user;
        }
      } catch (error) {
        // Ignorer les erreurs pour l'auth optionnelle
        logger.debug('Auth optionnelle échouée:', error.message);
      }
    }

    next();
  } catch (error) {
    logger.error('Erreur dans le middleware d\'auth optionnelle:', error);
    next(); // Continuer même en cas d'erreur
  }
};

module.exports = {
  protect,
  verifyRefreshTokenMiddleware,
  optionalAuth
};
