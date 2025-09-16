require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');

// Fonction pour créer une image base64 simple
const createBase64Image = (text, color = '#4F46E5') => {
  const svg = `<svg width="400" height="400" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="400" fill="${color}"/><text x="200" y="200" font-family="Arial" font-size="24" fill="white" text-anchor="middle" dominant-baseline="middle">${text}</text></svg>`;
  const base64 = Buffer.from(svg).toString('base64');
  return `data:image/svg+xml;base64,${base64}`;
};

// Données de test
const users = [
  {
    firstName: 'Admin',
    lastName: 'System',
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
  }
];

const categories = [
  { name: 'Électronique', slug: 'electronique', description: 'Smartphones, ordinateurs, accessoires' },
  { name: 'Vêtements', slug: 'vetements', description: 'Mode homme et femme' },
  { name: 'Maison & Jardin', slug: 'maison-jardin', description: 'Mobilier et décoration' },
  { name: 'Livres', slug: 'livres', description: 'Livres et ebooks' }
];

async function seedDatabase() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connexion à MongoDB réussie');

    // Nettoyer la base de données
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    console.log('🧹 Base de données nettoyée');

    // Créer les utilisateurs
    const hashedUsers = await Promise.all(
      users.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 12)
      }))
    );
    await User.insertMany(hashedUsers);
    console.log('✅ Utilisateurs créés');

    // Créer les catégories
    const createdCategories = await Category.insertMany(categories);
    console.log('✅ Catégories créées');

    // Créer les produits avec le nouveau format d'images
    const products = [
      {
        name: 'iPhone 15 Pro',
        slug: 'iphone-15-pro',
        description: 'Le dernier iPhone avec puce A17 Pro',
        price: 1229,
        stock: { quantity: 50, reserved: 0 },
        category: createdCategories[0]._id, // Électronique
        images: [{
          data: createBase64Image('iPhone 15 Pro', '#1d4ed8'),
          originalName: 'iphone15pro.svg',
          size: 1024,
          mimeType: 'image/svg+xml',
          alt: 'iPhone 15 Pro',
          isPrimary: true
        }],
        tags: ['smartphone', 'apple', 'premium'],
        featured: true
      },
      {
        name: 'T-shirt Premium',
        slug: 'tshirt-premium',
        description: 'T-shirt en coton bio de haute qualité',
        price: 29.99,
        stock: { quantity: 100, reserved: 0 },
        category: createdCategories[1]._id, // Vêtements
        images: [{
          data: createBase64Image('T-shirt Premium', '#dc2626'),
          originalName: 'tshirt-premium.svg',
          size: 1024,
          mimeType: 'image/svg+xml',
          alt: 'T-shirt Premium',
          isPrimary: true
        }],
        tags: ['vêtement', 'coton', 'bio']
      },
      {
        name: 'Chaise de Bureau',
        slug: 'chaise-de-bureau',
        description: 'Chaise de bureau ergonomique',
        price: 299.99,
        stock: { quantity: 25, reserved: 0 },
        category: createdCategories[2]._id, // Maison & Jardin
        images: [{
          data: createBase64Image('Chaise Bureau', '#ea580c'),
          originalName: 'chaise-bureau.svg',
          size: 1024,
          mimeType: 'image/svg+xml',
          alt: 'Chaise de Bureau',
          isPrimary: true
        }],
        tags: ['mobilier', 'bureau', 'ergonomique']
      },
      {
        name: 'Livre JavaScript',
        slug: 'livre-javascript',
        description: 'Guide complet JavaScript ES6+',
        price: 39.99,
        stock: { quantity: 200, reserved: 0 },
        category: createdCategories[3]._id, // Livres
        images: [{
          data: createBase64Image('JavaScript Book', '#0891b2'),
          originalName: 'javascript-book.svg',
          size: 1024,
          mimeType: 'image/svg+xml',
          alt: 'Livre JavaScript',
          isPrimary: true
        }],
        tags: ['livre', 'programmation', 'javascript']
      }
    ];

    await Product.insertMany(products);
    console.log('✅ Produits créés');

    console.log('\n🎉 Seed terminé avec succès !');
    console.log('\n📋 Comptes de test :');
    console.log('👤 Admin : admin@ecommerce.fr / Admin123!');
    console.log('👤 User  : jean.dupont@email.fr / User123!');

  } catch (error) {
    console.error('❌ Erreur lors du seed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnexion de MongoDB');
    process.exit(0);
  }
}

seedDatabase();
