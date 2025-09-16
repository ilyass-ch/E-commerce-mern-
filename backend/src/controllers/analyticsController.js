const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Category = require('../models/Category');
const logger = require('../utils/logger');

// @desc    Obtenir les statistiques générales du dashboard
// @route   GET /api/analytics/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const { period = '30' } = req.query; // Période en jours
    const startDate = new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000);

    // Statistiques générales
    const [
      totalOrders,
      totalRevenue,
      totalUsers,
      totalProducts,
      recentOrders,
      recentRevenue
    ] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $nin: ['cancelled', 'refunded'] } } },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } }
      ]),
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments({ createdAt: { $gte: startDate } }),
      Order.aggregate([
        { 
          $match: { 
            createdAt: { $gte: startDate },
            status: { $nin: ['cancelled', 'refunded'] }
          }
        },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } }
      ])
    ]);

    // Calcul des pourcentages de croissance (simulation)
    const previousPeriodStart = new Date(startDate.getTime() - parseInt(period) * 24 * 60 * 60 * 1000);
    const [previousOrders, previousRevenue] = await Promise.all([
      Order.countDocuments({ 
        createdAt: { $gte: previousPeriodStart, $lt: startDate }
      }),
      Order.aggregate([
        { 
          $match: { 
            createdAt: { $gte: previousPeriodStart, $lt: startDate },
            status: { $nin: ['cancelled', 'refunded'] }
          }
        },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } }
      ])
    ]);

    const orderGrowth = previousOrders > 0 
      ? ((recentOrders - previousOrders) / previousOrders * 100).toFixed(1)
      : 0;

    const revenueGrowth = previousRevenue.length > 0 && previousRevenue[0].total > 0
      ? (((recentRevenue[0]?.total || 0) - previousRevenue[0].total) / previousRevenue[0].total * 100).toFixed(1)
      : 0;

    res.json({
      success: true,
      data: {
        overview: {
          totalOrders,
          totalRevenue: totalRevenue[0]?.total || 0,
          totalUsers,
          totalProducts,
          recentOrders,
          recentRevenue: recentRevenue[0]?.total || 0,
          orderGrowth: parseFloat(orderGrowth),
          revenueGrowth: parseFloat(revenueGrowth)
        }
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des statistiques'
    });
  }
};

// @desc    Obtenir les ventes par période (jour/semaine/mois)
// @route   GET /api/analytics/sales
// @access  Private/Admin
const getSalesAnalytics = async (req, res) => {
  try {
    const { period = 'day', limit = 30 } = req.query;

    const salesData = await Order.getSalesByPeriod(period, parseInt(limit));

    // Formater les données pour les graphiques
    const formattedData = salesData.map(item => ({
      date: item._id,
      sales: Math.round(item.totalSales * 100) / 100,
      orders: item.orderCount
    }));

    res.json({
      success: true,
      data: {
        period,
        salesData: formattedData
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des ventes:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des ventes'
    });
  }
};

// @desc    Obtenir les produits les plus vendus
// @route   GET /api/analytics/top-products
// @access  Private/Admin
const getTopProducts = async (req, res) => {
  try {
    const { limit = 10, period = '30' } = req.query;
    const startDate = new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000);

    const topProducts = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $nin: ['cancelled', 'refunded'] }
        }
      },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.total' },
          productName: { $first: '$items.name' }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      {
        $project: {
          _id: 1,
          name: { $ifNull: [{ $arrayElemAt: ['$productDetails.name', 0] }, '$productName'] },
          totalSold: 1,
          totalRevenue: { $round: ['$totalRevenue', 2] },
          image: { $arrayElemAt: ['$productDetails.images.url', 0] }
        }
      }
    ]);

    res.json({
      success: true,
      data: { topProducts }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des top produits:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des top produits'
    });
  }
};

// @desc    Obtenir la répartition des ventes par catégorie
// @route   GET /api/analytics/categories
// @access  Private/Admin
const getCategoryAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const startDate = new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000);

    const categoryData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $nin: ['cancelled', 'refunded'] }
        }
      },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category._id',
          name: { $first: '$category.name' },
          totalSales: { $sum: '$items.total' },
          totalQuantity: { $sum: '$items.quantity' }
        }
      },
      { $sort: { totalSales: -1 } },
      {
        $project: {
          _id: 1,
          name: 1,
          totalSales: { $round: ['$totalSales', 2] },
          totalQuantity: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: { categoryData }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des données de catégories:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des données de catégories'
    });
  }
};

// @desc    Obtenir les statistiques de conversion
// @route   GET /api/analytics/conversion
// @access  Private/Admin
const getConversionStats = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const startDate = new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000);

    // Statistiques de conversion (simulation basée sur les données disponibles)
    const [
      totalOrders,
      totalUsers,
      completedOrders,
      cancelledOrders
    ] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: startDate } }),
      User.countDocuments({ createdAt: { $gte: startDate } }),
      Order.countDocuments({ 
        createdAt: { $gte: startDate },
        status: 'delivered'
      }),
      Order.countDocuments({ 
        createdAt: { $gte: startDate },
        status: 'cancelled'
      })
    ]);

    // Calculs de conversion
    const conversionRate = totalUsers > 0 ? (totalOrders / totalUsers * 100).toFixed(2) : 0;
    const completionRate = totalOrders > 0 ? (completedOrders / totalOrders * 100).toFixed(2) : 0;
    const cancellationRate = totalOrders > 0 ? (cancelledOrders / totalOrders * 100).toFixed(2) : 0;

    // Données par jour pour le graphique
    const dailyConversion = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          orders: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: '$_id',
          orders: 1,
          completed: 1,
          conversionRate: {
            $cond: [
              { $gt: ['$orders', 0] },
              { $multiply: [{ $divide: ['$completed', '$orders'] }, 100] },
              0
            ]
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          conversionRate: parseFloat(conversionRate),
          completionRate: parseFloat(completionRate),
          cancellationRate: parseFloat(cancellationRate),
          totalOrders,
          totalUsers
        },
        dailyData: dailyConversion
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des stats de conversion:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des stats de conversion'
    });
  }
};

// @desc    Obtenir les statistiques des utilisateurs
// @route   GET /api/analytics/users
// @access  Private/Admin
const getUserAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const startDate = new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      newUsers,
      activeUsers,
      userGrowth
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: startDate } }),
      User.countDocuments({ lastLogin: { $gte: startDate } }),
      User.aggregate([
        {
          $match: { createdAt: { $gte: startDate } }
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            newUsers: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          newUsers,
          activeUsers
        },
        growthData: userGrowth.map(item => ({
          date: item._id,
          newUsers: item.newUsers
        }))
      }
    });

  } catch (error) {
    logger.error('Erreur lors de la récupération des stats utilisateurs:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des stats utilisateurs'
    });
  }
};

// @desc    Obtenir les activités récentes
// @route   GET /api/analytics/recent-activities
// @access  Private/Admin
const getRecentActivities = async (req, res) => {
  try {
    const { limit = 10 } = req.query
    const activities = []

    // Récupérer les commandes récentes
    const recentOrders = await Order.find()
      .populate('user', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(5)

    recentOrders.forEach(order => {
      activities.push({
        id: `order-${order._id}`,
        type: 'order',
        message: `Nouvelle commande #${order.orderNumber}`,
        user: `${order.user?.firstName} ${order.user?.lastName}`,
        timestamp: order.createdAt,
        status: order.status === 'delivered' ? 'success' :
                order.status === 'cancelled' ? 'error' : 'info'
      })
    })

    // Récupérer les nouveaux utilisateurs
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(3)

    recentUsers.forEach(user => {
      activities.push({
        id: `user-${user._id}`,
        type: 'user',
        message: 'Nouvel utilisateur inscrit',
        user: `${user.firstName} ${user.lastName}`,
        timestamp: user.createdAt,
        status: 'info'
      })
    })

    // Récupérer les produits récents
    const recentProducts = await Product.find()
      .sort({ createdAt: -1 })
      .limit(2)

    recentProducts.forEach(product => {
      activities.push({
        id: `product-${product._id}`,
        type: 'product',
        message: `Produit ajouté: ${product.name}`,
        user: 'Admin',
        timestamp: product.createdAt,
        status: 'success'
      })
    })

    // Trier par date décroissante et limiter
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    const limitedActivities = activities.slice(0, parseInt(limit))

    res.json({
      success: true,
      data: { activities: limitedActivities }
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des activités:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des activités'
    })
  }
}

module.exports = {
  getDashboardStats,
  getSalesAnalytics,
  getTopProducts,
  getCategoryAnalytics,
  getConversionStats,
  getUserAnalytics,
  getRecentActivities
};
