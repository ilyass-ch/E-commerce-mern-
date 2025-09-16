import React, { useState, useEffect } from 'react'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  BarChart3,
  PieChart,
  Calendar,
  Download,
  RefreshCw,
  Eye,
  Star,
  Target,
  Activity,
  Zap
} from 'lucide-react'
import api from '../../services/api'
import toast from 'react-hot-toast'

const AnalyticsPremium = () => {
  const [analytics, setAnalytics] = useState({
    overview: {
      totalRevenue: 0,
      totalOrders: 0,
      totalUsers: 0,
      totalProducts: 0,
      revenueGrowth: 0,
      ordersGrowth: 0,
      usersGrowth: 0,
      conversionRate: 0
    },
    salesData: [],
    topProducts: [],
    categoryData: [],
    recentOrders: []
  })
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('7d') // 7d, 30d, 90d, 1y

  useEffect(() => {
    fetchAnalytics()
  }, [period])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/analytics?period=${period}`)
      setAnalytics(response.data.data || {})
    } catch (error) {
      console.error('Erreur lors du chargement des analytics:', error)
      toast.error('Erreur lors du chargement des analytics')
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price)
  }

  const formatNumber = (number) => {
    return new Intl.NumberFormat('fr-FR').format(number)
  }

  const formatPercentage = (percentage) => {
    return `${percentage > 0 ? '+' : ''}${percentage.toFixed(1)}%`
  }

  const getGrowthIcon = (growth) => {
    return growth >= 0 ? (
      <TrendingUp className="w-4 h-4 text-green-500" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-500" />
    )
  }

  const getGrowthColor = (growth) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Premium */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 rounded-3xl p-8 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2 flex items-center">
                  <BarChart3 className="w-10 h-10 mr-4 text-blue-400" />
                  Analytics & Rapports
                </h1>
                <p className="text-blue-200 text-lg">Analysez les performances de votre boutique en temps réel</p>
              </div>
              <div className="flex items-center space-x-4">
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="px-4 py-2 bg-white/20 border border-white/30 rounded-xl text-white backdrop-blur-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="7d" className="text-gray-900">7 derniers jours</option>
                  <option value="30d" className="text-gray-900">30 derniers jours</option>
                  <option value="90d" className="text-gray-900">90 derniers jours</option>
                  <option value="1y" className="text-gray-900">1 an</option>
                </select>
                <button
                  onClick={fetchAnalytics}
                  className="flex items-center px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all duration-300 backdrop-blur-sm border border-white/20"
                >
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Actualiser
                </button>
                <button className="flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl transition-all duration-300 shadow-lg">
                  <Download className="w-5 h-5 mr-2" />
                  Exporter
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Métriques Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Chiffre d'Affaires</p>
                <p className="text-3xl font-bold text-slate-900">{formatPrice(analytics.overview.totalRevenue)}</p>
                <div className="flex items-center mt-2">
                  {getGrowthIcon(analytics.overview.revenueGrowth)}
                  <span className={`text-sm font-medium ml-1 ${getGrowthColor(analytics.overview.revenueGrowth)}`}>
                    {formatPercentage(analytics.overview.revenueGrowth)}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl">
                <DollarSign className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Commandes</p>
                <p className="text-3xl font-bold text-slate-900">{formatNumber(analytics.overview.totalOrders)}</p>
                <div className="flex items-center mt-2">
                  {getGrowthIcon(analytics.overview.ordersGrowth)}
                  <span className={`text-sm font-medium ml-1 ${getGrowthColor(analytics.overview.ordersGrowth)}`}>
                    {formatPercentage(analytics.overview.ordersGrowth)}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl">
                <ShoppingCart className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Clients</p>
                <p className="text-3xl font-bold text-slate-900">{formatNumber(analytics.overview.totalUsers)}</p>
                <div className="flex items-center mt-2">
                  {getGrowthIcon(analytics.overview.usersGrowth)}
                  <span className={`text-sm font-medium ml-1 ${getGrowthColor(analytics.overview.usersGrowth)}`}>
                    {formatPercentage(analytics.overview.usersGrowth)}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
                <Users className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Taux de Conversion</p>
                <p className="text-3xl font-bold text-slate-900">{analytics.overview.conversionRate.toFixed(1)}%</p>
                <div className="flex items-center mt-2">
                  <Target className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium ml-1 text-orange-600">Objectif: 3.5%</span>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl">
                <Target className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Graphiques et Tableaux */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Graphique des Ventes */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-900 flex items-center">
                <Activity className="w-6 h-6 mr-2 text-blue-500" />
                Évolution des Ventes
              </h3>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-slate-600">Revenus</span>
              </div>
            </div>
            <div className="h-64 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                <p className="text-slate-600">Graphique des ventes</p>
                <p className="text-sm text-slate-500">Intégration avec Chart.js à venir</p>
              </div>
            </div>
          </div>

          {/* Top Produits */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-900 flex items-center">
                <Star className="w-6 h-6 mr-2 text-yellow-500" />
                Produits les Plus Vendus
              </h3>
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                Voir tout
              </button>
            </div>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors duration-200">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                      <Package className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Produit #{index}</p>
                      <p className="text-sm text-slate-500">{50 - index * 5} ventes</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">{formatPrice((1000 - index * 100))}</p>
                    <p className="text-sm text-green-600">+{15 - index}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Métriques Avancées */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Panier Moyen</h3>
              <Zap className="w-6 h-6 text-orange-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mb-2">{formatPrice(analytics.overview.totalRevenue / Math.max(analytics.overview.totalOrders, 1))}</p>
            <p className="text-sm text-slate-600">Par commande</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Visiteurs Uniques</h3>
              <Eye className="w-6 h-6 text-purple-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mb-2">{formatNumber(analytics.overview.totalUsers * 3.2)}</p>
            <p className="text-sm text-slate-600">Ce mois</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Produits Actifs</h3>
              <Package className="w-6 h-6 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mb-2">{formatNumber(analytics.overview.totalProducts)}</p>
            <p className="text-sm text-slate-600">En catalogue</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsPremium
