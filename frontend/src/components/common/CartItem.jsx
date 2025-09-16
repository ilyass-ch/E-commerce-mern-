import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };

  const getImageSrc = (product) => {
    if (product.images && product.images.length > 0) {
      const primaryImage = product.images.find(img => img.isPrimary) || product.images[0];
      return primaryImage.data || primaryImage.url || '/placeholder-image.jpg';
    }
    return '/placeholder-image.jpg';
  };

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(item.product._id);
    } else {
      updateQuantity(item.product._id, newQuantity);
    }
  };

  const totalPrice = item.product.price * item.quantity;

  return (
    <div className="flex items-center space-x-4 p-4 bg-white rounded-lg border hover:shadow-md transition-shadow">
      {/* Image du produit */}
      <Link to={`/products/${item.product._id}`} className="flex-shrink-0">
        <img
          src={getImageSrc(item.product)}
          alt={item.product.name}
          className="w-20 h-20 object-cover rounded-md"
          onError={(e) => {
            e.target.src = '/placeholder-image.jpg';
          }}
        />
      </Link>

      {/* Informations du produit */}
      <div className="flex-1 min-w-0">
        <Link 
          to={`/products/${item.product._id}`}
          className="text-lg font-medium text-gray-900 hover:text-primary-600 transition-colors"
        >
          {item.product.name}
        </Link>
        
        {item.product.description && (
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
            {item.product.description}
          </p>
        )}

        <div className="flex items-center mt-2 space-x-4">
          <span className="text-lg font-semibold text-primary-600">
            {formatPrice(item.product.price)}
          </span>
          
          {item.product.stock && (
            <span className={`text-sm px-2 py-1 rounded ${
              item.product.stock.quantity > 0 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {item.product.stock.quantity > 0 
                ? `${item.product.stock.quantity} en stock` 
                : 'Rupture de stock'
              }
            </span>
          )}
        </div>
      </div>

      {/* Contrôles de quantité */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => handleQuantityChange(item.quantity - 1)}
          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
          disabled={item.quantity <= 1}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
        
        <input
          type="number"
          min="1"
          max={item.product.stock?.quantity || 999}
          value={item.quantity}
          onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
          className="w-16 text-center border border-gray-300 rounded px-2 py-1"
        />
        
        <button
          onClick={() => handleQuantityChange(item.quantity + 1)}
          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
          disabled={item.product.stock && item.quantity >= item.product.stock.quantity}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
      </div>

      {/* Prix total et suppression */}
      <div className="flex flex-col items-end space-y-2">
        <span className="text-lg font-bold text-gray-900">
          {formatPrice(totalPrice)}
        </span>
        
        <button
          onClick={() => removeFromCart(item.product._id)}
          className="text-red-600 hover:text-red-700 transition-colors"
          title="Supprimer du panier"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default CartItem;
