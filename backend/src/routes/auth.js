const express = require('express');
const router = express.Router();

const {
  register,
  login,
  refreshAccessToken,
  logout,
  logoutAll,
  getMe
} = require('../controllers/authController');

const { protect, verifyRefreshTokenMiddleware } = require('../middleware/auth');
const {
  validateRegister,
  validateLogin,
  validateRefreshToken
} = require('../utils/validators');

// @route   POST /api/auth/register
// @desc    Inscription d'un nouvel utilisateur
// @access  Public
router.post('/register', validateRegister, register);

// @route   POST /api/auth/login
// @desc    Connexion utilisateur
// @access  Public
router.post('/login', validateLogin, login);

// @route   POST /api/auth/refresh
// @desc    Rafraîchir le token d'accès
// @access  Public (avec refresh token valide)
router.post('/refresh', validateRefreshToken, verifyRefreshTokenMiddleware, refreshAccessToken);

// @route   POST /api/auth/logout
// @desc    Déconnexion utilisateur
// @access  Private
router.post('/logout', protect, logout);

// @route   POST /api/auth/logout-all
// @desc    Déconnexion de tous les appareils
// @access  Private
router.post('/logout-all', protect, logoutAll);

// @route   GET /api/auth/me
// @desc    Obtenir le profil utilisateur actuel
// @access  Private
router.get('/me', protect, getMe);

module.exports = router;
