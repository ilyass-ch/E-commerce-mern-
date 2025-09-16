# 🐳 Configuration Docker - E-Commerce Application

## 📋 **Prérequis**

Avant de commencer, assurez-vous d'avoir installé :
- **Docker** (version 20.10+)
- **Docker Compose** (version 2.0+)

## 🚀 **Démarrage Rapide**

### **Mode Production**
```bash
# Cloner le projet
git clone <votre-repo>
cd new-project-augment

# Démarrer tous les services
docker-compose up -d

# Vérifier que tout fonctionne
docker-compose ps
```

### **Mode Développement**
```bash
# Démarrer en mode développement avec hot reload
docker-compose -f docker-compose.dev.yml up -d

# Voir les logs en temps réel
docker-compose -f docker-compose.dev.yml logs -f
```

## 🏗️ **Architecture des Services**

### **Services Disponibles**

| Service | Port | Description |
|---------|------|-------------|
| **Frontend** | 3000 | Interface React avec Nginx |
| **Backend** | 5000 | API Node.js/Express |
| **MongoDB** | 27017 | Base de données |
| **Redis** | 6379 | Cache (optionnel) |

### **URLs d'Accès**

- **Application** : http://localhost:3000
- **API Backend** : http://localhost:5000
- **Admin Panel** : http://localhost:3000/admin
- **MongoDB** : mongodb://localhost:27017

## 🔧 **Commandes Utiles**

### **Gestion des Conteneurs**
```bash
# Démarrer tous les services
docker-compose up -d

# Arrêter tous les services
docker-compose down

# Redémarrer un service spécifique
docker-compose restart backend

# Voir les logs d'un service
docker-compose logs -f frontend

# Accéder au shell d'un conteneur
docker-compose exec backend sh
docker-compose exec mongodb mongosh
```

### **Gestion des Données**
```bash
# Sauvegarder la base de données
docker-compose exec mongodb mongodump --out /data/backup

# Restaurer la base de données
docker-compose exec mongodb mongorestore /data/backup

# Supprimer tous les volumes (⚠️ ATTENTION : perte de données)
docker-compose down -v
```

### **Développement**
```bash
# Mode développement avec hot reload
docker-compose -f docker-compose.dev.yml up -d

# Rebuilder les images après modification
docker-compose build --no-cache

# Installer de nouvelles dépendances
docker-compose exec backend npm install <package>
docker-compose exec frontend npm install <package>
```

## 🔐 **Configuration**

### **Variables d'Environnement**

Créez un fichier `.env` à la racine du projet :

```env
# Base de données
MONGODB_URI=mongodb://admin:password123@mongodb:27017/ecommerce?authSource=admin
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=password123

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# CORS
CORS_ORIGIN=http://localhost:3000

# Environnement
NODE_ENV=production
```

### **Comptes par Défaut**

Après l'initialisation, vous pouvez vous connecter avec :
- **Email** : admin@example.com
- **Mot de passe** : admin123

## 📊 **Monitoring et Logs**

### **Vérifier l'État des Services**
```bash
# Statut de tous les conteneurs
docker-compose ps

# Utilisation des ressources
docker stats

# Santé des services
docker-compose exec backend curl http://localhost:5000/health
```

### **Logs Détaillés**
```bash
# Logs de tous les services
docker-compose logs

# Logs d'un service spécifique
docker-compose logs backend
docker-compose logs frontend
docker-compose logs mongodb

# Suivre les logs en temps réel
docker-compose logs -f --tail=100
```

## 🔧 **Dépannage**

### **Problèmes Courants**

**1. Port déjà utilisé**
```bash
# Vérifier les ports utilisés
netstat -tulpn | grep :3000
netstat -tulpn | grep :5000

# Changer les ports dans docker-compose.yml
```

**2. Problème de permissions**
```bash
# Donner les bonnes permissions
sudo chown -R $USER:$USER .
```

**3. Base de données non accessible**
```bash
# Vérifier la connexion MongoDB
docker-compose exec mongodb mongosh -u admin -p password123
```

**4. Rebuild complet**
```bash
# Nettoyer et rebuilder tout
docker-compose down -v
docker system prune -a
docker-compose build --no-cache
docker-compose up -d
```

### **Logs de Debug**
```bash
# Activer les logs détaillés
DEBUG=* docker-compose up

# Logs spécifiques par service
docker-compose logs backend | grep ERROR
docker-compose logs frontend | grep WARN
```

## 🚀 **Déploiement en Production**

### **Optimisations Recommandées**

1. **Sécurité**
   - Changer tous les mots de passe par défaut
   - Utiliser des secrets Docker
   - Configurer un reverse proxy (Nginx/Traefik)

2. **Performance**
   - Activer la compression gzip
   - Configurer le cache Redis
   - Optimiser les images Docker

3. **Monitoring**
   - Ajouter des health checks
   - Configurer des alertes
   - Mettre en place des backups automatiques

### **Commandes de Production**
```bash
# Build optimisé pour la production
docker-compose -f docker-compose.yml build --no-cache

# Démarrage en mode production
docker-compose -f docker-compose.yml up -d

# Backup automatique
docker-compose exec mongodb mongodump --out /backup/$(date +%Y%m%d_%H%M%S)
```

## 📝 **Structure des Fichiers Docker**

```
.
├── docker-compose.yml          # Configuration production
├── docker-compose.dev.yml      # Configuration développement
├── .dockerignore               # Fichiers à ignorer
├── mongo-init.js              # Script d'initialisation MongoDB
├── backend/
│   ├── Dockerfile             # Image production backend
│   └── Dockerfile.dev         # Image développement backend
└── frontend/
    ├── Dockerfile             # Image production frontend
    ├── Dockerfile.dev         # Image développement frontend
    └── nginx.conf             # Configuration Nginx
```

## 🆘 **Support**

En cas de problème :
1. Vérifiez les logs : `docker-compose logs`
2. Vérifiez l'état des conteneurs : `docker-compose ps`
3. Redémarrez les services : `docker-compose restart`
4. En dernier recours : `docker-compose down && docker-compose up -d`

---

**🎉 Votre application e-commerce est maintenant containerisée et prête à être déployée sur n'importe quelle machine avec Docker !**
