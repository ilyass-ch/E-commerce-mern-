const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('../src/models/User')
const Category = require('../src/models/Category')
const Product = require('../src/models/Product')
const Order = require('../src/models/Order')
require('dotenv').config()

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce')
    console.log('✅ MongoDB connecté')
  } catch (error) {
    console.error('❌ Erreur de connexion MongoDB:', error)
    process.exit(1)
  }
}

const clearDatabase = async () => {
  try {
    await User.deleteMany({})
    await Category.deleteMany({})
    await Product.deleteMany({})
    await Order.deleteMany({})
    console.log('🗑️ Base de données nettoyée')
  } catch (error) {
    console.error('❌ Erreur lors du nettoyage:', error)
  }
}

const createUsers = async () => {
  try {
    const users = [
      {
        firstName: 'Admin',
        lastName: 'System',
        email: 'admin@example.com',
        password: await bcrypt.hash('admin123', 12),
        role: 'admin',
        phone: '+33123456789',
        dateOfBirth: new Date('1985-06-15'),
        preferences: {
          newsletter: true,
          notifications: true
        },
        status: 'active'
      },
      {
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean.dupont@example.com',
        password: await bcrypt.hash('user123', 12),
        role: 'user',
        phone: '+33123456790',
        dateOfBirth: new Date('1990-03-22'),
        preferences: {
          newsletter: true,
          notifications: true
        },
        status: 'active'
      },
      {
        firstName: 'Marie',
        lastName: 'Martin',
        email: 'marie.martin@example.com',
        password: await bcrypt.hash('user123', 12),
        role: 'user',
        phone: '+33123456791',
        dateOfBirth: new Date('1988-11-08'),
        preferences: {
          newsletter: false,
          notifications: true
        },
        status: 'active'
      },
      {
        firstName: 'Pierre',
        lastName: 'Durand',
        email: 'pierre.durand@example.com',
        password: await bcrypt.hash('user123', 12),
        role: 'user',
        phone: '+33123456792',
        dateOfBirth: new Date('1992-07-14'),
        preferences: {
          newsletter: true,
          notifications: false
        },
        status: 'active'
      },
      {
        firstName: 'Sophie',
        lastName: 'Leroy',
        email: 'sophie.leroy@example.com',
        password: await bcrypt.hash('user123', 12),
        role: 'user',
        phone: '+33123456793',
        dateOfBirth: new Date('1995-01-30'),
        preferences: {
          newsletter: true,
          notifications: true
        },
        status: 'suspended'
      }
    ]

    const createdUsers = await User.insertMany(users)
    console.log(`✅ ${createdUsers.length} utilisateurs créés`)
    return createdUsers
  } catch (error) {
    console.error('❌ Erreur lors de la création des utilisateurs:', error)
    return []
  }
}

const createCategories = async () => {
  try {
    const categories = [
      {
        name: 'Électronique',
        slug: 'electronique',
        description: 'Smartphones, ordinateurs, accessoires électroniques',
        image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7DiWxlY3Ryb25pcXVlPC90ZXh0Pjwvc3ZnPg==',
        isActive: true,
        sortOrder: 1
      },
      {
        name: 'Vêtements',
        slug: 'vetements',
        description: 'Mode homme, femme et enfant',
        image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Ww6p0ZW1lbnRzPC90ZXh0Pjwvc3ZnPg==',
        isActive: true,
        sortOrder: 2
      },
      {
        name: 'Maison & Jardin',
        slug: 'maison-jardin',
        description: 'Décoration, mobilier, jardinage',
        image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5NYWlzb24gJiBKYXJkaW48L3RleHQ+PC9zdmc+',
        isActive: true,
        sortOrder: 3
      },
      {
        name: 'Sports & Loisirs',
        slug: 'sports-loisirs',
        description: 'Équipements sportifs, jeux, loisirs créatifs',
        image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5TcG9ydHMgJiBMb2lzaXJzPC90ZXh0Pjwvc3ZnPg==',
        isActive: true,
        sortOrder: 4
      },
      {
        name: 'Livres & Médias',
        slug: 'livres-medias',
        description: 'Livres, films, musique, jeux vidéo',
        image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5MaXZyZXMgJiBNw6lkaWFzPC90ZXh0Pjwvc3ZnPg==',
        isActive: true,
        sortOrder: 5
      }
    ]

    const createdCategories = await Category.insertMany(categories)
    console.log(`✅ ${createdCategories.length} catégories créées`)
    return createdCategories
  } catch (error) {
    console.error('❌ Erreur lors de la création des catégories:', error)
    return []
  }
}

const createProducts = async (categories) => {
  try {
    const products = [
      // Électronique
      {
        name: 'iPhone 15 Pro',
        slug: 'iphone-15-pro',
        description: 'Le dernier iPhone avec puce A17 Pro, appareil photo professionnel et design en titane.',
        price: 1229,
        category: categories.find(c => c.slug === 'electronique')._id,
        sku: 'IPHONE15PRO-128',
        images: [{
          data: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5pUGhvbmUgMTUgUHJvPC90ZXh0Pjwvc3ZnPg==',
          originalName: 'iphone-15-pro.jpg',
          size: 150000,
          mimeType: 'image/svg+xml',
          alt: 'iPhone 15 Pro',
          isPrimary: true
        }],
        stock: {
          quantity: 50,
          lowStockThreshold: 10,
          trackQuantity: true,
          allowBackorder: false
        },
        tags: ['smartphone', 'apple', 'premium'],
        isFeatured: true,
        isDigital: false,
        discountPercentage: 0,
        seo: {
          metaTitle: 'iPhone 15 Pro - Smartphone Premium Apple',
          metaDescription: 'Découvrez le nouveau iPhone 15 Pro avec puce A17 Pro et design en titane.',
          keywords: ['iphone', 'apple', 'smartphone', 'premium']
        }
      },
      {
        name: 'MacBook Air M2',
        slug: 'macbook-air-m2',
        description: 'Ordinateur portable ultra-fin avec puce M2, écran Liquid Retina et autonomie exceptionnelle.',
        price: 1499,
        category: categories.find(c => c.slug === 'electronique')._id,
        sku: 'MBA-M2-256',
        images: [{
          data: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5NYWNCb29rIEFpciBNMjwvdGV4dD48L3N2Zz4=',
          originalName: 'macbook-air-m2.jpg',
          size: 180000,
          mimeType: 'image/svg+xml',
          alt: 'MacBook Air M2',
          isPrimary: true
        }],
        stock: {
          quantity: 25,
          lowStockThreshold: 5,
          trackQuantity: true,
          allowBackorder: true
        },
        tags: ['ordinateur', 'apple', 'portable'],
        isFeatured: true,
        isDigital: false,
        discountPercentage: 5,
        seo: {
          metaTitle: 'MacBook Air M2 - Ordinateur Portable Apple',
          metaDescription: 'MacBook Air avec puce M2, design ultra-fin et performances exceptionnelles.',
          keywords: ['macbook', 'apple', 'ordinateur', 'portable']
        }
      },
      // Vêtements
      {
        name: 'T-shirt Premium Coton Bio',
        slug: 't-shirt-premium-coton-bio',
        description: 'T-shirt en coton biologique, coupe moderne et confortable pour un style décontracté.',
        price: 29.99,
        category: categories.find(c => c.slug === 'vetements')._id,
        sku: 'TSHIRT-BIO-M',
        images: [{
          data: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ULXNoaXJ0IFByZW1pdW08L3RleHQ+PC9zdmc+',
          originalName: 't-shirt-bio.jpg',
          size: 120000,
          mimeType: 'image/svg+xml',
          alt: 'T-shirt Premium Coton Bio',
          isPrimary: true
        }],
        stock: {
          quantity: 100,
          lowStockThreshold: 20,
          trackQuantity: true,
          allowBackorder: false
        },
        tags: ['t-shirt', 'coton bio', 'mode'],
        isFeatured: false,
        isDigital: false,
        discountPercentage: 10,
        seo: {
          metaTitle: 'T-shirt Premium en Coton Bio - Mode Éthique',
          metaDescription: 'T-shirt confortable en coton biologique, parfait pour un style décontracté.',
          keywords: ['t-shirt', 'coton bio', 'mode', 'éthique']
        }
      },
      // Maison & Jardin
      {
        name: 'Canapé Scandinave 3 Places',
        slug: 'canape-scandinave-3-places',
        description: 'Canapé au design scandinave, revêtement en tissu gris chiné, pieds en bois naturel.',
        price: 899,
        category: categories.find(c => c.slug === 'maison-jardin')._id,
        sku: 'CANAPE-SCAND-3P',
        images: [{
          data: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5DYW5hcMOpIFNjYW5kaW5hdmU8L3RleHQ+PC9zdmc+',
          originalName: 'canape-scandinave.jpg',
          size: 200000,
          mimeType: 'image/svg+xml',
          alt: 'Canapé Scandinave 3 Places',
          isPrimary: true
        }],
        stock: {
          quantity: 15,
          lowStockThreshold: 3,
          trackQuantity: true,
          allowBackorder: true
        },
        tags: ['canapé', 'scandinave', 'mobilier'],
        isFeatured: true,
        isDigital: false,
        discountPercentage: 15,
        seo: {
          metaTitle: 'Canapé Scandinave 3 Places - Mobilier Design',
          metaDescription: 'Canapé confortable au design scandinave, parfait pour votre salon.',
          keywords: ['canapé', 'scandinave', 'mobilier', 'salon']
        }
      },
      // Sports & Loisirs
      {
        name: 'Vélo Électrique Urbain',
        slug: 'velo-electrique-urbain',
        description: 'Vélo électrique pour la ville, autonomie 80km, moteur silencieux et design moderne.',
        price: 1299,
        category: categories.find(c => c.slug === 'sports-loisirs')._id,
        sku: 'VELO-ELEC-URB',
        images: [{
          data: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Ww6lsbyDDiWxlY3RyaXF1ZTwvdGV4dD48L3N2Zz4=',
          originalName: 'velo-electrique.jpg',
          size: 170000,
          mimeType: 'image/svg+xml',
          alt: 'Vélo Électrique Urbain',
          isPrimary: true
        }],
        stock: {
          quantity: 8,
          lowStockThreshold: 2,
          trackQuantity: true,
          allowBackorder: false
        },
        tags: ['vélo', 'électrique', 'urbain'],
        isFeatured: true,
        isDigital: false,
        discountPercentage: 0,
        seo: {
          metaTitle: 'Vélo Électrique Urbain - Transport Écologique',
          metaDescription: 'Vélo électrique moderne pour vos déplacements urbains, autonomie 80km.',
          keywords: ['vélo', 'électrique', 'urbain', 'écologique']
        }
      }
    ]

    const createdProducts = await Product.insertMany(products)
    console.log(`✅ ${createdProducts.length} produits créés`)
    return createdProducts
  } catch (error) {
    console.error('❌ Erreur lors de la création des produits:', error)
    return []
  }
}

const createOrders = async (users, products) => {
  try {
    const iphonePro = products.find(p => p.slug === 'iphone-15-pro')
    const tshirt = products.find(p => p.slug === 't-shirt-premium-coton-bio')
    const canape = products.find(p => p.slug === 'canape-scandinave-3-places')
    const macbook = products.find(p => p.slug === 'macbook-air-m2')
    const velo = products.find(p => p.slug === 'velo-electrique-urbain')

    const orders = [
      {
        user: users.find(u => u.email === 'jean.dupont@example.com')._id,
        orderNumber: 'ORD-2024-001',
        items: [
          {
            product: iphonePro._id,
            name: iphonePro.name,
            quantity: 1,
            price: iphonePro.price,
            total: iphonePro.price
          }
        ],
        status: 'delivered',
        paymentStatus: 'paid',
        paymentMethod: 'credit_card',
        shippingAddress: {
          firstName: 'Jean',
          lastName: 'Dupont',
          street: '123 Rue de la Paix',
          city: 'Paris',
          postalCode: '75001',
          country: 'France',
          phone: '+33123456790'
        },
        billingAddress: {
          firstName: 'Jean',
          lastName: 'Dupont',
          street: '123 Rue de la Paix',
          city: 'Paris',
          postalCode: '75001',
          country: 'France',
          phone: '+33123456790'
        },
        pricing: {
          subtotal: iphonePro.price,
          shipping: 9.99,
          tax: 245.80,
          total: iphonePro.price + 9.99 + 245.80
        },
        shipping: {
          method: 'standard',
          trackingNumber: 'TRK123456789'
        },
        timeline: [
          {
            status: 'pending',
            date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
            note: 'Commande créée'
          },
          {
            status: 'confirmed',
            date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
            note: 'Commande confirmée'
          },
          {
            status: 'delivered',
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            note: 'Commande livrée'
          }
        ],
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      },
      {
        user: users.find(u => u.email === 'marie.martin@example.com')._id,
        orderNumber: 'ORD-2024-002',
        items: [
          {
            product: tshirt._id,
            name: tshirt.name,
            quantity: 2,
            price: tshirt.price,
            total: tshirt.price * 2
          },
          {
            product: canape._id,
            name: canape.name,
            quantity: 1,
            price: canape.price,
            total: canape.price
          }
        ],
        status: 'shipped',
        paymentStatus: 'paid',
        paymentMethod: 'paypal',
        shippingAddress: {
          firstName: 'Marie',
          lastName: 'Martin',
          street: '456 Avenue des Champs',
          city: 'Lyon',
          postalCode: '69001',
          country: 'France',
          phone: '+33123456791'
        },
        billingAddress: {
          firstName: 'Marie',
          lastName: 'Martin',
          street: '456 Avenue des Champs',
          city: 'Lyon',
          postalCode: '69001',
          country: 'France',
          phone: '+33123456791'
        },
        pricing: {
          subtotal: (tshirt.price * 2) + canape.price,
          shipping: 19.99,
          tax: 191.80,
          total: (tshirt.price * 2) + canape.price + 19.99 + 191.80
        },
        shipping: {
          method: 'express',
          trackingNumber: 'TRK987654321'
        },
        timeline: [
          {
            status: 'pending',
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            note: 'Commande créée'
          },
          {
            status: 'shipped',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            note: 'Commande expédiée'
          }
        ],
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        user: users.find(u => u.email === 'pierre.durand@example.com')._id,
        orderNumber: 'ORD-2024-003',
        items: [
          {
            product: macbook._id,
            name: macbook.name,
            quantity: 1,
            price: macbook.price,
            total: macbook.price
          }
        ],
        status: 'processing',
        paymentStatus: 'paid',
        paymentMethod: 'credit_card',
        shippingAddress: {
          firstName: 'Pierre',
          lastName: 'Durand',
          street: '789 Boulevard Saint-Germain',
          city: 'Marseille',
          postalCode: '13001',
          country: 'France',
          phone: '+33123456792'
        },
        billingAddress: {
          firstName: 'Pierre',
          lastName: 'Durand',
          street: '789 Boulevard Saint-Germain',
          city: 'Marseille',
          postalCode: '13001',
          country: 'France',
          phone: '+33123456792'
        },
        pricing: {
          subtotal: macbook.price,
          shipping: 0, // Livraison gratuite
          tax: 299.80,
          total: macbook.price + 299.80
        },
        shipping: {
          method: 'standard'
        },
        timeline: [
          {
            status: 'pending',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            note: 'Commande créée'
          },
          {
            status: 'processing',
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            note: 'Commande en préparation'
          }
        ],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        user: users.find(u => u.email === 'sophie.leroy@example.com')._id,
        orderNumber: 'ORD-2024-004',
        items: [
          {
            product: velo._id,
            name: velo.name,
            quantity: 1,
            price: velo.price,
            total: velo.price
          }
        ],
        status: 'pending',
        paymentStatus: 'pending',
        paymentMethod: 'credit_card',
        shippingAddress: {
          firstName: 'Sophie',
          lastName: 'Leroy',
          street: '321 Rue de Rivoli',
          city: 'Toulouse',
          postalCode: '31000',
          country: 'France',
          phone: '+33123456793'
        },
        billingAddress: {
          firstName: 'Sophie',
          lastName: 'Leroy',
          street: '321 Rue de Rivoli',
          city: 'Toulouse',
          postalCode: '31000',
          country: 'France',
          phone: '+33123456793'
        },
        pricing: {
          subtotal: velo.price,
          shipping: 29.99,
          tax: 259.80,
          total: velo.price + 29.99 + 259.80
        },
        shipping: {
          method: 'standard'
        },
        timeline: [
          {
            status: 'pending',
            date: new Date(Date.now() - 6 * 60 * 60 * 1000),
            note: 'Commande créée'
          }
        ],
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
      }
    ]

    const createdOrders = await Order.insertMany(orders)
    console.log(`✅ ${createdOrders.length} commandes créées`)
    return createdOrders
  } catch (error) {
    console.error('❌ Erreur lors de la création des commandes:', error)
    return []
  }
}

const seedDatabase = async () => {
  try {
    console.log('🚀 Début du remplissage de la base de données...')

    await connectDB()
    await clearDatabase()

    const users = await createUsers()
    const categories = await createCategories()
    const products = await createProducts(categories)
    const orders = await createOrders(users, products)

    console.log('\n🎉 Base de données remplie avec succès !')
    console.log(`📊 Résumé:`)
    console.log(`   - ${users.length} utilisateurs`)
    console.log(`   - ${categories.length} catégories`)
    console.log(`   - ${products.length} produits`)
    console.log(`   - ${orders.length} commandes`)

    console.log('\n👤 Comptes de test:')
    console.log('   Admin: admin@example.com / admin123')
    console.log('   User: jean.dupont@example.com / user123')
    console.log('   User: marie.martin@example.com / user123')

    process.exit(0)
  } catch (error) {
    console.error('❌ Erreur lors du remplissage:', error)
    process.exit(1)
  }
}

// Exécuter le script
if (require.main === module) {
  seedDatabase()
}

module.exports = { seedDatabase }
