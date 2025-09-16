import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Truck, Shield, ArrowLeft, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartItem from '../components/common/CartItem';
import toast from 'react-hot-toast';

const Cart = () => {
  const { cart, getTotalPrice, getTotalItems, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isClearing, setIsClearing] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };

  const handleCheckout = () => {
    if (!user) {
      // Rediriger vers la page de connexion avec retour vers checkout
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  const handleClearCart = async () => {
    if (window.confirm('Êtes-vous sûr de vouloir vider votre panier ?')) {
      setIsClearing(true);
      try {
        clearCart();
        toast.success('Panier vidé avec succès');
      } catch (error) {
        toast.error('Erreur lors de la suppression');
      } finally {
        setIsClearing(false);
      }
    }
  };

  const totalPrice = getTotalPrice();
  const totalItems = getTotalItems();
  const shippingCost = totalPrice > 50 ? 0 : 5.99;
  const finalTotal = totalPrice + shippingCost;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <ShoppingBag className="mx-auto h-24 w-24 text-gray-400" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Votre panier est vide
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Découvrez nos produits et ajoutez-les à votre panier
          </p>
          <Link
            to="/products"
            className="btn btn-primary btn-lg flex items-center justify-center mx-auto w-fit"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Voir nos produits
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Mon Panier
        </h1>
        <p className="text-gray-600">
          {totalItems} article{totalItems > 1 ? 's' : ''} dans votre panier
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Liste des articles */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {cart.map((item) => (
              <CartItem key={item.product._id} item={item} />
            ))}
          </div>

          {/* Actions du panier */}
          <div className="mt-6 flex flex-col sm:flex-row gap-4">
            <Link
              to="/products"
              className="btn btn-outline flex-1 flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Continuer mes achats
            </Link>
            <button
              onClick={handleClearCart}
              disabled={isClearing}
              className="btn btn-ghost text-red-600 hover:bg-red-50 flex items-center justify-center"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {isClearing ? 'Suppression...' : 'Vider le panier'}
            </button>
          </div>
        </div>

        {/* Résumé de la commande */}
        <div className="lg:col-span-1">
          <div className="bg-gray-50 rounded-lg p-6 sticky top-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Résumé de la commande
            </h2>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Sous-total ({totalItems} articles)</span>
                <span className="font-medium">{formatPrice(totalPrice)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Livraison</span>
                <span className="font-medium">
                  {shippingCost === 0 ? (
                    <span className="text-green-600">Gratuite</span>
                  ) : (
                    formatPrice(shippingCost)
                  )}
                </span>
              </div>

              {shippingCost > 0 && (
                <p className="text-sm text-gray-500">
                  Livraison gratuite à partir de 50€
                </p>
              )}

              <hr className="border-gray-200" />

              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(finalTotal)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="btn btn-primary w-full mb-4"
            >
              Procéder au paiement
            </button>

            {!user && (
              <p className="text-sm text-gray-600 text-center">
                <Link to="/login" className="text-primary-600 hover:text-primary-700">
                  Connectez-vous
                </Link>
                {' '}pour un checkout plus rapide
              </p>
            )}

            {/* Informations de sécurité */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Shield className="w-4 h-4 text-green-600" />
                <span>Paiement sécurisé</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600 mt-2">
                <Truck className="w-4 h-4 text-green-600" />
                <span>Livraison rapide et retours gratuits</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600 mt-2">
                <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Garantie satisfaction 30 jours</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
