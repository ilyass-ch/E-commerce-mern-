const express = require('express');
const router = express.Router();
const User = require('../models/User');

const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
  changeUserRole
} = require('../controllers/userController');

const { protect } = require('../middleware/auth');
const { requireAdmin, requireAdminOrOwner } = require('../middleware/admin');
const {
  validateObjectId,
  validatePagination,
  validateSearch
} = require('../utils/validators');

// Toutes les routes nécessitent une authentification
router.use(protect);

// @route   GET /api/users
// @desc    Obtenir tous les utilisateurs
// @access  Private/Admin
router.get('/', requireAdmin, validatePagination, validateSearch, getUsers);

// @route   GET /api/users/:id
// @desc    Obtenir un utilisateur par ID
// @access  Private/Admin ou propriétaire
router.get('/:id', validateObjectId('id'), requireAdminOrOwner(), getUser);

// @route   PUT /api/users/:id
// @desc    Mettre à jour le profil utilisateur
// @access  Private/Admin ou propriétaire
router.put('/:id', validateObjectId('id'), requireAdminOrOwner(), updateUser);

// @route   DELETE /api/users/:id
// @desc    Supprimer un utilisateur
// @access  Private/Admin
router.delete('/:id', validateObjectId('id'), requireAdmin, deleteUser);

// @route   PATCH /api/users/:id/status
// @desc    Changer le statut d'un utilisateur
// @access  Private/Admin
router.patch('/:id/status', validateObjectId('id'), requireAdmin, toggleUserStatus);

// @route   PATCH /api/users/:id/role
// @desc    Changer le rôle d'un utilisateur
// @access  Private/Admin
router.patch('/:id/role', validateObjectId('id'), requireAdmin, changeUserRole);

// @route   GET /api/users/profile
// @desc    Obtenir le profil de l'utilisateur connecté
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Mettre à jour le profil de l'utilisateur connecté
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      dateOfBirth,
      preferences,
      avatar
    } = req.body;

    const updateData = {};

    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (phone !== undefined) updateData.phone = phone;
    if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth;
    if (preferences !== undefined) updateData.preferences = preferences;
    if (avatar !== undefined) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, select: '-password' }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès',
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour'
    });
  }
});

module.exports = router;
