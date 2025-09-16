# 🔑 Snippets Clés - E-Commerce MERN

Ce document présente les snippets de code les plus importants de l'application.

## 🔐 Middleware JWT d'Authentification

<augment_code_snippet path="backend/src/middleware/auth.js" mode="EXCERPT">
````javascript
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const RefreshToken = require('../models/RefreshToken')
const { generateTokens } = require('../config/jwt')

// Middleware d'authentification principal
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Token d\'accès requis'
      })
    }

    const token = authHeader.substring(7)
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET)
      const user = await User.findById(decoded.userId).select('-password')
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Utilisateur non trouvé'
        })
      }

      req.user = user
      next()
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token d\'accès expiré',
          code: 'TOKEN_EXPIRED'
        })
      }
      
      return res.status(401).json({
        success: false,
        message: 'Token d\'accès invalide'
      })
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Erreur d\'authentification'
    })
  }
}

// Middleware pour vérifier les droits admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé. Droits administrateur requis'
    })
  }
  next()
}

module.exports = { authenticate, requireAdmin }
````
</augment_code_snippet>

## 🔄 Endpoint Refresh Token

<augment_code_snippet path="backend/src/controllers/authController.js" mode="EXCERPT">
````javascript
// Refresh token endpoint
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token requis'
      })
    }

    // Vérifier le refresh token
    let decoded
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token invalide ou expiré'
      })
    }

    // Vérifier si le token existe en base
    const storedToken = await RefreshToken.findOne({
      token: refreshToken,
      user: decoded.userId,
      isActive: true
    })

    if (!storedToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token non trouvé ou révoqué'
      })
    }

    // Vérifier si l'utilisateur existe toujours
    const user = await User.findById(decoded.userId)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non trouvé'
      })
    }

    // Générer de nouveaux tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id)

    // Révoquer l'ancien refresh token
    storedToken.isActive = false
    await storedToken.save()

    // Sauvegarder le nouveau refresh token
    await RefreshToken.create({
      token: newRefreshToken,
      user: user._id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 jours
    })

    res.json({
      success: true,
      message: 'Token rafraîchi avec succès',
      data: {
        accessToken,
        refreshToken: newRefreshToken
      }
    })
  } catch (error) {
    logger.error('Erreur refresh token:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du rafraîchissement du token'
    })
  }
}
````
</augment_code_snippet>

## 🚪 Endpoint Logout Sécurisé

<augment_code_snippet path="backend/src/controllers/authController.js" mode="EXCERPT">
````javascript
// Logout endpoint
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body
    const userId = req.user._id

    if (refreshToken) {
      // Révoquer le refresh token spécifique
      await RefreshToken.findOneAndUpdate(
        { token: refreshToken, user: userId },
        { isActive: false }
      )
    } else {
      // Révoquer tous les refresh tokens de l'utilisateur
      await RefreshToken.updateMany(
        { user: userId, isActive: true },
        { isActive: false }
      )
    }

    // Mettre à jour la dernière déconnexion
    await User.findByIdAndUpdate(userId, {
      lastLogout: new Date()
    })

    logger.info(`Utilisateur déconnecté: ${req.user.email}`)

    res.json({
      success: true,
      message: 'Déconnexion réussie'
    })
  } catch (error) {
    logger.error('Erreur logout:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la déconnexion'
    })
  }
}
````
</augment_code_snippet>

## 📊 Requêtes Analytics pour Charts

<augment_code_snippet path="backend/src/controllers/analyticsController.js" mode="EXCERPT">
````javascript
// Données de ventes pour les graphiques
const getSalesData = async (req, res) => {
  try {
    const { period = 'day', limit = 30 } = req.query
    
    let groupBy, dateFormat
    switch (period) {
      case 'hour':
        groupBy = { 
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' },
          hour: { $hour: '$createdAt' }
        }
        dateFormat = '%Y-%m-%d %H:00'
        break
      case 'week':
        groupBy = { 
          year: { $year: '$createdAt' },
          week: { $week: '$createdAt' }
        }
        dateFormat = '%Y-W%U'
        break
      case 'month':
        groupBy = { 
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        }
        dateFormat = '%Y-%m'
        break
      default: // day
        groupBy = { 
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        }
        dateFormat = '%Y-%m-%d'
    }

    const salesData = await Order.aggregate([
      {
        $match: {
          status: { $in: ['processing', 'shipped', 'delivered'] },
          createdAt: {
            $gte: new Date(Date.now() - limit * 24 * 60 * 60 * 1000)
          }
        }
      },
      {
        $group: {
          _id: groupBy,
          sales: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
          customers: { $addToSet: '$user' }
        }
      },
      {
        $addFields: {
          customers: { $size: '$customers' },
          date: {
            $dateFromParts: {
              year: '$_id.year',
              month: '$_id.month',
              day: '$_id.day',
              hour: '$_id.hour'
            }
          }
        }
      },
      {
        $sort: { date: 1 }
      },
      {
        $limit: parseInt(limit)
      }
    ])

    res.json({
      success: true,
      data: {
        salesData,
        period,
        summary: {
          totalSales: salesData.reduce((sum, item) => sum + item.sales, 0),
          totalOrders: salesData.reduce((sum, item) => sum + item.orders, 0),
          averageDailySales: salesData.length > 0 
            ? salesData.reduce((sum, item) => sum + item.sales, 0) / salesData.length 
            : 0
        }
      }
    })
  } catch (error) {
    logger.error('Erreur getSalesData:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des données de ventes'
    })
  }
}

// Données de conversion pour les graphiques
const getConversionData = async (req, res) => {
  try {
    const { days = 30 } = req.query

    const conversionData = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
          }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          totalOrders: { $sum: 1 },
          completedOrders: {
            $sum: {
              $cond: [
                { $in: ['$status', ['delivered', 'completed']] },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $addFields: {
          date: {
            $dateFromParts: {
              year: '$_id.year',
              month: '$_id.month',
              day: '$_id.day'
            }
          },
          conversionRate: {
            $multiply: [
              { $divide: ['$completedOrders', '$totalOrders'] },
              100
            ]
          }
        }
      },
      {
        $sort: { date: 1 }
      }
    ])

    res.json({
      success: true,
      data: {
        dailyData: conversionData,
        averageConversion: conversionData.length > 0
          ? conversionData.reduce((sum, item) => sum + item.conversionRate, 0) / conversionData.length
          : 0
      }
    })
  } catch (error) {
    logger.error('Erreur getConversionData:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des données de conversion'
    })
  }
}
````
</augment_code_snippet>

## 📈 Composant React Dashboard avec Charts

<augment_code_snippet path="frontend/src/components/admin/Dashboard.jsx" mode="EXCERPT">
````javascript
import React, { useState, useEffect } from 'react'
import { apiRequest } from '../../services/api'
import SalesChart from '../charts/SalesChart'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [salesData, setSalesData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [period, setPeriod] = useState('day')

  useEffect(() => {
    fetchDashboardData()
  }, [period])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      
      // Requêtes parallèles pour optimiser les performances
      const [statsResponse, salesResponse] = await Promise.all([
        apiRequest.get('/analytics/dashboard'),
        apiRequest.get(`/analytics/sales?period=${period}&limit=30`)
      ])

      setStats(statsResponse.data.data.overview)
      setSalesData(salesResponse.data.data.salesData)
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error)
      toast.error('Erreur lors du chargement du dashboard')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <Loading fullScreen text="Chargement du dashboard..." />
  }

  return (
    <div className="space-y-6">
      {/* Header avec sélecteur de période */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Vue d'ensemble de votre e-commerce</p>
        </div>
        
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="input w-auto"
        >
          <option value="day">Par jour</option>
          <option value="week">Par semaine</option>
          <option value="month">Par mois</option>
        </select>
      </div>

      {/* Métriques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            name: 'Commandes totales',
            value: stats?.totalOrders || 0,
            change: stats?.orderGrowth || 0,
            icon: ShoppingCart,
            color: 'blue',
          },
          {
            name: 'Chiffre d\'affaires',
            value: `${(stats?.totalRevenue || 0).toLocaleString('fr-FR')} €`,
            change: stats?.revenueGrowth || 0,
            icon: DollarSign,
            color: 'green',
          }
        ].map((stat) => (
          <div key={stat.name} className="card">
            <div className="card-content">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  {stat.change !== 0 && (
                    <div className="flex items-center mt-1">
                      {stat.change > 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                      )}
                      <span className={`text-sm font-medium ${
                        stat.change > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {Math.abs(stat.change)}%
                      </span>
                    </div>
                  )}
                </div>
                <div className={`p-3 rounded-full bg-${stat.color}-100`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Graphique des ventes */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Évolution des ventes</h3>
          <p className="card-description">
            Chiffre d'affaires et nombre de commandes sur les derniers {period === 'day' ? 'jours' : period === 'week' ? 'semaines' : 'mois'}
          </p>
        </div>
        <div className="card-content">
          <SalesChart data={salesData} />
        </div>
      </div>
    </div>
  )
}

export default Dashboard
````
</augment_code_snippet>

## 🔄 Intercepteur Axios pour Refresh Token

<augment_code_snippet path="frontend/src/services/api.js" mode="EXCERPT">
````javascript
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Instance Axios principale
export const apiRequest = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Variable pour éviter les requêtes multiples de refresh
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  
  failedQueue = []
}

// Intercepteur de requête pour ajouter le token
apiRequest.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Intercepteur de réponse pour gérer le refresh token
apiRequest.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Si un refresh est déjà en cours, mettre en queue
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return apiRequest(originalRequest)
        }).catch(err => {
          return Promise.reject(err)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem('refreshToken')

      if (!refreshToken) {
        // Pas de refresh token, rediriger vers login
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
        return Promise.reject(error)
      }

      try {
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken
        })

        const { accessToken, refreshToken: newRefreshToken } = response.data.data

        // Sauvegarder les nouveaux tokens
        localStorage.setItem('accessToken', accessToken)
        localStorage.setItem('refreshToken', newRefreshToken)

        // Traiter la queue des requêtes en attente
        processQueue(null, accessToken)

        // Réessayer la requête originale
        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return apiRequest(originalRequest)

      } catch (refreshError) {
        // Échec du refresh, déconnecter l'utilisateur
        processQueue(refreshError, null)
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    // Gestion des autres erreurs
    if (error.response?.data?.message) {
      toast.error(error.response.data.message)
    } else {
      toast.error('Une erreur est survenue')
    }

    return Promise.reject(error)
  }
)
````
</augment_code_snippet>

Ces snippets montrent les parties les plus critiques de l'application :

1. **Middleware JWT** - Authentification sécurisée avec gestion des erreurs
2. **Refresh Token** - Renouvellement automatique des tokens expirés  
3. **Logout sécurisé** - Révocation des tokens côté serveur
4. **Analytics** - Requêtes MongoDB complexes pour les graphiques
5. **Dashboard React** - Composant avec charts et métriques en temps réel
6. **Intercepteur Axios** - Gestion automatique du refresh token côté client

Ces éléments constituent le cœur de l'architecture de sécurité et des fonctionnalités avancées de l'application e-commerce.
