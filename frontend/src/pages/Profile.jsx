import React, { useState, useEffect } from 'react'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Save,
  X,
  Shield,
  Package,
  CreditCard,
  Settings,
  Upload,
  Eye,
  EyeOff,
  Bell
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import Loading from '../components/common/Loading'
import toast from 'react-hot-toast'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [orders, setOrders] = useState([])
  const [addresses, setAddresses] = useState([])
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    preferences: {
      newsletter: false,
      notifications: true
    }
  })
  const [profileImage, setProfileImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
        preferences: {
          newsletter: user.preferences?.newsletter || false,
          notifications: user.preferences?.notifications || true
        }
      })
      setImagePreview(user.avatar || null)
    }
  }, [user])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('L\'image ne doit pas dépasser 5MB')
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const base64 = e.target.result
        setProfileImage(base64)
        setImagePreview(base64)
      }
      reader.readAsDataURL(file)
    }
  }

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders()
    } else if (activeTab === 'addresses') {
      fetchAddresses()
    }
  }, [activeTab])

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders/my-orders')
      setOrders(response.data.data.orders || [])
    } catch (error) {
      console.error('Erreur lors du chargement des commandes:', error)
    }
  }

  const fetchAddresses = async () => {
    try {
      const response = await api.get('/users/addresses')
      setAddresses(response.data.data.addresses || [])
    } catch (error) {
      console.error('Erreur lors du chargement des adresses:', error)
    }
  }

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

  const handleSave = async () => {
    try {
      setLoading(true)
      const updateData = { ...formData }

      if (profileImage) {
        updateData.avatar = profileImage
      }

      console.log('Données à envoyer:', updateData)
      const response = await api.put('/users/profile', updateData)
      console.log('Réponse reçue:', response.data)

      updateUser(response.data.data.user)
      setEditing(false)
      setProfileImage(null)
      toast.success('Profil mis à jour avec succès')
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error)
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour du profil')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phone: user.phone || '',
      dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
      preferences: {
        newsletter: user.preferences?.newsletter || false,
        notifications: user.preferences?.notifications || true
      }
    })
    setEditing(false)
  }

  const formatDate = (date) => {
    return new Intl.DateTimeFormat('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date(date))
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price)
  }

  const getOrderStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', text: 'En attente' },
      confirmed: { color: 'bg-blue-100 text-blue-800', text: 'Confirmée' },
      processing: { color: 'bg-purple-100 text-purple-800', text: 'En préparation' },
      shipped: { color: 'bg-indigo-100 text-indigo-800', text: 'Expédiée' },
      delivered: { color: 'bg-green-100 text-green-800', text: 'Livrée' },
      cancelled: { color: 'bg-red-100 text-red-800', text: 'Annulée' }
    }

    const config = statusConfig[status] || statusConfig.pending

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    )
  }

  const tabs = [
    { id: 'profile', name: 'Profil', icon: User },
    { id: 'orders', name: 'Commandes', icon: Package },
    { id: 'addresses', name: 'Adresses', icon: MapPin },
    { id: 'settings', name: 'Paramètres', icon: Settings }
  ]

  if (!user) {
    return <Loading />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Mon Profil</h1>
        <p className="text-gray-600">Gérez vos informations personnelles et vos préférences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="card-content">
              {/* Avatar et infos de base */}
              <div className="text-center mb-6">
                <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-gray-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">
                  {user.firstName} {user.lastName}
                </h3>
                <p className="text-sm text-gray-500">{user.email}</p>
                {user.role === 'admin' && (
                  <div className="mt-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      <Shield className="w-3 h-3 mr-1" />
                      Administrateur
                    </span>
                  </div>
                )}
              </div>

              {/* Navigation */}
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const IconComponent = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <IconComponent className="w-4 h-4 mr-3" />
                      {tab.name}
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>
        </div>

        {/* Contenu principal */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && (
            <div className="card">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <h2 className="card-title">Informations personnelles</h2>
                  {!editing ? (
                    <button
                      onClick={() => setEditing(true)}
                      className="btn btn-outline btn-sm flex items-center"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Modifier
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSave}
                        disabled={loading}
                        className="btn btn-primary btn-sm flex items-center"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Sauvegarder
                      </button>
                      <button
                        onClick={handleCancel}
                        className="btn btn-outline btn-sm flex items-center"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Annuler
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="card-content">
                {/* Photo de profil */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Photo de profil
                  </label>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Photo de profil"
                          className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
                          <User className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                    {editing && (
                      <div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                          id="profile-image"
                        />
                        <label
                          htmlFor="profile-image"
                          className="btn btn-outline btn-sm cursor-pointer"
                        >
                          <Upload className="w-4 h-4 mr-2" />
                          Changer la photo
                        </label>
                        <p className="text-xs text-gray-500 mt-1">
                          JPG, PNG ou GIF. Max 5MB.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Prénom
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className="input"
                      />
                    ) : (
                      <p className="text-gray-900">{user.firstName || 'Non renseigné'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className="input"
                      />
                    ) : (
                      <p className="text-gray-900">{user.lastName || 'Non renseigné'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 text-gray-400 mr-2" />
                      <p className="text-gray-900">{user.email}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Téléphone
                    </label>
                    {editing ? (
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="input"
                      />
                    ) : (
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 text-gray-400 mr-2" />
                        <p className="text-gray-900">{user.phone || 'Non renseigné'}</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date de naissance
                    </label>
                    {editing ? (
                      <input
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                        className="input"
                      />
                    ) : (
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                        <p className="text-gray-900">
                          {user.dateOfBirth ? formatDate(user.dateOfBirth) : 'Non renseigné'}
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Membre depuis
                    </label>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                      <p className="text-gray-900">{formatDate(user.createdAt)}</p>
                    </div>
                  </div>
                </div>

                {editing && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Préférences</h3>
                    <div className="space-y-4">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="newsletter"
                          checked={formData.preferences.newsletter}
                          onChange={(e) => handleInputChange('preferences.newsletter', e.target.checked)}
                          className="rounded"
                        />
                        <label htmlFor="newsletter" className="ml-2 text-sm text-gray-700">
                          Recevoir la newsletter
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="notifications"
                          checked={formData.preferences.notifications}
                          onChange={(e) => handleInputChange('preferences.notifications', e.target.checked)}
                          className="rounded"
                        />
                        <label htmlFor="notifications" className="ml-2 text-sm text-gray-700">
                          Recevoir les notifications
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Mes Commandes</h2>
              </div>
              <div className="card-content">
                {orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order._id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h3 className="font-medium text-gray-900">
                              Commande #{order.orderNumber || order._id.slice(-8)}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {formatDate(order.createdAt)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900">
                              {formatPrice(order.total)}
                            </p>
                            {getOrderStatusBadge(order.status)}
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          {order.items?.length || 0} article{(order.items?.length || 0) > 1 ? 's' : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune commande</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Vous n'avez pas encore passé de commande.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Mes Adresses</h2>
              </div>
              <div className="card-content">
                <div className="text-center py-8">
                  <MapPin className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune adresse</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Ajoutez une adresse pour faciliter vos commandes.
                  </p>
                  <button className="mt-4 btn btn-primary">
                    Ajouter une adresse
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Sécurité */}
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title flex items-center">
                    <Shield className="w-5 h-5 mr-2" />
                    Sécurité
                  </h2>
                </div>
                <div className="card-content">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Mot de passe</h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Mot de passe actuel
                          </label>
                          <div className="relative">
                            <input
                              type="password"
                              className="input pr-10"
                              placeholder="Entrez votre mot de passe actuel"
                            />
                            <button className="absolute inset-y-0 right-0 pr-3 flex items-center">
                              <EyeOff className="w-4 h-4 text-gray-400" />
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nouveau mot de passe
                          </label>
                          <input
                            type="password"
                            className="input"
                            placeholder="Entrez votre nouveau mot de passe"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Confirmer le nouveau mot de passe
                          </label>
                          <input
                            type="password"
                            className="input"
                            placeholder="Confirmez votre nouveau mot de passe"
                          />
                        </div>
                        <button className="btn btn-primary">
                          Changer le mot de passe
                        </button>
                      </div>
                    </div>

                    <div className="border-t pt-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Sessions actives</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">Session actuelle</p>
                            <p className="text-sm text-gray-500">Windows • Chrome • Paris, France</p>
                            <p className="text-xs text-gray-400">Dernière activité: maintenant</p>
                          </div>
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            Actuelle
                          </span>
                        </div>
                        <button className="btn btn-outline text-red-600 border-red-600 hover:bg-red-50">
                          Déconnecter tous les autres appareils
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Préférences */}
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title flex items-center">
                    <Settings className="w-5 h-5 mr-2" />
                    Préférences
                  </h2>
                </div>
                <div className="card-content">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Notifications</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <label className="text-sm font-medium text-gray-700">Newsletter</label>
                            <p className="text-sm text-gray-500">Recevoir les dernières actualités et offres</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={formData.preferences.newsletter}
                            onChange={(e) => handleInputChange('preferences.newsletter', e.target.checked)}
                            className="toggle"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <label className="text-sm font-medium text-gray-700">Notifications de commande</label>
                            <p className="text-sm text-gray-500">Recevoir des notifications sur vos commandes</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={formData.preferences.notifications}
                            onChange={(e) => handleInputChange('preferences.notifications', e.target.changed)}
                            className="toggle"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-200">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Zone de danger</h3>
                      <button className="btn btn-danger">
                        Supprimer mon compte
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile
