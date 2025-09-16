const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const { generateTokenPair } = require('../config/jwt');
const logger = require('../utils/logger');
const { validationResult } = require('express-validator');

// Fonction utilitaire pour créer et sauvegarder un refresh token
const createRefreshToken = async (userId, deviceInfo = {}) => {
  const { refreshToken } = generateTokenPair({ id: userId });
  
  const refreshTokenDoc = new RefreshToken({
    token: refreshToken,
    userId,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
    deviceInfo
  });

  await refreshTokenDoc.save();
  return refreshToken;
};

// @desc    Inscription d'un nouvel utilisateur
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { firstName, lastName, email, password } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Un utilisateur avec cet email existe déjà'
      });
    }

    // Créer le nouvel utilisateur
    const user = new User({
      firstName,
      lastName,
      email,
      password
    });

    await user.save();

    // Générer les tokens
    const { accessToken } = generateTokenPair({ id: user._id, role: user.role });
    const deviceInfo = {
      userAgent: req.headers['user-agent'],
      ip: req.ip,
      device: req.headers['x-device-type'] || 'unknown'
    };
    const refreshToken = await createRefreshToken(user._id, deviceInfo);

    logger.info(`Nouvel utilisateur inscrit: ${email}`);

    res.status(201).json({
      success: true,
      message: 'Inscription réussie',
      data: {
        user: user.getPublicProfile(),
        accessToken,
        refreshToken
      }
    });

  } catch (error) {
    logger.error('Erreur lors de l\'inscription:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de l\'inscription'
    });
  }
};

// @desc    Connexion utilisateur
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Trouver l'utilisateur avec le mot de passe
    const user = await User.findByEmailWithPassword(email);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Vérifier si le compte est actif
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Compte désactivé. Contactez l\'administrateur.'
      });
    }

    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      });
    }

    // Mettre à jour la dernière connexion
    user.lastLogin = new Date();
    await user.save();

    // Générer les tokens
    const { accessToken } = generateTokenPair({ id: user._id, role: user.role });
    const deviceInfo = {
      userAgent: req.headers['user-agent'],
      ip: req.ip,
      device: req.headers['x-device-type'] || 'unknown'
    };
    const refreshToken = await createRefreshToken(user._id, deviceInfo);

    logger.info(`Connexion réussie pour: ${email}`);

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        user: user.getPublicProfile(),
        accessToken,
        refreshToken
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la connexion:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la connexion'
    });
  }
};

// @desc    Rafraîchir le token d'accès
// @route   POST /api/auth/refresh
// @access  Public (avec refresh token)
const refreshAccessToken = async (req, res) => {
  try {
    const user = req.user;
    const refreshTokenDoc = req.refreshTokenDoc;

    // Générer un nouveau access token
    const { accessToken } = generateTokenPair({ id: user._id, role: user.role });

    // Optionnel: générer un nouveau refresh token pour une sécurité renforcée
    const deviceInfo = {
      userAgent: req.headers['user-agent'],
      ip: req.ip,
      device: req.headers['x-device-type'] || 'unknown'
    };

    // Révoquer l'ancien refresh token
    refreshTokenDoc.isRevoked = true;
    await refreshTokenDoc.save();

    // Créer un nouveau refresh token
    const newRefreshToken = await createRefreshToken(user._id, deviceInfo);

    logger.info(`Token rafraîchi pour: ${user.email}`);

    res.json({
      success: true,
      message: 'Token rafraîchi avec succès',
      data: {
        accessToken,
        refreshToken: newRefreshToken
      }
    });

  } catch (error) {
    logger.error('Erreur lors du rafraîchissement du token:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors du rafraîchissement du token'
    });
  }
};

// @desc    Déconnexion utilisateur
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const userId = req.user._id;

    if (refreshToken) {
      // Révoquer le refresh token spécifique
      await RefreshToken.findOneAndUpdate(
        { token: refreshToken, userId },
        { isRevoked: true }
      );
    } else {
      // Révoquer tous les refresh tokens de l'utilisateur
      await RefreshToken.revokeAllUserTokens(userId);
    }

    logger.info(`Déconnexion pour: ${req.user.email}`);

    res.json({
      success: true,
      message: 'Déconnexion réussie'
    });

  } catch (error) {
    logger.error('Erreur lors de la déconnexion:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la déconnexion'
    });
  }
};

// @desc    Déconnexion de tous les appareils
// @route   POST /api/auth/logout-all
// @access  Private
const logoutAll = async (req, res) => {
  try {
    const userId = req.user._id;

    // Révoquer tous les refresh tokens de l'utilisateur
    await RefreshToken.revokeAllUserTokens(userId);

    logger.info(`Déconnexion de tous les appareils pour: ${req.user.email}`);

    res.json({
      success: true,
      message: 'Déconnexion de tous les appareils réussie'
    });

  } catch (error) {
    logger.error('Erreur lors de la déconnexion globale:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la déconnexion globale'
    });
  }
};

// @desc    Obtenir le profil utilisateur actuel
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: req.user.getPublicProfile()
      }
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération du profil'
    });
  }
};

module.exports = {
  register,
  login,
  refreshAccessToken,
  logout,
  logoutAll,
  getMe
};
