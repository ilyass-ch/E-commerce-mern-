// Script d'initialisation MongoDB
// Ce script sera exécuté lors de la première création du conteneur MongoDB

// Créer la base de données et les collections
db = db.getSiblingDB('ecommerce');

// Créer un utilisateur pour l'application
db.createUser({
  user: 'ecommerce_user',
  pwd: 'ecommerce_password',
  roles: [
    {
      role: 'readWrite',
      db: 'ecommerce'
    }
  ]
});

// Créer les collections avec des index
db.createCollection('users');
db.createCollection('products');
db.createCollection('categories');
db.createCollection('orders');

// Créer des index pour optimiser les performances
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ isActive: 1 });

db.products.createIndex({ name: 1 });
db.products.createIndex({ category: 1 });
db.products.createIndex({ status: 1 });
db.products.createIndex({ price: 1 });

db.categories.createIndex({ name: 1 }, { unique: true });

db.orders.createIndex({ userId: 1 });
db.orders.createIndex({ status: 1 });
db.orders.createIndex({ createdAt: 1 });

// Insérer des données de test
db.categories.insertMany([
  {
    name: 'Smartphones',
    description: 'Téléphones intelligents et accessoires',
    createdAt: new Date()
  },
  {
    name: 'Ordinateurs',
    description: 'Ordinateurs portables et de bureau',
    createdAt: new Date()
  },
  {
    name: 'Accessoires',
    description: 'Accessoires électroniques',
    createdAt: new Date()
  }
]);

// Insérer un utilisateur admin par défaut
db.users.insertOne({
  firstName: 'Admin',
  lastName: 'System',
  email: 'admin@example.com',
  password: '$2b$10$8K1p/a0drtIzU2Km2o4Loe.Nh8xGdXkVkXhoF2Nqy4FQy8Qv8Qv8Q', // password: admin123
  role: 'admin',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
});

print('Base de données initialisée avec succès !');
print('Utilisateur admin créé : admin@example.com / admin123');
print('Collections créées : users, products, categories, orders');
print('Index créés pour optimiser les performances');
