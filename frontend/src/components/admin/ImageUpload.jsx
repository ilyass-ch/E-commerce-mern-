import React, { useState, useRef } from 'react'
import { Upload, X, Image as ImageIcon, AlertCircle } from 'lucide-react'
import { clsx } from 'clsx'

const ImageUpload = ({ 
  images = [], 
  onImagesChange, 
  maxImages = 5, 
  maxSizePerImage = 5 * 1024 * 1024, // 5MB
  acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  className = ''
}) => {
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  // Convertir un fichier en base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result)
      reader.onerror = (error) => reject(error)
    })
  }

  // Valider un fichier
  const validateFile = (file) => {
    if (!acceptedTypes.includes(file.type)) {
      return `Type de fichier non supporté. Types acceptés: ${acceptedTypes.join(', ')}`
    }
    
    if (file.size > maxSizePerImage) {
      return `Fichier trop volumineux. Taille maximale: ${(maxSizePerImage / 1024 / 1024).toFixed(1)}MB`
    }
    
    return null
  }

  // Traiter les fichiers sélectionnés
  const handleFiles = async (files) => {
    setError('')
    
    const fileArray = Array.from(files)
    
    // Vérifier le nombre total d'images
    if (images.length + fileArray.length > maxImages) {
      setError(`Maximum ${maxImages} images autorisées`)
      return
    }

    try {
      const newImages = []
      
      for (const file of fileArray) {
        // Valider le fichier
        const validationError = validateFile(file)
        if (validationError) {
          setError(validationError)
          return
        }

        // Convertir en base64
        const base64 = await convertToBase64(file)
        
        newImages.push({
          data: base64,
          originalName: file.name,
          size: file.size,
          mimeType: file.type,
          alt: '',
          isPrimary: images.length === 0 && newImages.length === 0 // Première image = principale
        })
      }

      // Ajouter les nouvelles images
      onImagesChange([...images, ...newImages])
      
    } catch (error) {
      console.error('Erreur conversion base64:', error)
      setError('Erreur lors du traitement des images')
    }
  }

  // Gestionnaire de drop
  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
    }
  }

  // Gestionnaire de drag
  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  // Gestionnaire de sélection de fichier
  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files)
    }
  }

  // Supprimer une image
  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index)
    
    // Si on supprime l'image principale, faire de la première image la principale
    if (images[index]?.isPrimary && newImages.length > 0) {
      newImages[0].isPrimary = true
    }
    
    onImagesChange(newImages)
  }

  // Définir comme image principale
  const setPrimaryImage = (index) => {
    const newImages = images.map((img, i) => ({
      ...img,
      isPrimary: i === index
    }))
    onImagesChange(newImages)
  }

  // Ouvrir le sélecteur de fichier
  const openFileSelector = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className={clsx('space-y-4', className)}>
      {/* Zone de drop */}
      <div
        className={clsx(
          'border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer',
          dragActive 
            ? 'border-primary-500 bg-primary-50' 
            : 'border-gray-300 hover:border-gray-400',
          images.length >= maxImages && 'opacity-50 cursor-not-allowed'
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={images.length < maxImages ? openFileSelector : undefined}
      >
        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-lg font-medium text-gray-900 mb-2">
          Glissez-déposez vos images ici
        </p>
        <p className="text-sm text-gray-500 mb-4">
          ou cliquez pour sélectionner des fichiers
        </p>
        <p className="text-xs text-gray-400">
          {acceptedTypes.join(', ')} • Max {(maxSizePerImage / 1024 / 1024).toFixed(1)}MB par image • {images.length}/{maxImages} images
        </p>
      </div>

      {/* Input file caché */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={acceptedTypes.join(',')}
        onChange={handleFileSelect}
        className="hidden"
        disabled={images.length >= maxImages}
      />

      {/* Affichage des erreurs */}
      {error && (
        <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-lg">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Prévisualisation des images */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={image.data}
                  alt={image.alt || `Image ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Overlay avec actions */}
              <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center space-x-2">
                {!image.isPrimary && (
                  <button
                    onClick={() => setPrimaryImage(index)}
                    className="bg-white text-gray-900 px-2 py-1 rounded text-xs font-medium hover:bg-gray-100"
                  >
                    Principale
                  </button>
                )}
                <button
                  onClick={() => removeImage(index)}
                  className="bg-red-600 text-white p-1 rounded hover:bg-red-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Badge image principale */}
              {image.isPrimary && (
                <div className="absolute top-2 left-2 bg-primary-600 text-white px-2 py-1 rounded text-xs font-medium">
                  Principale
                </div>
              )}

              {/* Informations sur l'image */}
              <div className="mt-2 text-xs text-gray-500">
                <p className="truncate">{image.originalName}</p>
                <p>{(image.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Message si aucune image */}
      {images.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <ImageIcon className="mx-auto h-12 w-12 mb-4" />
          <p>Aucune image sélectionnée</p>
        </div>
      )}
    </div>
  )
}

export default ImageUpload
