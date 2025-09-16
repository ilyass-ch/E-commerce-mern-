# 📡 Exemples d'API - E-Commerce MERN

Ce document présente des exemples concrets d'utilisation de l'API avec les requêtes et réponses.

## 🔐 Authentification

### Inscription
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "Jean",
  "lastName": "Dupont",
  "email": "jean.dupont@email.fr",
  "password": "User123!"
}
```

**Réponse (201 Created) :**
```json
{
  "success": true,
  "message": "Utilisateur créé avec succès",
  "data": {
    "user": {
      "_id": "65f1234567890abcdef12345",
      "firstName": "Jean",
      "lastName": "Dupont",
      "email": "jean.dupont@email.fr",
      "role": "user",
      "isEmailVerified": false,
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Connexion
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "jean.dupont@email.fr",
  "password": "User123!"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": {
      "_id": "65f1234567890abcdef12345",
      "firstName": "Jean",
      "lastName": "Dupont",
      "email": "jean.dupont@email.fr",
      "role": "user"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Token rafraîchi avec succès",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Déconnexion
```http
POST /api/auth/logout
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Déconnexion réussie"
}
```

## 🛍️ Produits

### Liste des produits avec filtres
```http
GET /api/products?page=1&limit=10&search=iPhone&category=electronique&minPrice=500&maxPrice=2000&sort=price&order=asc
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "_id": "65f1234567890abcdef12345",
        "name": "iPhone 15 Pro",
        "description": "Le dernier iPhone avec puce A17 Pro",
        "price": 1229,
        "stock": 50,
        "images": ["https://example.com/iphone15pro.jpg"],
        "category": {
          "_id": "65f1234567890abcdef11111",
          "name": "Électronique",
          "slug": "electronique"
        },
        "specifications": {
          "brand": "Apple",
          "model": "iPhone 15 Pro",
          "storage": "128GB"
        },
        "rating": 4.8,
        "reviewCount": 245,
        "featured": true,
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalProducts": 47,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### Créer un produit (Admin)
```http
POST /api/products
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "name": "MacBook Air M2",
  "description": "Ordinateur portable ultra-fin avec puce M2",
  "price": 1499,
  "stock": 30,
  "category": "65f1234567890abcdef11111",
  "specifications": {
    "brand": "Apple",
    "processor": "M2",
    "ram": "8GB",
    "storage": "256GB SSD"
  },
  "tags": ["laptop", "apple", "portable"],
  "featured": true
}
```

**Réponse (201 Created) :**
```json
{
  "success": true,
  "message": "Produit créé avec succès",
  "data": {
    "product": {
      "_id": "65f1234567890abcdef12346",
      "name": "MacBook Air M2",
      "slug": "macbook-air-m2",
      "description": "Ordinateur portable ultra-fin avec puce M2",
      "price": 1499,
      "stock": 30,
      "category": "65f1234567890abcdef11111",
      "specifications": {
        "brand": "Apple",
        "processor": "M2",
        "ram": "8GB",
        "storage": "256GB SSD"
      },
      "tags": ["laptop", "apple", "portable"],
      "featured": true,
      "createdAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

## 🛒 Panier

### Ajouter au panier
```http
POST /api/cart/add
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "productId": "65f1234567890abcdef12345",
  "quantity": 2
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Produit ajouté au panier",
  "data": {
    "cart": {
      "_id": "65f1234567890abcdef12347",
      "user": "65f1234567890abcdef12345",
      "items": [
        {
          "product": {
            "_id": "65f1234567890abcdef12345",
            "name": "iPhone 15 Pro",
            "price": 1229,
            "images": ["https://example.com/iphone15pro.jpg"]
          },
          "quantity": 2,
          "price": 1229
        }
      ],
      "totalItems": 2,
      "totalPrice": 2458,
      "updatedAt": "2024-01-15T11:15:00.000Z"
    }
  }
}
```

## 📦 Commandes

### Créer une commande
```http
POST /api/orders
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "shippingAddress": {
    "street": "123 Rue de la Paix",
    "city": "Paris",
    "postalCode": "75001",
    "country": "France"
  },
  "paymentMethod": "card"
}
```

**Réponse (201 Created) :**
```json
{
  "success": true,
  "message": "Commande créée avec succès",
  "data": {
    "order": {
      "_id": "65f1234567890abcdef12348",
      "orderNumber": "ORD-2024-001",
      "user": "65f1234567890abcdef12345",
      "items": [
        {
          "product": "65f1234567890abcdef12345",
          "quantity": 2,
          "price": 1229
        }
      ],
      "totalAmount": 2458,
      "shippingAddress": {
        "street": "123 Rue de la Paix",
        "city": "Paris",
        "postalCode": "75001",
        "country": "France"
      },
      "status": "pending",
      "paymentStatus": "pending",
      "paymentMethod": "card",
      "createdAt": "2024-01-15T11:30:00.000Z"
    }
  }
}
```

## 📊 Analytics (Admin)

### Dashboard Overview
```http
GET /api/analytics/dashboard
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalOrders": 1250,
      "totalRevenue": 125430.50,
      "totalUsers": 3450,
      "totalProducts": 89,
      "orderGrowth": 12.5,
      "revenueGrowth": 8.3,
      "averageOrderValue": 100.34,
      "conversionRate": 3.2
    },
    "recentOrders": [
      {
        "_id": "65f1234567890abcdef12348",
        "orderNumber": "ORD-2024-001",
        "user": {
          "firstName": "Jean",
          "lastName": "Dupont"
        },
        "totalAmount": 2458,
        "status": "pending",
        "createdAt": "2024-01-15T11:30:00.000Z"
      }
    ]
  }
}
```

### Données de ventes
```http
GET /api/analytics/sales?period=day&limit=7
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "data": {
    "salesData": [
      {
        "date": "2024-01-09",
        "sales": 15420.50,
        "orders": 45,
        "customers": 38
      },
      {
        "date": "2024-01-10",
        "sales": 18230.75,
        "orders": 52,
        "customers": 44
      },
      {
        "date": "2024-01-11",
        "sales": 16890.25,
        "orders": 48,
        "customers": 41
      }
    ],
    "summary": {
      "totalSales": 125430.50,
      "totalOrders": 356,
      "averageDailySales": 17918.64,
      "growth": 8.3
    }
  }
}
```

### Ventes par catégorie
```http
GET /api/analytics/categories
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "data": {
    "categoryData": [
      {
        "_id": "65f1234567890abcdef11111",
        "name": "Électronique",
        "totalSales": 45230.50,
        "totalQuantity": 156,
        "percentage": 36.1
      },
      {
        "_id": "65f1234567890abcdef11112",
        "name": "Vêtements",
        "totalSales": 32150.25,
        "totalQuantity": 245,
        "percentage": 25.6
      }
    ]
  }
}
```

## ❌ Gestion d'erreurs

### Erreur de validation
```json
{
  "success": false,
  "message": "Erreur de validation",
  "errors": [
    {
      "field": "email",
      "message": "L'email est requis"
    },
    {
      "field": "password",
      "message": "Le mot de passe doit contenir au moins 6 caractères"
    }
  ]
}
```

### Erreur d'authentification
```json
{
  "success": false,
  "message": "Token d'accès invalide ou expiré",
  "code": "INVALID_TOKEN"
}
```

### Erreur de permissions
```json
{
  "success": false,
  "message": "Accès refusé. Droits administrateur requis",
  "code": "INSUFFICIENT_PERMISSIONS"
}
```

### Erreur de ressource non trouvée
```json
{
  "success": false,
  "message": "Produit non trouvé",
  "code": "RESOURCE_NOT_FOUND"
}
```

## 🔧 Headers requis

### Authentification
```http
Authorization: Bearer <access_token>
```

### Content-Type
```http
Content-Type: application/json
```

### Upload de fichiers
```http
Content-Type: multipart/form-data
```

## 📝 Codes de statut HTTP

- **200** - Succès
- **201** - Créé avec succès
- **400** - Erreur de validation
- **401** - Non authentifié
- **403** - Accès refusé
- **404** - Ressource non trouvée
- **409** - Conflit (ex: email déjà utilisé)
- **429** - Trop de requêtes
- **500** - Erreur serveur
