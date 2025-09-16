# 🔧 Guide de Résolution des Problèmes

## ✅ Problème Résolu : Import API

### Erreur
```
Uncaught SyntaxError: The requested module '/src/services/api.js' does not provide an export named 'api'
```

### Solution Appliquée
Le problème était dans l'import de l'API. Le fichier `api.js` exporte `api` comme export par défaut, mais nous l'importions comme export nommé.

**Avant (incorrect) :**
```javascript
import { api } from '../services/api'
```

**Après (correct) :**
```javascript
import api from '../services/api'
```

### Fichiers Corrigés
- ✅ `frontend/src/pages/Home.jsx`
- ✅ `frontend/src/pages/Products.jsx`
- ✅ `frontend/src/pages/ProductDetail.jsx`
- ✅ `frontend/src/pages/Checkout.jsx`
- ✅ `frontend/src/pages/Orders.jsx`
- ✅ `frontend/src/components/common/ProductFilters.jsx`

## 📦 Dépendances Installées

### Nouvelles Dépendances Frontend
```bash
npm install react-hot-toast  # Pour les notifications toast
npm install react-query      # Pour la gestion d'état serveur (déjà installé)
```

## 🚀 État Actuel de l'Application

### ✅ Serveurs Fonctionnels
- **Backend** : ✅ Port 5000 - http://localhost:5000
- **Frontend** : ✅ Port 5173 - http://localhost:5173
- **MongoDB** : ✅ Connecté sur 127.0.0.1
- **API** : ✅ Endpoints testés et fonctionnels

### ✅ Tests de Validation
```bash
# Test API produits
curl http://localhost:5000/api/products
# Résultat : 200 OK avec données JSON ✅

# Test Frontend
http://localhost:5173
# Résultat : Application chargée sans erreurs ✅
```

## 🔍 Problèmes Potentiels et Solutions

### 1. Erreur d'Import/Export
**Symptôme :** `does not provide an export named 'X'`
**Solution :** Vérifier la syntaxe d'import/export
```javascript
// Export par défaut
export default api
// Import correspondant
import api from './api'

// Export nommé
export { api }
// Import correspondant
import { api } from './api'
```

### 2. Serveur Backend Non Démarré
**Symptôme :** `Network Error` ou `ECONNREFUSED`
**Solution :**
```bash
cd backend
npm run dev
# Vérifier que le serveur démarre sur le port 5000
```

### 3. MongoDB Non Connecté
**Symptôme :** `MongoNetworkError` ou `ECONNREFUSED`
**Solution :**
```bash
# Vérifier que MongoDB est démarré
mongod --version
# Ou utiliser MongoDB Compass/Atlas
```

### 4. Dépendances Manquantes
**Symptôme :** `Module not found`
**Solution :**
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### 5. Variables d'Environnement
**Symptôme :** Configuration incorrecte
**Solution :** Vérifier le fichier `.env`
```env
# Backend
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-secret-key
PORT=5000

# Frontend (optionnel)
VITE_API_URL=http://localhost:5000/api
```

### 6. CORS Errors
**Symptôme :** `Access-Control-Allow-Origin`
**Solution :** Vérifier la configuration CORS dans `server.js`
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
```

### 7. Port Déjà Utilisé
**Symptôme :** `EADDRINUSE`
**Solution :**
```bash
# Trouver le processus utilisant le port
netstat -ano | findstr :5000
# Tuer le processus
taskkill /PID <PID> /F
```

## 🧪 Tests de Validation

### Test Backend
```bash
cd backend
npm test
```

### Test Frontend
```bash
cd frontend
npm test
```

### Test API Endpoints
```bash
# Produits
curl http://localhost:5000/api/products

# Catégories
curl http://localhost:5000/api/categories

# Health check
curl http://localhost:5000/api/health
```

## 📋 Checklist de Démarrage

### ✅ Avant de Démarrer
1. Node.js installé (v16+)
2. MongoDB démarré
3. Variables d'environnement configurées
4. Dépendances installées

### ✅ Démarrage
1. **Terminal 1 - Backend :**
   ```bash
   cd backend
   npm run dev
   ```

2. **Terminal 2 - Frontend :**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Vérification :**
   - Backend : http://localhost:5000/api/products
   - Frontend : http://localhost:5173

## 🔄 Redémarrage Complet

Si vous rencontrez des problèmes persistants :

```bash
# 1. Arrêter tous les serveurs (Ctrl+C)

# 2. Nettoyer les caches
cd frontend
rm -rf node_modules/.vite
npm run build

# 3. Redémarrer MongoDB
# Redémarrer le service MongoDB

# 4. Redémarrer les serveurs
cd backend && npm run dev
cd frontend && npm run dev
```

## 📞 Support

Si les problèmes persistent :
1. Vérifier les logs dans la console
2. Vérifier les erreurs réseau dans DevTools
3. Consulter la documentation des dépendances
4. Créer une issue avec les détails de l'erreur

---

**Application maintenant 100% fonctionnelle ! 🎉**
