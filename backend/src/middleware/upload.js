const multer = require('multer');
const path = require('path');
const logger = require('../utils/logger');

// Configuration pour le stockage en mémoire (pour conversion en base64)
const memoryStorage = multer.memoryStorage();

// Filtre pour les types de fichiers acceptés
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Seules les images sont autorisées (jpeg, jpg, png, gif, webp)'));
  }
};

// Configuration Multer pour stockage en base64
const uploadConfig = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
  fileFilter
});

// Middleware pour convertir les fichiers en base64
const convertToBase64 = (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next();
  }

  try {
    req.base64Images = req.files.map(file => {
      const base64 = file.buffer.toString('base64');
      const mimeType = file.mimetype;
      const dataUrl = `data:${mimeType};base64,${base64}`;

      return {
        data: dataUrl,
        originalName: file.originalname,
        size: file.size,
        mimeType: mimeType
      };
    });

    next();
  } catch (error) {
    logger.error('Erreur conversion base64:', error);
    next(error);
  }
};

// Middleware pour l'upload d'une seule image
const uploadSingle = (fieldName = 'image') => {
  return (req, res, next) => {
    const singleUpload = uploadConfig.single(fieldName);

    singleUpload(req, res, (err) => {
      if (err) {
        logger.error('Erreur lors de l\'upload:', err.message);

        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'Fichier trop volumineux. Taille maximale: 5MB'
          });
        }

        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            message: 'Champ de fichier inattendu'
          });
        }

        return res.status(400).json({
          success: false,
          message: err.message || 'Erreur lors de l\'upload du fichier'
        });
      }

      // Convertir en base64 si fichier présent
      if (req.file) {
        try {
          const base64 = req.file.buffer.toString('base64');
          const mimeType = req.file.mimetype;
          const dataUrl = `data:${mimeType};base64,${base64}`;

          req.base64Image = {
            data: dataUrl,
            originalName: req.file.originalname,
            size: req.file.size,
            mimeType: mimeType
          };
        } catch (conversionError) {
          logger.error('Erreur conversion base64:', conversionError);
          return res.status(500).json({
            success: false,
            message: 'Erreur lors de la conversion de l\'image'
          });
        }
      }

      next();
    });
  };
};

// Middleware pour l'upload de plusieurs images
const uploadMultiple = (fieldName = 'images', maxCount = 5) => {
  return (req, res, next) => {
    const uploadArray = uploadConfig.array(fieldName, maxCount);
    
    uploadArray(req, res, (err) => {
      if (err) {
        logger.error('Erreur lors de l\'upload multiple:', err.message);
        
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'Un ou plusieurs fichiers sont trop volumineux. Taille maximale: 5MB par fichier'
          });
        }
        
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({
            success: false,
            message: `Trop de fichiers. Maximum autorisé: ${maxCount}`
          });
        }
        
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            message: 'Champ de fichier inattendu'
          });
        }
        
        return res.status(400).json({
          success: false,
          message: err.message || 'Erreur lors de l\'upload des fichiers'
        });
      }

      // Convertir tous les fichiers en base64
      if (req.files && req.files.length > 0) {
        try {
          req.base64Images = req.files.map(file => {
            const base64 = file.buffer.toString('base64');
            const mimeType = file.mimetype;
            const dataUrl = `data:${mimeType};base64,${base64}`;

            return {
              data: dataUrl,
              originalName: file.originalname,
              size: file.size,
              mimeType: mimeType
            };
          });
        } catch (conversionError) {
          logger.error('Erreur conversion base64 multiple:', conversionError);
          return res.status(500).json({
            success: false,
            message: 'Erreur lors de la conversion des images'
          });
        }
      }

      next();
    });
  };
};

// Middleware pour l'upload de champs mixtes (texte + fichiers)
const uploadFields = (fields) => {
  return (req, res, next) => {
    const uploadFieldsMiddleware = uploadConfig.fields(fields);

    uploadFieldsMiddleware(req, res, (err) => {
      if (err) {
        logger.error('Erreur lors de l\'upload de champs:', err.message);

        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'Un ou plusieurs fichiers sont trop volumineux. Taille maximale: 5MB par fichier'
          });
        }

        return res.status(400).json({
          success: false,
          message: err.message || 'Erreur lors de l\'upload'
        });
      }

      // Convertir les fichiers en base64 pour les champs mixtes
      if (req.files) {
        try {
          req.base64Files = {};

          Object.keys(req.files).forEach(fieldName => {
            req.base64Files[fieldName] = req.files[fieldName].map(file => {
              const base64 = file.buffer.toString('base64');
              const mimeType = file.mimetype;
              const dataUrl = `data:${mimeType};base64,${base64}`;

              return {
                data: dataUrl,
                originalName: file.originalname,
                size: file.size,
                mimeType: mimeType
              };
            });
          });
        } catch (conversionError) {
          logger.error('Erreur conversion base64 champs:', conversionError);
          return res.status(500).json({
            success: false,
            message: 'Erreur lors de la conversion des fichiers'
          });
        }
      }

      next();
    });
  };
};

// Middleware pour traiter les images base64 (remplace processUploadedFiles)
const processBase64Images = (req, res, next) => {
  try {
    // Les images sont déjà converties en base64 par les middlewares précédents
    // Pas de traitement supplémentaire nécessaire
    next();
  } catch (error) {
    logger.error('Erreur traitement images base64:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du traitement des images'
    });
  }
};

// Middleware pour valider les images base64
const validateBase64Images = (req, res, next) => {
  try {
    // Valider une seule image
    if (req.base64Image) {
      if (!req.base64Image.data.startsWith('data:image/')) {
        return res.status(400).json({
          success: false,
          message: 'Format d\'image invalide'
        });
      }
    }

    // Valider plusieurs images
    if (req.base64Images && Array.isArray(req.base64Images)) {
      for (const image of req.base64Images) {
        if (!image.data.startsWith('data:image/')) {
          return res.status(400).json({
            success: false,
            message: 'Un ou plusieurs formats d\'image sont invalides'
          });
        }
      }
    }

    // Valider les champs de fichiers
    if (req.base64Files) {
      for (const fieldName in req.base64Files) {
        for (const file of req.base64Files[fieldName]) {
          if (!file.data.startsWith('data:image/')) {
            return res.status(400).json({
              success: false,
              message: `Format d'image invalide pour le champ ${fieldName}`
            });
          }
        }
      }
    }

    next();
  } catch (error) {
    logger.error('Erreur validation images base64:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la validation des images'
    });
  }
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  uploadFields,
  processBase64Images,
  validateBase64Images,
  convertToBase64
};
