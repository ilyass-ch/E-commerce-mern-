import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Eye,
  Settings
} from 'lucide-react'
import api from '../../services/api'
import Loading from '../common/Loading'
import SalesChart from '../charts/SalesChart'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [salesData, setSalesData] = useState([])
  const [recentActivities, setRecentActivities] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      const [statsResponse, salesResponse, activitiesResponse] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/analytics/sales?period=day&limit=7'),
        api.get('/analytics/recent-activities?limit=10')
      ])

      setStats(statsResponse.data.data.overview)
      setSalesData(salesResponse.data.data.salesData)
      setRecentActivities(activitiesResponse.data.data.activities || [])
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error)
      // Données de fallback pour le développement
      setStats({
        totalOrders: 156,
        totalRevenue: 12450,
        totalUsers: 89,
        totalProducts: 45,
        orderGrowth: 12.5,
        revenueGrowth: 8.3
      })
      setSalesData([
        { date: '2024-01-01', sales: 1200 },
        { date: '2024-01-02', sales: 1800 },
        { date: '2024-01-03', sales: 1500 },
        { date: '2024-01-04', sales: 2200 },
        { date: '2024-01-05', sales: 1900 },
        { date: '2024-01-06', sales: 2500 },
        { date: '2024-01-07', sales: 2100 }
      ])
      setRecentActivities([
        {
          id: 1,
          type: 'order',
          message: 'Nouvelle commande #ORD-2024-001',
          user: 'Jean Dupont',
          timestamp: new Date(Date.now() - 5 * 60 * 1000),
          status: 'success'
        },
        {
          id: 2,
          type: 'user',
          message: 'Nouvel utilisateur inscrit',
          user: 'Marie Martin',
          timestamp: new Date(Date.now() - 15 * 60 * 1000),
          status: 'info'
        },
        {
          id: 3,
          type: 'product',
          message: 'Produit ajouté: iPhone 15 Pro',
          user: 'Admin',
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          status: 'success'
        },
        {
          id: 4,
          type: 'order',
          message: 'Commande #ORD-2024-002 expédiée',
          user: 'Pierre Durand',
          timestamp: new Date(Date.now() - 45 * 60 * 1000),
          status: 'warning'
        },
        {
          id: 5,
          type: 'user',
          message: 'Utilisateur suspendu',
          user: 'Sophie Leroy',
          timestamp: new Date(Date.now() - 60 * 60 * 1000),
          status: 'error'
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const getActivityColor = (status) => {
    switch (status) {
      case 'success': return 'bg-green-500'
      case 'warning': return 'bg-yellow-500'
      case 'error': return 'bg-red-500'
      case 'info': return 'bg-blue-500'
      default: return 'bg-gray-500'
    }
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const diff = now - new Date(timestamp)
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "À l'instant"
    if (minutes < 60) return `Il y a ${minutes} min`
    if (hours < 24) return `Il y a ${hours}h`
    return `Il y a ${days}j`
  }

  if (isLoading) {
    return <Loading fullScreen text="Chargement du dashboard..." />
  }

  const statCards = [
    {
      name: 'Commandes totales',
      value: stats?.totalOrders || 0,
      change: stats?.orderGrowth || 0,
      icon: ShoppingCart,
      color: 'blue',
    },
    {
      name: "Chiffre d'affaires",
      value: `${(stats?.totalRevenue || 0).toLocaleString('fr-FR')} €`,
      change: stats?.revenueGrowth || 0,
      icon: DollarSign,
      color: 'green',
    },
    {
      name: 'Utilisateurs',
      value: stats?.totalUsers || 0,
      change: 0,
      icon: Users,
      color: 'purple',
    },
    {
      name: 'Produits',
      value: stats?.totalProducts || 0,
      change: 0,
      icon: Package,
      color: 'orange',
    },
  ]

  const colorClasses = {
    blue: {
      bg: 'from-blue-500 to-blue-600',
      overlay: 'from-blue-500/5 to-blue-600/10',
    },
    green: {
      bg: 'from-green-500 to-green-600',
      overlay: 'from-green-500/5 to-green-600/10',
    },
    purple: {
      bg: 'from-purple-500 to-purple-600',
      overlay: 'from-purple-500/5 to-purple-600/10',
    },
    orange: {
      bg: 'from-orange-500 to-orange-600',
      overlay: 'from-orange-500/5 to-orange-600/10',
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200">
      <div className="space-y-8 p-6">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50 p-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Dashboard Admin
              </h1>
              <p className="text-gray-600 mt-2 text-lg">Vue d'ensemble complète de votre boutique e-commerce</p>
              <div className="flex items-center space-x-4 mt-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                  En ligne
                </span>
                <span className="text-sm text-gray-500">
                  Dernière mise à jour: {new Date().toLocaleTimeString('fr-FR')}
                </span>
              </div>
            </div>
            <div className="flex space-x-4">
              <Link
                to="/admin/products/new"
                className="group px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center space-x-2"
              >
                <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>Nouveau produit</span>
              </Link>
              <Link
                to="/admin/orders"
                className="px-6 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-white hover:shadow-lg transition-all duration-300 flex items-center space-x-2"
              >
                <Eye className="w-5 h-5" />
                <span>Voir commandes</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <div
              key={stat.name}
              className="group bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50 p-6 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 relative overflow-hidden"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Background gradient overlay */}
              <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses[stat.color].overlay} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${colorClasses[stat.color].bg} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className="w-8 h-8 text-white" />
                  </div>
                  {stat.change !== 0 && (
                    <div className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      stat.change > 0
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {stat.change > 0 ? (
                        <TrendingUp className="w-4 h-4 mr-1" />
                      ) : (
                        <TrendingDown className="w-4 h-4 mr-1" />
                      )}
                      {Math.abs(stat.change)}%
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 group-hover:scale-105 transition-transform duration-300">
                    {stat.value}
                  </p>
                  {stat.change !== 0 && (
                    <p className="text-sm text-gray-500">
                      {stat.change > 0 ? 'Augmentation' : 'Diminution'} par rapport au mois dernier
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Sales Chart */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50 p-8">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Ventes des 7 derniers jours</h3>
                  <p className="text-gray-600">Évolution du chiffre d'affaires quotidien</p>
                </div>
                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4">
              <SalesChart data={salesData} />
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50 p-8">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Activité récente</h3>
                  <p className="text-gray-600">Dernières actions sur la plateforme</p>
                </div>
                <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6">
              <div className="space-y-4 max-h-80 overflow-y-auto">
                {recentActivities.length > 0 ? (
                  recentActivities.map((activity, index) => (
                    <div
                      key={activity.id}
                      className="flex items-start space-x-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className={`w-3 h-3 rounded-full mt-2 ${getActivityColor(activity.status)} shadow-lg`}></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 mb-1">{activity.message}</p>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-500">
                            {activity.user} • {formatTimeAgo(activity.timestamp)}
                          </p>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            activity.status === 'success' ? 'bg-green-100 text-green-700' :
                            activity.status === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                            activity.status === 'error' ? 'bg-red-100 text-red-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {activity.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500">Aucune activité récente</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50 p-8">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Actions rapides</h3>
            <p className="text-gray-600">Raccourcis vers les tâches courantes</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to="/admin/products"
              className="group p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border border-blue-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl mb-4 group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Ajouter un produit</h4>
              <p className="text-sm text-gray-600">Créer un nouveau produit dans votre catalogue</p>
            </Link>

            <Link
              to="/admin/orders"
              className="group p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl border border-orange-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl mb-4 group-hover:scale-110 transition-transform">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Voir les commandes</h4>
              <p className="text-sm text-gray-600">Gérer et suivre toutes les commandes</p>
            </Link>

            <Link
              to="/admin/users"
              className="group p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border border-green-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl mb-4 group-hover:scale-110 transition-transform">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Gérer les utilisateurs</h4>
              <p className="text-sm text-gray-600">Administration des comptes utilisateurs</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
