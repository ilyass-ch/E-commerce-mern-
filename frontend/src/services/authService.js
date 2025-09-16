import { apiRequest } from './api'

export const authService = {
  // Inscription
  register: async (userData) => {
    const response = await apiRequest.post('/auth/register', userData)
    return response.data
  },

  // Connexion
  login: async (credentials) => {
    const response = await apiRequest.post('/auth/login', credentials)
    return response.data
  },

  // Rafraîchir le token
  refreshToken: async (refreshToken) => {
    const response = await apiRequest.post('/auth/refresh', { refreshToken })
    return response.data
  },

  // Déconnexion
  logout: async (refreshToken) => {
    const response = await apiRequest.post('/auth/logout', { refreshToken })
    return response.data
  },

  // Déconnexion de tous les appareils
  logoutAll: async () => {
    const response = await apiRequest.post('/auth/logout-all')
    return response.data
  },

  // Obtenir le profil utilisateur
  getProfile: async () => {
    const response = await apiRequest.get('/auth/me')
    return response.data
  },

  // Mettre à jour le profil
  updateProfile: async (userId, userData) => {
    const response = await apiRequest.put(`/users/${userId}`, userData)
    return response.data
  },

  // Changer le mot de passe
  changePassword: async (passwordData) => {
    const response = await apiRequest.post('/auth/change-password', passwordData)
    return response.data
  },

  // Demander une réinitialisation de mot de passe
  forgotPassword: async (email) => {
    const response = await apiRequest.post('/auth/forgot-password', { email })
    return response.data
  },

  // Réinitialiser le mot de passe
  resetPassword: async (token, password) => {
    const response = await apiRequest.post('/auth/reset-password', { token, password })
    return response.data
  },

  // Vérifier l'email
  verifyEmail: async (token) => {
    const response = await apiRequest.post('/auth/verify-email', { token })
    return response.data
  },

  // Renvoyer l'email de vérification
  resendVerificationEmail: async () => {
    const response = await apiRequest.post('/auth/resend-verification')
    return response.data
  },
}

export default authService
