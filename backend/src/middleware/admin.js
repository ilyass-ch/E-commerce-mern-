const logger = require('../utils/logger');

// Middleware pour vérifier les droits administrateur
const requireAdmin = (req, res, next) => {
  try {
    // Vérifier si l'utilisateur est authentifié
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentification requise.'
      });
    }

    // Vérifier si l'utilisateur a le rôle admin
    if (req.user.role !== 'admin') {
      logger.warn(`Tentative d'accès admin refusée pour l'utilisateur ${req.user.email}`);
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Droits administrateur requis.'
      });
    }

    logger.info(`Accès admin accordé à ${req.user.email}`);
    next();

  } catch (error) {
    logger.error('Erreur dans le middleware admin:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la vérification des droits.'
    });
  }
};

// Middleware pour vérifier les droits administrateur ou propriétaire de la ressource
const requireAdminOrOwner = (resourceUserIdField = 'userId') => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentification requise.'
        });
      }

      // Si admin, autoriser l'accès
      if (req.user.role === 'admin') {
        return next();
      }

      // Sinon, vérifier si l'utilisateur est propriétaire de la ressource
      const resourceUserId = req.params.userId || req.body[resourceUserIdField] || req.query.userId;
      
      if (req.user._id.toString() === resourceUserId) {
        return next();
      }

      logger.warn(`Accès refusé pour ${req.user.email} - ni admin ni propriétaire`);
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Vous ne pouvez accéder qu\'à vos propres ressources.'
      });

    } catch (error) {
      logger.error('Erreur dans le middleware admin/owner:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la vérification des droits.'
      });
    }
  };
};

// Middleware pour vérifier les rôles multiples
const requireRoles = (...roles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentification requise.'
        });
      }

      if (!roles.includes(req.user.role)) {
        logger.warn(`Accès refusé pour ${req.user.email} - rôle ${req.user.role} non autorisé`);
        return res.status(403).json({
          success: false,
          message: `Accès refusé. Rôles autorisés: ${roles.join(', ')}`
        });
      }

      next();

    } catch (error) {
      logger.error('Erreur dans le middleware de rôles:', error);
      res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la vérification des rôles.'
      });
    }
  };
};

module.exports = {
  requireAdmin,
  requireAdminOrOwner,
  requireRoles
};
