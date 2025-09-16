# 📸 Gestion des Images en Base64 avec Multer

Ce document explique comment la gestion des images a été modifiée pour utiliser Multer avec stockage en base64 dans MongoDB.

## 🔧 Architecture

### Backend (Node.js + Express + Multer)

**Middleware Upload (`backend/src/middleware/upload.js`)**
- Utilise `multer.memoryStorage()` pour stocker les fichiers en mémoire
- Convertit automatiquement les fichiers en base64
- Valide les types de fichiers (images uniquement)
- Limite la taille des fichiers (5MB par défaut)

**Modèle Product (`backend/src/models/Product.js`)**
```javascript
images: [{
  data: String,        // Base64 data URL (data:image/jpeg;base64,...)
  originalName: String, // Nom original du fichier
  size: Number,        // Taille en bytes
  mimeType: String,    // Type MIME (image/jpeg, image/png, etc.)
  alt: String,         // Texte alternatif
  isPrimary: Boolean,  // Image principale
  uploadedAt: Date     // Date d'upload
}]
```

### Frontend (React)

**Composant ImageUpload (`frontend/src/components/admin/ImageUpload.jsx`)**
- Interface drag & drop pour sélectionner les images
- Conversion automatique en base64 côté client
- Prévisualisation des images
- Gestion des images principales
- Validation des types et tailles

## 📡 Utilisation de l'API

### 1. Créer un produit avec images

**Requête :**
```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "iPhone 15 Pro",
  "description": "Le dernier iPhone avec puce A17 Pro",
  "price": 1229,
  "stock": 50,
  "category": "electronique",
  "images": [
    {
      "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD...",
      "originalName": "iphone15pro-front.jpg",
      "size": 245760,
      "mimeType": "image/jpeg",
      "alt": "iPhone 15 Pro - Vue de face",
      "isPrimary": true
    },
    {
      "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD...",
      "originalName": "iphone15pro-back.jpg", 
      "size": 198432,
      "mimeType": "image/jpeg",
      "alt": "iPhone 15 Pro - Vue de dos",
      "isPrimary": false
    }
  ]
}
```

**Réponse :**
```json
{
  "success": true,
  "message": "Produit créé avec succès",
  "data": {
    "product": {
      "_id": "65f1234567890abcdef12345",
      "name": "iPhone 15 Pro",
      "images": [
        {
          "_id": "65f1234567890abcdef12346",
          "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD...",
          "originalName": "iphone15pro-front.jpg",
          "size": 245760,
          "mimeType": "image/jpeg",
          "alt": "iPhone 15 Pro - Vue de face",
          "isPrimary": true,
          "uploadedAt": "2024-01-15T10:30:00.000Z"
        }
      ]
    }
  }
}
```

### 2. Upload avec FormData (alternative)

Si vous préférez utiliser FormData côté frontend :

**Frontend :**
```javascript
const uploadProduct = async (productData, imageFiles) => {
  const formData = new FormData()
  
  // Ajouter les données du produit
  Object.keys(productData).forEach(key => {
    formData.append(key, productData[key])
  })
  
  // Ajouter les images
  imageFiles.forEach(file => {
    formData.append('images', file)
  })
  
  const response = await fetch('/api/products', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  })
  
  return response.json()
}
```

**Backend (route) :**
```javascript
router.post('/', 
  protect, 
  requireAdmin, 
  uploadMultiple('images', 5), // Multer middleware
  validateBase64Images,        // Validation
  validateProduct, 
  createProduct
)
```

## 🎨 Composant React d'Upload

### Utilisation basique

```jsx
import ImageUpload from './components/admin/ImageUpload'

const ProductForm = () => {
  const [images, setImages] = useState([])
  
  const handleSubmit = async (productData) => {
    const payload = {
      ...productData,
      images: images // Images déjà en base64
    }
    
    await apiRequest.post('/products', payload)
  }
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Autres champs */}
      
      <ImageUpload
        images={images}
        onImagesChange={setImages}
        maxImages={5}
        maxSizePerImage={5 * 1024 * 1024} // 5MB
      />
      
      <button type="submit">Créer le produit</button>
    </form>
  )
}
```

### Fonctionnalités du composant

- **Drag & Drop** : Glisser-déposer des images
- **Sélection multiple** : Ctrl+clic pour sélectionner plusieurs fichiers
- **Prévisualisation** : Aperçu immédiat des images
- **Image principale** : Définir quelle image est la principale
- **Validation** : Types de fichiers et taille
- **Suppression** : Retirer des images individuellement

## 🔒 Sécurité et Validation

### Côté Backend

```javascript
// Validation des types de fichiers
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
  const mimetype = allowedTypes.test(file.mimetype)

  if (mimetype && extname) {
    return cb(null, true)
  } else {
    cb(new Error('Seules les images sont autorisées'))
  }
}

// Validation des images base64
const validateBase64Images = (req, res, next) => {
  if (req.base64Images) {
    for (const image of req.base64Images) {
      if (!image.data.startsWith('data:image/')) {
        return res.status(400).json({
          success: false,
          message: 'Format d\'image invalide'
        })
      }
    }
  }
  next()
}
```

### Côté Frontend

```javascript
// Validation d'un fichier
const validateFile = (file) => {
  const acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  const maxSize = 5 * 1024 * 1024 // 5MB
  
  if (!acceptedTypes.includes(file.type)) {
    return 'Type de fichier non supporté'
  }
  
  if (file.size > maxSize) {
    return 'Fichier trop volumineux'
  }
  
  return null
}
```

## 📊 Avantages et Inconvénients

### ✅ Avantages

1. **Simplicité** : Pas de gestion de fichiers séparés
2. **Cohérence** : Tout dans la base de données
3. **Backup** : Images incluses dans les sauvegardes DB
4. **Sécurité** : Pas d'accès direct aux fichiers
5. **Déploiement** : Pas de stockage de fichiers à gérer

### ⚠️ Inconvénients

1. **Taille DB** : Base de données plus volumineuse
2. **Performance** : Transfert plus lent pour grandes images
3. **Cache** : Pas de cache navigateur pour les images
4. **Limite** : MongoDB limite les documents à 16MB

## 🚀 Optimisations Recommandées

### 1. Compression d'images côté client

```javascript
const compressImage = (file, quality = 0.8) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      
      canvas.toBlob(resolve, 'image/jpeg', quality)
    }
    
    img.src = URL.createObjectURL(file)
  })
}
```

### 2. Redimensionnement automatique

```javascript
const resizeImage = (file, maxWidth = 1200, maxHeight = 1200) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      const ratio = Math.min(maxWidth / img.width, maxHeight / img.height)
      canvas.width = img.width * ratio
      canvas.height = img.height * ratio
      
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(resolve, 'image/jpeg', 0.9)
    }
    
    img.src = URL.createObjectURL(file)
  })
}
```

### 3. Lazy loading des images

```javascript
// Stocker seulement les métadonnées, charger les images à la demande
const ProductImage = ({ imageId, alt }) => {
  const [imageSrc, setImageSrc] = useState(null)
  const [loading, setLoading] = useState(false)
  
  const loadImage = async () => {
    setLoading(true)
    try {
      const response = await apiRequest.get(`/products/images/${imageId}`)
      setImageSrc(response.data.data.image.data)
    } catch (error) {
      console.error('Erreur chargement image:', error)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div>
      {imageSrc ? (
        <img src={imageSrc} alt={alt} />
      ) : (
        <button onClick={loadImage} disabled={loading}>
          {loading ? 'Chargement...' : 'Charger l\'image'}
        </button>
      )}
    </div>
  )
}
```

## 📝 Migration depuis Cloudinary

Si vous migrez depuis Cloudinary, voici un script de migration :

```javascript
const migrateFromCloudinary = async () => {
  const products = await Product.find({ 'images.url': { $exists: true } })
  
  for (const product of products) {
    const newImages = []
    
    for (const image of product.images) {
      if (image.url && !image.data) {
        try {
          // Télécharger l'image depuis Cloudinary
          const response = await fetch(image.url)
          const buffer = await response.buffer()
          const base64 = buffer.toString('base64')
          const mimeType = response.headers.get('content-type')
          
          newImages.push({
            data: `data:${mimeType};base64,${base64}`,
            originalName: image.filename || 'image.jpg',
            size: buffer.length,
            mimeType: mimeType,
            alt: image.alt || '',
            isPrimary: image.isPrimary || false
          })
        } catch (error) {
          console.error(`Erreur migration image ${image.url}:`, error)
        }
      }
    }
    
    if (newImages.length > 0) {
      product.images = newImages
      await product.save()
      console.log(`Produit ${product.name} migré`)
    }
  }
}
```

Cette approche offre une solution complète pour la gestion d'images en base64 avec Multer, adaptée aux besoins d'un e-commerce moderne.
