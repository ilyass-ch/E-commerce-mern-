# 🏗️ Structure du Projet E-Commerce MERN

## 📁 Arborescence Complète

```
mern-ecommerce/
├── 📄 README.md                           # Documentation principale
├── 📄 API_EXAMPLES.md                     # Exemples d'API
├── 📄 PROJECT_STRUCTURE.md                # Structure du projet
├── 📄 .gitignore                          # Fichiers ignorés par Git
│
├── 📂 backend/                            # API Node.js + Express
│   ├── 📄 package.json                    # Dépendances backend
│   ├── 📄 server.js                       # Point d'entrée serveur
│   ├── 📄 .env.example                    # Variables d'environnement exemple
│   ├── 📄 jest.config.js                  # Configuration Jest
│   │
│   ├── 📂 src/                            # Code source backend
│   │   ├── 📂 config/                     # Configuration
│   │   │   ├── 📄 database.js             # Connexion MongoDB
│   │   │   ├── 📄 jwt.js                  # Configuration JWT
│   │   │   └── 📄 cloudinary.js           # Configuration Cloudinary
│   │   │
│   │   ├── 📂 controllers/                # Contrôleurs API
│   │   │   ├── 📄 authController.js       # Authentification
│   │   │   ├── 📄 productController.js    # Gestion produits
│   │   │   ├── 📄 cartController.js       # Gestion panier
│   │   │   ├── 📄 orderController.js      # Gestion commandes
│   │   │   ├── 📄 userController.js       # Gestion utilisateurs
│   │   │   ├── 📄 categoryController.js   # Gestion catégories
│   │   │   └── 📄 analyticsController.js  # Analytics admin
│   │   │
│   │   ├── 📂 middleware/                 # Middlewares
│   │   │   ├── 📄 auth.js                 # Authentification JWT
│   │   │   ├── 📄 validation.js           # Validation Joi
│   │   │   ├── 📄 errorHandler.js         # Gestion erreurs
│   │   │   ├── 📄 rateLimiter.js          # Limitation de taux
│   │   │   ├── 📄 upload.js               # Upload fichiers
│   │   │   └── 📄 logger.js               # Logging Winston
│   │   │
│   │   ├── 📂 models/                     # Modèles Mongoose
│   │   │   ├── 📄 User.js                 # Modèle utilisateur
│   │   │   ├── 📄 Product.js              # Modèle produit
│   │   │   ├── 📄 Category.js             # Modèle catégorie
│   │   │   ├── 📄 Cart.js                 # Modèle panier
│   │   │   ├── 📄 Order.js                # Modèle commande
│   │   │   └── 📄 RefreshToken.js         # Modèle refresh token
│   │   │
│   │   ├── 📂 routes/                     # Routes API
│   │   │   ├── 📄 index.js                # Routes principales
│   │   │   ├── 📄 auth.js                 # Routes authentification
│   │   │   ├── 📄 products.js             # Routes produits
│   │   │   ├── 📄 cart.js                 # Routes panier
│   │   │   ├── 📄 orders.js               # Routes commandes
│   │   │   ├── 📄 users.js                # Routes utilisateurs
│   │   │   ├── 📄 categories.js           # Routes catégories
│   │   │   └── 📄 analytics.js            # Routes analytics
│   │   │
│   │   ├── 📂 services/                   # Services métier
│   │   │   ├── 📄 emailService.js         # Service email
│   │   │   ├── 📄 paymentService.js       # Service paiement
│   │   │   └── 📄 uploadService.js        # Service upload
│   │   │
│   │   ├── 📂 utils/                      # Utilitaires
│   │   │   ├── 📄 helpers.js              # Fonctions utilitaires
│   │   │   ├── 📄 constants.js            # Constantes
│   │   │   └── 📄 validators.js           # Validateurs personnalisés
│   │   │
│   │   └── 📂 validations/                # Schémas de validation
│   │       ├── 📄 authValidation.js       # Validation auth
│   │       ├── 📄 productValidation.js    # Validation produits
│   │       ├── 📄 cartValidation.js       # Validation panier
│   │       └── 📄 orderValidation.js      # Validation commandes
│   │
│   ├── 📂 scripts/                        # Scripts utilitaires
│   │   ├── 📄 seed.js                     # Script d'initialisation
│   │   └── 📄 migrate.js                  # Scripts de migration
│   │
│   ├── 📂 uploads/                        # Fichiers uploadés
│   │   └── 📂 products/                   # Images produits
│   │
│   ├── 📂 logs/                           # Logs de l'application
│   │   ├── 📄 error.log                   # Logs d'erreurs
│   │   └── 📄 combined.log                # Tous les logs
│   │
│   └── 📂 tests/                          # Tests backend
│       ├── 📄 auth.test.js                # Tests authentification
│       ├── 📄 products.test.js            # Tests produits
│       ├── 📄 cart.test.js                # Tests panier
│       └── 📄 orders.test.js              # Tests commandes
│
├── 📂 frontend/                           # Application React
│   ├── 📄 package.json                    # Dépendances frontend
│   ├── 📄 vite.config.js                  # Configuration Vite
│   ├── 📄 tailwind.config.js              # Configuration Tailwind
│   ├── 📄 postcss.config.js               # Configuration PostCSS
│   ├── 📄 index.html                      # Template HTML
│   │
│   ├── 📂 public/                         # Assets statiques
│   │   ├── 📄 favicon.ico                 # Favicon
│   │   └── 📂 images/                     # Images statiques
│   │
│   └── 📂 src/                            # Code source frontend
│       ├── 📄 main.jsx                    # Point d'entrée React
│       ├── 📄 App.jsx                     # Composant principal
│       ├── 📄 index.css                   # Styles globaux
│       │
│       ├── 📂 components/                 # Composants React
│       │   ├── 📂 common/                 # Composants communs
│       │   │   ├── 📄 Header.jsx          # En-tête navigation
│       │   │   ├── 📄 Footer.jsx          # Pied de page
│       │   │   ├── 📄 Loading.jsx         # Composant loading
│       │   │   ├── 📄 ProtectedRoute.jsx  # Route protégée
│       │   │   ├── 📄 Modal.jsx           # Composant modal
│       │   │   └── 📄 Pagination.jsx      # Pagination
│       │   │
│       │   ├── 📂 admin/                  # Composants admin
│       │   │   ├── 📄 AdminSidebar.jsx    # Sidebar admin
│       │   │   ├── 📄 Dashboard.jsx       # Dashboard principal
│       │   │   ├── 📄 ProductManagement.jsx # Gestion produits
│       │   │   ├── 📄 UserManagement.jsx  # Gestion utilisateurs
│       │   │   ├── 📄 OrderManagement.jsx # Gestion commandes
│       │   │   └── 📄 Analytics.jsx       # Page analytics
│       │   │
│       │   ├── 📂 charts/                 # Composants graphiques
│       │   │   ├── 📄 SalesChart.jsx      # Graphique ventes
│       │   │   ├── 📄 CategoryChart.jsx   # Graphique catégories
│       │   │   └── 📄 ConversionChart.jsx # Graphique conversion
│       │   │
│       │   ├── 📂 forms/                  # Composants formulaires
│       │   │   ├── 📄 LoginForm.jsx       # Formulaire connexion
│       │   │   ├── 📄 RegisterForm.jsx    # Formulaire inscription
│       │   │   ├── 📄 ProductForm.jsx     # Formulaire produit
│       │   │   └── 📄 CheckoutForm.jsx    # Formulaire commande
│       │   │
│       │   └── 📂 ui/                     # Composants UI
│       │       ├── 📄 Button.jsx          # Bouton personnalisé
│       │       ├── 📄 Input.jsx           # Input personnalisé
│       │       ├── 📄 Card.jsx            # Carte personnalisée
│       │       └── 📄 Badge.jsx           # Badge personnalisé
│       │
│       ├── 📂 pages/                      # Pages de l'application
│       │   ├── 📄 Home.jsx                # Page d'accueil
│       │   ├── 📄 Products.jsx            # Catalogue produits
│       │   ├── 📄 ProductDetail.jsx       # Détail produit
│       │   ├── 📄 Cart.jsx                # Page panier
│       │   ├── 📄 Checkout.jsx            # Page commande
│       │   ├── 📄 Orders.jsx              # Mes commandes
│       │   ├── 📄 Login.jsx               # Page connexion
│       │   ├── 📄 Register.jsx            # Page inscription
│       │   └── 📂 admin/                  # Pages admin
│       │       └── 📄 AdminDashboard.jsx  # Dashboard admin
│       │
│       ├── 📂 context/                    # Contexts React
│       │   ├── 📄 AuthContext.jsx         # Context authentification
│       │   ├── 📄 CartContext.jsx         # Context panier
│       │   └── 📄 ThemeContext.jsx        # Context thème
│       │
│       ├── 📂 hooks/                      # Hooks personnalisés
│       │   ├── 📄 useAuth.js              # Hook authentification
│       │   ├── 📄 useCart.js              # Hook panier
│       │   ├── 📄 useProducts.js          # Hook produits
│       │   └── 📄 useLocalStorage.js      # Hook localStorage
│       │
│       ├── 📂 services/                   # Services API
│       │   ├── 📄 api.js                  # Configuration Axios
│       │   ├── 📄 authService.js          # Service authentification
│       │   ├── 📄 productService.js       # Service produits
│       │   ├── 📄 cartService.js          # Service panier
│       │   └── 📄 orderService.js         # Service commandes
│       │
│       ├── 📂 utils/                      # Utilitaires frontend
│       │   ├── 📄 helpers.js              # Fonctions utilitaires
│       │   ├── 📄 constants.js            # Constantes
│       │   ├── 📄 formatters.js           # Formatage données
│       │   └── 📄 validators.js           # Validateurs client
│       │
│       └── 📂 tests/                      # Tests frontend
│           ├── 📄 setup.js                # Configuration tests
│           ├── 📄 Login.test.jsx          # Tests page login
│           ├── 📄 SalesChart.test.jsx     # Tests graphiques
│           └── 📄 AuthContext.test.jsx    # Tests context auth
│
└── 📂 docs/                              # Documentation
    ├── 📄 DEPLOYMENT.md                   # Guide déploiement
    ├── 📄 CONTRIBUTING.md                 # Guide contribution
    └── 📄 CHANGELOG.md                    # Journal des modifications
```

## 🔧 Fichiers de Configuration

### Backend
- **package.json** - Dépendances et scripts Node.js
- **.env** - Variables d'environnement (non versionné)
- **jest.config.js** - Configuration des tests Jest
- **server.js** - Point d'entrée du serveur Express

### Frontend
- **package.json** - Dépendances et scripts React
- **vite.config.js** - Configuration du bundler Vite
- **tailwind.config.js** - Configuration Tailwind CSS
- **postcss.config.js** - Configuration PostCSS
- **index.html** - Template HTML principal

### Racine
- **README.md** - Documentation principale
- **.gitignore** - Fichiers ignorés par Git
- **API_EXAMPLES.md** - Exemples d'utilisation API
- **PROJECT_STRUCTURE.md** - Ce fichier

## 📦 Dépendances Principales

### Backend
- **express** - Framework web Node.js
- **mongoose** - ODM MongoDB
- **jsonwebtoken** - Gestion JWT
- **bcryptjs** - Hachage mots de passe
- **joi** - Validation données
- **helmet** - Sécurité headers HTTP
- **cors** - Gestion CORS
- **multer** - Upload fichiers
- **cloudinary** - Stockage images cloud
- **winston** - Logging
- **jest** - Tests unitaires
- **supertest** - Tests API

### Frontend
- **react** - Bibliothèque UI
- **react-router-dom** - Routage
- **@tanstack/react-query** - Gestion état serveur
- **zustand** - Gestion état client
- **axios** - Client HTTP
- **react-hook-form** - Gestion formulaires
- **tailwindcss** - Framework CSS
- **recharts** - Graphiques
- **lucide-react** - Icônes
- **react-hot-toast** - Notifications
- **vitest** - Tests unitaires
- **@testing-library/react** - Tests composants

## 🚀 Points d'Entrée

### Backend
- **Serveur** : `backend/server.js`
- **Routes** : `backend/src/routes/index.js`
- **Base de données** : `backend/src/config/database.js`

### Frontend
- **Application** : `frontend/src/main.jsx`
- **Composant racine** : `frontend/src/App.jsx`
- **Styles** : `frontend/src/index.css`

## 🔐 Sécurité

### Backend
- Authentification JWT avec refresh tokens
- Validation stricte des données (Joi)
- Rate limiting sur les endpoints sensibles
- Headers de sécurité (Helmet)
- Sanitisation des entrées
- Gestion sécurisée des mots de passe (bcrypt)

### Frontend
- Protection des routes sensibles
- Validation côté client
- Gestion sécurisée des tokens
- Sanitisation des données affichées

## 📊 Monitoring & Logs

### Backend
- Logs structurés avec Winston
- Monitoring des erreurs
- Métriques de performance
- Logs de sécurité

### Frontend
- Gestion d'erreurs React
- Monitoring des performances
- Analytics utilisateur (optionnel)

Cette structure modulaire permet une maintenance facile, une scalabilité optimale et une séparation claire des responsabilités entre le frontend et le backend.
