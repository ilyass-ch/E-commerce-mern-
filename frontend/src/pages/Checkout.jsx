import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  CheckCircle,
  Info
} from 'lucide-react';
import {
  getAvailablePaymentMethods,
  getPaymentFee,
  getPaymentMessage
} from '../utils/paymentMethods';
import api from '../services/api';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, getTotalPrice, clearCart } = useCart();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    // Informations de livraison
    shippingAddress: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: '',
      address: '',
      city: '',
      postalCode: '',
      country: 'France'
    },
    // Informations de facturation
    billingAddress: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: '',
      address: '',
      city: '',
      postalCode: '',
      country: 'France'
    },
    sameAsShipping: true,
    paymentMethod: 'credit_card',
    notes: ''
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleCheckboxChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Si "même adresse que livraison" est coché, copier l'adresse
    if (field === 'sameAsShipping' && value) {
      setFormData(prev => ({
        ...prev,
        billingAddress: { ...prev.shippingAddress }
      }));
    }
  };

  const validateForm = () => {
    const { shippingAddress, billingAddress } = formData;

    // Validation de l'adresse de livraison
    const requiredShippingFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'postalCode'];
    for (const field of requiredShippingFields) {
      if (!shippingAddress[field]) {
        setError(`Le champ ${field} de l'adresse de livraison est requis`);
        return false;
      }
    }

    // Validation de l'adresse de facturation si différente
    if (!formData.sameAsShipping) {
      const requiredBillingFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'postalCode'];
      for (const field of requiredBillingFields) {
        if (!billingAddress[field]) {
          setError(`Le champ ${field} de l'adresse de facturation est requis`);
          return false;
        }
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Préparer les données de la commande
      const orderData = {
        items: cart.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
          price: item.product.price
        })),
        shippingAddress: formData.shippingAddress,
        billingAddress: formData.sameAsShipping ? formData.shippingAddress : formData.billingAddress,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes
      };

      // Créer la commande
      const response = await api.post('/orders', orderData);
      const order = response.data.data.order;

      // Vider le panier
      clearCart();

      // Rediriger vers la page de confirmation
      navigate(`/orders/${order._id}`, {
        state: { orderCreated: true }
      });

    } catch (error) {
      console.error('Erreur lors de la création de la commande:', error);
      setError(error.response?.data?.message || 'Erreur lors de la création de la commande');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Votre panier est vide
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Ajoutez des produits à votre panier pour procéder au checkout
          </p>
          <button
            onClick={() => navigate('/products')}
            className="btn btn-primary"
          >
            Voir nos produits
          </button>
        </div>
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const shippingCost = subtotal > 50 ? 0 : 5.99;
  const paymentFee = getPaymentFee(formData.paymentMethod);
  const total = subtotal + shippingCost + paymentFee;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Finaliser la commande</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulaire de commande */}
        <div className="lg:col-span-2 space-y-8">
          {/* Adresse de livraison */}
          <div className="bg-white p-6 rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Adresse de livraison</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prénom *
                </label>
                <input
                  type="text"
                  required
                  value={formData.shippingAddress.firstName}
                  onChange={(e) => handleInputChange('shippingAddress', 'firstName', e.target.value)}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom *
                </label>
                <input
                  type="text"
                  required
                  value={formData.shippingAddress.lastName}
                  onChange={(e) => handleInputChange('shippingAddress', 'lastName', e.target.value)}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.shippingAddress.email}
                  onChange={(e) => handleInputChange('shippingAddress', 'email', e.target.value)}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Téléphone *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.shippingAddress.phone}
                  onChange={(e) => handleInputChange('shippingAddress', 'phone', e.target.value)}
                  className="input w-full"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Adresse *
                </label>
                <input
                  type="text"
                  required
                  value={formData.shippingAddress.address}
                  onChange={(e) => handleInputChange('shippingAddress', 'address', e.target.value)}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ville *
                </label>
                <input
                  type="text"
                  required
                  value={formData.shippingAddress.city}
                  onChange={(e) => handleInputChange('shippingAddress', 'city', e.target.value)}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Code postal *
                </label>
                <input
                  type="text"
                  required
                  value={formData.shippingAddress.postalCode}
                  onChange={(e) => handleInputChange('shippingAddress', 'postalCode', e.target.value)}
                  className="input w-full"
                />
              </div>
            </div>
          </div>

          {/* Adresse de facturation */}
          <div className="bg-white p-6 rounded-lg border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Adresse de facturation</h2>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.sameAsShipping}
                  onChange={(e) => handleCheckboxChange('sameAsShipping', e.target.checked)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 mr-2"
                />
                <span className="text-sm">Identique à l'adresse de livraison</span>
              </label>
            </div>

            {!formData.sameAsShipping && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prénom *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.billingAddress.firstName}
                    onChange={(e) => handleInputChange('billingAddress', 'firstName', e.target.value)}
                    className="input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.billingAddress.lastName}
                    onChange={(e) => handleInputChange('billingAddress', 'lastName', e.target.value)}
                    className="input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.billingAddress.email}
                    onChange={(e) => handleInputChange('billingAddress', 'email', e.target.value)}
                    className="input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Téléphone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.billingAddress.phone}
                    onChange={(e) => handleInputChange('billingAddress', 'phone', e.target.value)}
                    className="input w-full"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Adresse *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.billingAddress.address}
                    onChange={(e) => handleInputChange('billingAddress', 'address', e.target.value)}
                    className="input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ville *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.billingAddress.city}
                    onChange={(e) => handleInputChange('billingAddress', 'city', e.target.value)}
                    className="input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Code postal *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.billingAddress.postalCode}
                    onChange={(e) => handleInputChange('billingAddress', 'postalCode', e.target.value)}
                    className="input w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Méthode de paiement */}
          <div className="bg-white p-6 rounded-lg border">
            <h2 className="text-xl font-semibold mb-6 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-green-600" />
              Méthode de paiement
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getAvailablePaymentMethods().map((method) => {
                const IconComponent = method.icon;
                const isSelected = formData.paymentMethod === method.id;
                const borderColor = method.id === 'cash_on_delivery' ? 'orange' : 'blue';

                return (
                  <label
                    key={method.id}
                    className={`relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? `border-${borderColor}-500 bg-${borderColor}-50`
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={isSelected}
                      onChange={(e) => setFormData(prev => ({ ...prev, paymentMethod: e.target.value }))}
                      className="sr-only"
                    />
                    <div className="flex items-center w-full">
                      <IconComponent className={`w-6 h-6 text-${method.color}-600 mr-3`} />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{method.name}</div>
                        <div className="text-sm text-gray-500">{method.description}</div>
                      </div>
                      {isSelected && (
                        <CheckCircle className={`w-5 h-5 text-${borderColor}-600`} />
                      )}
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Informations supplémentaires selon le mode de paiement */}
            {(() => {
              const message = getPaymentMessage(formData.paymentMethod);
              if (!message) return null;

              const colorMap = {
                info: { bg: 'orange-50', border: 'orange-200', text: 'orange-800', icon: 'orange-600' },
                success: { bg: 'green-50', border: 'green-200', text: 'green-800', icon: 'green-600' }
              };

              const colors = colorMap[message.type] || colorMap.info;
              const IconComponent = message.type === 'success' ? CheckCircle : Info;

              return (
                <div className={`mt-4 p-4 bg-${colors.bg} border border-${colors.border} rounded-lg`}>
                  <div className="flex items-start">
                    <IconComponent className={`w-5 h-5 text-${colors.icon} mr-2 mt-0.5`} />
                    <div className={`text-sm text-${colors.text}`}>
                      <p className="font-semibold mb-1">{message.title}</p>
                      {Array.isArray(message.content) ? (
                        <ul className="list-disc list-inside space-y-1">
                          {message.content.map((item, index) => (
                            <li key={index}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>{message.content}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Notes */}
          <div className="bg-white p-6 rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Notes de commande (optionnel)</h2>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Instructions spéciales pour la livraison..."
              rows={3}
              className="input w-full"
            />
          </div>
        </div>

        {/* Résumé de commande */}
        <div className="lg:col-span-1">
          <div className="bg-gray-50 p-6 rounded-lg sticky top-4">
            <h2 className="text-xl font-semibold mb-4">Résumé de commande</h2>

            {/* Articles */}
            <div className="space-y-3 mb-4">
              {cart.map((item) => (
                <div key={item.product._id} className="flex justify-between text-sm">
                  <span>{item.product.name} × {item.quantity}</span>
                  <span>{formatPrice(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <hr className="border-gray-200 mb-4" />

            {/* Totaux */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span>Sous-total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Livraison</span>
                <span>
                  {shippingCost === 0 ? (
                    <span className="text-green-600">Gratuite</span>
                  ) : (
                    formatPrice(shippingCost)
                  )}
                </span>
              </div>
              {paymentFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-orange-600">
                    {formData.paymentMethod === 'cash_on_delivery'
                      ? 'Frais paiement à la livraison'
                      : 'Frais de paiement'
                    }
                  </span>
                  <span className="text-orange-600">{formatPrice(paymentFee)}</span>
                </div>
              )}
              <hr className="border-gray-200" />
              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(total)}</span>
              </div>
            </div>

            {/* Erreur */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}

            {/* Bouton de commande */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
            >
              {loading ? 'Traitement...' : `Passer commande - ${formatPrice(total)}`}
            </button>

            {/* Informations de sécurité */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                <span>Paiement 100% sécurisé</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
