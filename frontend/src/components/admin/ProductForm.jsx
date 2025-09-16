import React, { useState } from 'react'
import { X, Upload, Trash2 } from 'lucide-react'
import api from '../../services/api'
import Loading from '../common/Loading'
import toast from 'react-hot-toast'

const ProductForm = ({ product = null, onClose, categories = [] }) => {
  const [images, setImages] = useState(product?.images || [])
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    category: product?.category?._id || '',
    sku: product?.sku || '',
    stock: {
      quantity: product?.stock?.quantity || 0,
      lowStockThreshold: product?.stock?.lowStockThreshold || 10,
      trackQuantity: product?.stock?.trackQuantity ?? true,
      allowBackorder: product?.stock?.allowBackorder ?? false
    },
    tags: product?.tags?.join(', ') || '',
    isFeatured: product?.isFeatured || false,
    isDigital: product?.isDigital || false,
    discountPercentage: product?.discountPercentage || 0,
    seo: {
      metaTitle: product?.seo?.metaTitle || '',
      metaDescription: product?.seo?.metaDescription || '',
      keywords: product?.seo?.keywords?.join(', ') || ''
    }
  })
  
  const isEditing = !!product

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files)
    
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const newImage = {
            data: e.target.result,
            originalName: file.name,
            size: file.size,
            mimeType: file.type,
            alt: '',
            isPrimary: images.length === 0
          }
          setImages(prev => [...prev, newImage])
        }
        reader.readAsDataURL(file)
      }
    })
  }

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const setPrimaryImage = (index) => {
    setImages(prev => prev.map((img, i) => ({
      ...img,
      isPrimary: i === index
    })))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      setIsLoading(true)

      // Validation
      if (!formData.name.trim()) {
        toast.error('Le nom du produit est requis')
        return
      }
      if (!formData.price || formData.price <= 0) {
        toast.error('Le prix doit être supérieur à 0')
        return
      }

      // Préparer les données
      const submitData = {
        ...formData,
        images: images,
        tags: typeof formData.tags === 'string'
          ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
          : formData.tags || [],
        seo: {
          ...formData.seo,
          keywords: typeof formData.seo?.keywords === 'string'
            ? formData.seo.keywords.split(',').map(keyword => keyword.trim()).filter(keyword => keyword)
            : formData.seo?.keywords || []
        }
      }

      console.log('Données à envoyer:', submitData)

      let response
      if (isEditing) {
        response = await api.put(`/products/${product._id}`, submitData)
      } else {
        response = await api.post('/products', submitData)
      }

      console.log('Réponse reçue:', response.data)

      toast.success(
        isEditing
          ? 'Produit mis à jour avec succès'
          : 'Produit créé avec succès'
      )

      onClose()
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <Loading />
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Modifier le produit' : 'Ajouter un produit'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Informations de base */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du produit *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="input"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SKU
              </label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => handleInputChange('sku', e.target.value)}
                className="input"
                placeholder="SKU-001"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prix *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value))}
                className="input"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Catégorie
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className="input"
              >
                <option value="">Sélectionner une catégorie</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={4}
              className="input"
              placeholder="Description détaillée du produit..."
            />
          </div>

          {/* Stock */}
          <div className="border rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Gestion du stock</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantité en stock
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.stock.quantity}
                  onChange={(e) => handleInputChange('stock.quantity', parseInt(e.target.value))}
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Seuil de stock faible
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.stock.lowStockThreshold}
                  onChange={(e) => handleInputChange('stock.lowStockThreshold', parseInt(e.target.value))}
                  className="input"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="trackQuantity"
                  checked={formData.stock.trackQuantity}
                  onChange={(e) => handleInputChange('stock.trackQuantity', e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="trackQuantity" className="text-sm text-gray-700">
                  Suivre la quantité
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="allowBackorder"
                  checked={formData.stock.allowBackorder}
                  onChange={(e) => handleInputChange('stock.allowBackorder', e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="allowBackorder" className="text-sm text-gray-700">
                  Autoriser les précommandes
                </label>
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="border rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Images</h3>
            
            <div className="mb-4">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="btn btn-outline flex items-center cursor-pointer"
              >
                <Upload className="w-4 h-4 mr-2" />
                Ajouter des images
              </label>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={image.data || image.url}
                      alt={image.alt || `Image ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(index)}
                        className={`btn btn-sm mr-2 ${
                          image.isPrimary ? 'btn-primary' : 'btn-outline'
                        }`}
                      >
                        Principal
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="btn btn-sm btn-danger"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-outline"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary"
            >
              {isEditing ? 'Mettre à jour' : 'Créer le produit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductForm
