const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const path = require('path');
const logger = require('../utils/logger');

// Configuration Cloudinary
if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  
  logger.info('Cloudinary configuré avec succès');
} else {
  logger.warn('Cloudinary non configuré - utilisation du stockage local');
}

// Storage Cloudinary pour multer
const cloudinaryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'ecommerce/products',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [
      { width: 1200, height: 1200, crop: 'limit', quality: 'auto' },
      { format: 'webp' }
    ]
  }
});

// Storage local pour multer
const localStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/products/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Filtre pour les types de fichiers
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Seuls les fichiers image (JPEG, JPG, PNG, WebP) sont autorisés'));
  }
};

// Configuration multer
const uploadConfig = {
  storage: process.env.CLOUDINARY_CLOUD_NAME ? cloudinaryStorage : localStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 5 // Maximum 5 fichiers
  },
  fileFilter: fileFilter
};

// Middleware d'upload
const upload = multer(uploadConfig);

// Fonction pour supprimer une image de Cloudinary
const deleteFromCloudinary = async (publicId) => {
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      logger.warn('Cloudinary non configuré - impossible de supprimer l\'image');
      return false;
    }

    const result = await cloudinary.uploader.destroy(publicId);
    logger.info(`Image supprimée de Cloudinary: ${publicId}`);
    return result.result === 'ok';
  } catch (error) {
    logger.error('Erreur lors de la suppression de l\'image Cloudinary:', error);
    return false;
  }
};

// Fonction pour supprimer une image locale
const deleteLocalFile = (filePath) => {
  try {
    const fs = require('fs');
    const fullPath = path.join(__dirname, '../../', filePath);
    
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      logger.info(`Fichier local supprimé: ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    logger.error('Erreur lors de la suppression du fichier local:', error);
    return false;
  }
};

// Fonction pour optimiser les URLs d'images Cloudinary
const optimizeImageUrl = (url, options = {}) => {
  if (!url || !url.includes('cloudinary.com')) {
    return url;
  }

  const {
    width = 400,
    height = 400,
    quality = 'auto',
    format = 'webp'
  } = options;

  // Insérer les transformations dans l'URL Cloudinary
  const transformations = `w_${width},h_${height},c_fill,q_${quality},f_${format}`;
  return url.replace('/upload/', `/upload/${transformations}/`);
};

// Fonction pour extraire le public_id d'une URL Cloudinary
const extractPublicId = (url) => {
  if (!url || !url.includes('cloudinary.com')) {
    return null;
  }

  try {
    const parts = url.split('/');
    const uploadIndex = parts.findIndex(part => part === 'upload');
    if (uploadIndex === -1) return null;

    // Récupérer la partie après /upload/ et avant l'extension
    const pathParts = parts.slice(uploadIndex + 1);
    // Ignorer les transformations (commencent par des lettres)
    const relevantParts = pathParts.filter(part => !part.match(/^[a-z]/));
    const filename = relevantParts.join('/');
    
    // Retirer l'extension
    return filename.replace(/\.[^/.]+$/, '');
  } catch (error) {
    logger.error('Erreur lors de l\'extraction du public_id:', error);
    return null;
  }
};

module.exports = {
  upload,
  cloudinary,
  deleteFromCloudinary,
  deleteLocalFile,
  optimizeImageUrl,
  extractPublicId
};
