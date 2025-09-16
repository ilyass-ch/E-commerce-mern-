# 🛒 E-Commerce MERN Stack

Application e-commerce complète développée avec la stack MERN (MongoDB, Express.js, React, Node.js) avec authentification JWT, gestion de panier, dashboard admin professionnel et analytics avancés.

## 🚀 Fonctionnalités

### 🔐 Authentification & Sécurité
- Authentification JWT avec access token (15min) et refresh token (7j)
- Endpoints sécurisés : login, register, refresh, logout
- Protection des routes API avec middleware d'authentification
- Gestion des rôles (admin/user)
- Validation côté serveur avec Joi
- Sécurité renforcée (helmet, rate limiting, CORS)

### 🛍️ E-Commerce
- Catalogue produits avec recherche et filtres
- Gestion du panier (CRUD, persistance)
- Système de commandes complet
- Gestion des catégories
- Upload d'images (Cloudinary + local)
- Stock management automatique

### 📊 Dashboard Admin Professionnel
- Analytics en temps réel avec Recharts
- Graphiques : ventes, conversion, catégories
- Gestion des produits, utilisateurs, commandes
- Interface moderne et responsive
- Métriques de performance

### 🎨 Frontend Moderne
- React 18 avec Vite
- Tailwind CSS pour le design
- React Router pour la navigation
- React Query pour la gestion d'état serveur
- Zustand pour l'état client
- React Hook Form pour les formulaires
- Composants réutilisables

## 🏗️ Architecture du Projet

```
mern-ecommerce/
├── backend/                    # API Node.js + Express
│   ├── src/
│   │   ├── config/            # Configuration (DB, JWT, Cloudinary)
│   │   ├── controllers/       # Contrôleurs API
│   │   ├── middleware/        # Middlewares (auth, validation, etc.)
│   │   ├── models/           # Modèles Mongoose
│   │   ├── routes/           # Routes API
│   │   ├── services/         # Services métier
│   │   └── utils/            # Utilitaires
│   ├── scripts/              # Scripts (seed, migration)
│   ├── uploads/              # Fichiers uploadés
│   ├── logs/                 # Logs de l'application
│   ├── tests/                # Tests Jest
│   └── server.js             # Point d'entrée serveur
├── frontend/                  # Application React
│   ├── src/
│   │   ├── components/       # Composants React
│   │   │   ├── common/       # Composants communs
│   │   │   ├── admin/        # Composants admin
│   │   │   └── charts/       # Composants graphiques
│   │   ├── context/          # Contexts React
│   │   ├── hooks/            # Hooks personnalisés
│   │   ├── pages/            # Pages de l'application
│   │   ├── services/         # Services API
│   │   └── utils/            # Utilitaires frontend
│   └── public/               # Assets statiques
└── README.md                 # Documentation
```

## 🛠️ Installation

### Prérequis
- Node.js 18+
- MongoDB 6+
- npm ou yarn

### 1. Cloner le projet
```bash
git clone <repository-url>
cd mern-ecommerce
```

### 2. Installation Backend
```bash
cd backend
npm install
```

### 3. Configuration Backend
Créer le fichier `.env` dans le dossier `backend/` :
```env
# Base de données
MONGODB_URI=mongodb://localhost:27017/ecommerce

# JWT
JWT_ACCESS_SECRET=your-super-secret-access-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Serveur
PORT=5000
NODE_ENV=development

# Cloudinary (optionnel)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email (optionnel)
EMAIL_FROM=noreply@ecommerce.fr
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### 4. Installation Frontend
```bash
cd frontend
npm install
```

### 5. Initialisation des données
```bash
cd backend
npm run seed
```

## 🚀 Démarrage

### Mode Développement

**Backend :**
```bash
cd backend
npm run dev
```
Serveur disponible sur : http://localhost:5000

**Frontend :**
```bash
cd frontend
npm run dev
```
Application disponible sur : http://localhost:5173

### Mode Production

**Build Frontend :**
```bash
cd frontend
npm run build
```

**Démarrage Production :**
```bash
cd backend
npm start
```

## 📡 API Endpoints

### Authentification
```
POST   /api/auth/register     # Inscription
POST   /api/auth/login        # Connexion
POST   /api/auth/refresh      # Refresh token
POST   /api/auth/logout       # Déconnexion
GET    /api/auth/me           # Profil utilisateur
```

### Produits
```
GET    /api/products          # Liste des produits
GET    /api/products/:id      # Détail produit
POST   /api/products          # Créer produit (admin)
PUT    /api/products/:id      # Modifier produit (admin)
DELETE /api/products/:id      # Supprimer produit (admin)
```

### Panier
```
GET    /api/cart              # Voir panier
POST   /api/cart/add          # Ajouter au panier
PUT    /api/cart/update       # Modifier quantité
DELETE /api/cart/remove       # Retirer du panier
DELETE /api/cart/clear        # Vider panier
```

### Commandes
```
GET    /api/orders            # Mes commandes
POST   /api/orders            # Créer commande
GET    /api/orders/:id        # Détail commande
PUT    /api/orders/:id/status # Modifier statut (admin)
```

### Analytics (Admin)
```
GET    /api/analytics/dashboard    # Métriques dashboard
GET    /api/analytics/sales        # Données ventes
GET    /api/analytics/categories   # Ventes par catégorie
GET    /api/analytics/conversion   # Taux de conversion
GET    /api/analytics/top-products # Top produits
```

## 🧪 Tests

### Backend (Jest)
```bash
cd backend
npm test                    # Tous les tests
npm run test:watch         # Mode watch
npm run test:coverage      # Avec couverture
```

### Frontend (Vitest + React Testing Library)
```bash
cd frontend
npm test                    # Tous les tests
npm run test:ui            # Interface graphique
```

## 📊 Exemples d'API

### Login Request/Response
```javascript
// POST /api/auth/login
{
  "email": "admin@ecommerce.fr",
  "password": "Admin123!"
}

// Response
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "firstName": "Admin",
      "lastName": "User",
      "email": "admin@ecommerce.fr",
      "role": "admin"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Analytics Dashboard
```javascript
// GET /api/analytics/dashboard
{
  "success": true,
  "data": {
    "overview": {
      "totalOrders": 150,
      "totalRevenue": 45230.50,
      "totalUsers": 1250,
      "totalProducts": 89,
      "orderGrowth": 12.5,
      "revenueGrowth": 8.3
    }
  }
}
```

## 🔧 Scripts Disponibles

### Backend
```bash
npm start              # Production
npm run dev            # Développement avec nodemon
npm test               # Tests Jest
npm run seed           # Initialiser données de test
npm run lint           # ESLint
```

### Frontend
```bash
npm run dev            # Serveur de développement
npm run build          # Build production
npm run preview        # Prévisualiser build
npm test               # Tests Vitest
npm run lint           # ESLint
```

## 🔐 Comptes de Test

Après avoir exécuté `npm run seed` :

**Admin :**
- Email: `admin@ecommerce.fr`
- Mot de passe: `Admin123!`

**Utilisateurs :**
- Email: `jean.dupont@email.fr` / Mot de passe: `User123!`
- Email: `marie.martin@email.fr` / Mot de passe: `User123!`

## 🛡️ Sécurité

- Tokens JWT avec expiration courte
- Refresh tokens sécurisés (httpOnly cookies)
- Validation stricte des données
- Rate limiting sur les endpoints sensibles
- Sanitisation des entrées utilisateur
- Headers de sécurité (helmet)
- CORS configuré

## 📈 Performance

- Pagination sur toutes les listes
- Indexation MongoDB optimisée
- Cache Redis (optionnel)
- Compression gzip
- Images optimisées avec Cloudinary
- Lazy loading des composants React

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 License

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 📞 Support

Pour toute question ou problème :
- Créer une issue sur GitHub
- Email: support@ecommerce.fr

---

**Développé avec ❤️ en utilisant la stack MERN**
