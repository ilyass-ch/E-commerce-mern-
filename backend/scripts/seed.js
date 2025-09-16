const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('../src/models/User')
const Category = require('../src/models/Category')
const Product = require('../src/models/Product')
const Order = require('../src/models/Order')
require('dotenv').config()

// Données de test
const categories = [
  {
    name: 'Électronique',
    description: 'Appareils électroniques et gadgets',
    slug: 'electronique'
  },
  {
    name: 'Vêtements',
    description: 'Mode et accessoires',
    slug: 'vetements'
  },
  {
    name: 'Maison & Jardin',
    description: 'Articles pour la maison et le jardin',
    slug: 'maison-jardin'
  },
  {
    name: 'Sports & Loisirs',
    description: 'Équipements sportifs et loisirs',
    slug: 'sports-loisirs'
  },
  {
    name: 'Livres',
    description: 'Livres et publications',
    slug: 'livres'
  }
]

const users = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@ecommerce.fr',
    password: 'Admin123!',
    role: 'admin',
    isEmailVerified: true
  },
  {
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean.dupont@email.fr',
    password: 'User123!',
    role: 'user',
    isEmailVerified: true
  },
  {
    firstName: 'Marie',
    lastName: 'Martin',
    email: 'marie.martin@email.fr',
    password: 'User123!',
    role: 'user',
    isEmailVerified: true
  },
  {
    firstName: 'Pierre',
    lastName: 'Bernard',
    email: 'pierre.bernard@email.fr',
    password: 'User123!',
    role: 'user',
    isEmailVerified: true
  }
]

const products = [
  {
    name: 'iPhone 15 Pro',
    description: 'Le dernier iPhone avec puce A17 Pro et appareil photo professionnel',
    price: 1229,
    stock: 50,
    images: ['https://via.placeholder.com/400x400?text=iPhone+15+Pro'],
    specifications: {
      brand: 'Apple',
      model: 'iPhone 15 Pro',
      storage: '128GB',
      color: 'Titane naturel'
    },
    tags: ['smartphone', 'apple', 'premium'],
    featured: true
  },
  {
    name: 'MacBook Air M2',
    description: 'Ordinateur portable ultra-fin avec puce M2',
    price: 1499,
    stock: 30,
    images: ['https://via.placeholder.com/400x400?text=MacBook+Air+M2'],
    specifications: {
      brand: 'Apple',
      processor: 'M2',
      ram: '8GB',
      storage: '256GB SSD'
    },
    tags: ['laptop', 'apple', 'portable'],
    featured: true
  },
  {
    name: 'T-shirt Premium',
    description: 'T-shirt en coton bio de haute qualité',
    price: 29.99,
    stock: 100,
    images: ['https://via.placeholder.com/400x400?text=T-shirt+Premium'],
    specifications: {
      material: '100% coton bio',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Blanc', 'Noir', 'Bleu']
    },
    tags: ['vêtement', 'coton', 'bio']
  },
  {
    name: 'Casque Audio Bluetooth',
    description: 'Casque sans fil avec réduction de bruit active',
    price: 199.99,
    stock: 75,
    images: ['https://via.placeholder.com/400x400?text=Casque+Bluetooth'],
    specifications: {
      connectivity: 'Bluetooth 5.0',
      battery: '30h autonomie',
      features: 'Réduction de bruit'
    },
    tags: ['audio', 'bluetooth', 'casque']
  },
  {
    name: 'Chaise de Bureau Ergonomique',
    description: 'Chaise de bureau avec support lombaire ajustable',
    price: 299.99,
    stock: 25,
    images: ['https://via.placeholder.com/400x400?text=Chaise+Bureau'],
    specifications: {
      material: 'Mesh respirant',
      adjustable: 'Hauteur, accoudoirs, dossier',
      weight_capacity: '120kg'
    },
    tags: ['bureau', 'ergonomique', 'chaise']
  },
  {
    name: 'Livre: JavaScript Moderne',
    description: 'Guide complet pour apprendre JavaScript ES6+',
    price: 39.99,
    stock: 200,
    images: ['https://via.placeholder.com/400x400?text=JavaScript+Book'],
    specifications: {
      author: 'John Developer',
      pages: '450',
      language: 'Français',
      format: 'Broché'
    },
    tags: ['livre', 'programmation', 'javascript']
  }
]

async function seedDatabase() {
  try {
    // Connexion à la base de données
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connexion à MongoDB réussie')

    // Nettoyer la base de données
    await User.deleteMany({})
    await Category.deleteMany({})
    await Product.deleteMany({})
    await Order.deleteMany({})
    console.log('🧹 Base de données nettoyée')

    // Créer les catégories
    const createdCategories = await Category.insertMany(categories)
    console.log(`✅ ${createdCategories.length} catégories créées`)

    // Créer les utilisateurs
    const hashedUsers = await Promise.all(
      users.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 12)
      }))
    )
    const createdUsers = await User.insertMany(hashedUsers)
    console.log(`✅ ${createdUsers.length} utilisateurs créés`)

    // Créer les produits avec catégories
    const productsWithCategories = products.map((product, index) => ({
      ...product,
      category: createdCategories[index % createdCategories.length]._id
    }))
    const createdProducts = await Product.insertMany(productsWithCategories)
    console.log(`✅ ${createdProducts.length} produits créés`)

    // Créer quelques commandes de test
    const sampleOrders = [
      {
        user: createdUsers[1]._id,
        items: [
          {
            product: createdProducts[0]._id,
            quantity: 1,
            price: createdProducts[0].price
          }
        ],
        shippingAddress: {
          street: '123 Rue de la Paix',
          city: 'Paris',
          postalCode: '75001',
          country: 'France'
        },
        status: 'delivered',
        paymentStatus: 'paid'
      },
      {
        user: createdUsers[2]._id,
        items: [
          {
            product: createdProducts[2]._id,
            quantity: 2,
            price: createdProducts[2].price
          },
          {
            product: createdProducts[3]._id,
            quantity: 1,
            price: createdProducts[3].price
          }
        ],
        shippingAddress: {
          street: '456 Avenue des Champs',
          city: 'Lyon',
          postalCode: '69001',
          country: 'France'
        },
        status: 'processing',
        paymentStatus: 'paid'
      }
    ]

    const createdOrders = await Order.insertMany(sampleOrders)
    console.log(`✅ ${createdOrders.length} commandes créées`)

    console.log('\n🎉 Seed terminé avec succès!')
    console.log('\n📋 Comptes de test créés:')
    console.log('👤 Admin: admin@ecommerce.fr / Admin123!')
    console.log('👤 User: jean.dupont@email.fr / User123!')
    console.log('👤 User: marie.martin@email.fr / User123!')
    console.log('👤 User: pierre.bernard@email.fr / User123!')

  } catch (error) {
    console.error('❌ Erreur lors du seed:', error)
  } finally {
    await mongoose.disconnect()
    console.log('🔌 Déconnexion de MongoDB')
    process.exit(0)
  }
}

// Exécuter le seed
seedDatabase()
