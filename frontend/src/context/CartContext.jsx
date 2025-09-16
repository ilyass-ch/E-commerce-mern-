import React, { createContext, useContext, useReducer, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

// État initial
const initialState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  isLoading: false,
  error: null,
}

// Actions
const CART_ACTIONS = {
  LOAD_CART_START: 'LOAD_CART_START',
  LOAD_CART_SUCCESS: 'LOAD_CART_SUCCESS',
  LOAD_CART_FAILURE: 'LOAD_CART_FAILURE',
  ADD_ITEM_START: 'ADD_ITEM_START',
  ADD_ITEM_SUCCESS: 'ADD_ITEM_SUCCESS',
  ADD_ITEM_FAILURE: 'ADD_ITEM_FAILURE',
  UPDATE_ITEM_START: 'UPDATE_ITEM_START',
  UPDATE_ITEM_SUCCESS: 'UPDATE_ITEM_SUCCESS',
  UPDATE_ITEM_FAILURE: 'UPDATE_ITEM_FAILURE',
  REMOVE_ITEM_START: 'REMOVE_ITEM_START',
  REMOVE_ITEM_SUCCESS: 'REMOVE_ITEM_SUCCESS',
  REMOVE_ITEM_FAILURE: 'REMOVE_ITEM_FAILURE',
  CLEAR_CART_START: 'CLEAR_CART_START',
  CLEAR_CART_SUCCESS: 'CLEAR_CART_SUCCESS',
  CLEAR_CART_FAILURE: 'CLEAR_CART_FAILURE',
  CLEAR_ERROR: 'CLEAR_ERROR',
}

// Reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.LOAD_CART_START:
    case CART_ACTIONS.ADD_ITEM_START:
    case CART_ACTIONS.UPDATE_ITEM_START:
    case CART_ACTIONS.REMOVE_ITEM_START:
    case CART_ACTIONS.CLEAR_CART_START:
      return {
        ...state,
        isLoading: true,
        error: null,
      }

    case CART_ACTIONS.LOAD_CART_SUCCESS:
    case CART_ACTIONS.ADD_ITEM_SUCCESS:
    case CART_ACTIONS.UPDATE_ITEM_SUCCESS:
    case CART_ACTIONS.REMOVE_ITEM_SUCCESS:
    case CART_ACTIONS.CLEAR_CART_SUCCESS:
      return {
        ...state,
        items: action.payload.items || [],
        totalItems: action.payload.totalItems || 0,
        totalPrice: action.payload.totalPrice || 0,
        isLoading: false,
        error: null,
      }

    case CART_ACTIONS.LOAD_CART_FAILURE:
    case CART_ACTIONS.ADD_ITEM_FAILURE:
    case CART_ACTIONS.UPDATE_ITEM_FAILURE:
    case CART_ACTIONS.REMOVE_ITEM_FAILURE:
    case CART_ACTIONS.CLEAR_CART_FAILURE:
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      }

    case CART_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      }

    default:
      return state
  }
}

// Contexte
const CartContext = createContext()

// Provider
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState)
  const { isAuthenticated } = useAuth()

  // Charger le panier quand l'utilisateur est connecté
  useEffect(() => {
    if (isAuthenticated) {
      loadCart()
    } else {
      // Réinitialiser le panier si l'utilisateur n'est pas connecté
      dispatch({
        type: CART_ACTIONS.CLEAR_CART_SUCCESS,
        payload: { items: [], totalItems: 0, totalPrice: 0 }
      })
    }
  }, [isAuthenticated])

  // Charger le panier
  const loadCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.LOAD_CART_START })
      const response = await api.get('/cart')

      dispatch({
        type: CART_ACTIONS.LOAD_CART_SUCCESS,
        payload: response.data.data.cart
      })
    } catch (error) {
      dispatch({
        type: CART_ACTIONS.LOAD_CART_FAILURE,
        payload: error.response?.data?.message || 'Erreur lors du chargement du panier'
      })
    }
  }

  // Ajouter un article au panier
  const addToCart = async (productId, quantity = 1) => {
    try {
      dispatch({ type: CART_ACTIONS.ADD_ITEM_START })

      const response = await api.post('/cart/items', {
        productId,
        quantity
      })

      dispatch({
        type: CART_ACTIONS.ADD_ITEM_SUCCESS,
        payload: response.data.data.cart
      })

      toast.success('Article ajouté au panier')
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur lors de l\'ajout au panier'
      dispatch({
        type: CART_ACTIONS.ADD_ITEM_FAILURE,
        payload: errorMessage
      })
      toast.error(errorMessage)
      throw error
    }
  }

  // Mettre à jour la quantité d'un article
  const updateCartItem = async (productId, quantity) => {
    try {
      dispatch({ type: CART_ACTIONS.UPDATE_ITEM_START })

      const response = await api.put(`/cart/items/${productId}`, {
        quantity
      })

      dispatch({
        type: CART_ACTIONS.UPDATE_ITEM_SUCCESS,
        payload: response.data.data.cart
      })

      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur lors de la mise à jour'
      dispatch({
        type: CART_ACTIONS.UPDATE_ITEM_FAILURE,
        payload: errorMessage
      })
      toast.error(errorMessage)
      throw error
    }
  }

  // Supprimer un article du panier
  const removeFromCart = async (productId) => {
    try {
      dispatch({ type: CART_ACTIONS.REMOVE_ITEM_START })

      const response = await api.delete(`/cart/items/${productId}`)

      dispatch({
        type: CART_ACTIONS.REMOVE_ITEM_SUCCESS,
        payload: response.data.data.cart
      })

      toast.success('Article supprimé du panier')
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur lors de la suppression'
      dispatch({
        type: CART_ACTIONS.REMOVE_ITEM_FAILURE,
        payload: errorMessage
      })
      toast.error(errorMessage)
      throw error
    }
  }

  // Vider le panier
  const clearCart = async () => {
    try {
      dispatch({ type: CART_ACTIONS.CLEAR_CART_START })

      const response = await api.delete('/cart')

      dispatch({
        type: CART_ACTIONS.CLEAR_CART_SUCCESS,
        payload: response.data.data.cart
      })

      toast.success('Panier vidé')
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur lors du vidage du panier'
      dispatch({
        type: CART_ACTIONS.CLEAR_CART_FAILURE,
        payload: errorMessage
      })
      toast.error(errorMessage)
      throw error
    }
  }

  // Obtenir la quantité d'un produit dans le panier
  const getItemQuantity = (productId) => {
    const item = state.items.find(item => item.product._id === productId)
    return item ? item.quantity : 0
  }

  // Vérifier si un produit est dans le panier
  const isInCart = (productId) => {
    return state.items.some(item => item.product._id === productId)
  }

  // Calculer le total d'un article
  const getItemTotal = (productId) => {
    const item = state.items.find(item => item.product._id === productId)
    return item ? item.price * item.quantity : 0
  }

  // Obtenir le prix total du panier
  const getTotalPrice = () => {
    return state.totalPrice || state.items.reduce((total, item) => {
      return total + (item.price * item.quantity)
    }, 0)
  }

  // Obtenir le nombre total d'articles
  const getTotalItems = () => {
    return state.totalItems || state.items.reduce((total, item) => {
      return total + item.quantity
    }, 0)
  }

  // Obtenir les articles du panier (alias pour compatibilité)
  const getCartItems = () => {
    return state.items
  }

  // Effacer les erreurs
  const clearError = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_ERROR })
  }

  // Valeurs du contexte
  const value = {
    ...state,
    cart: state.items, // Alias pour compatibilité
    loadCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getItemQuantity,
    isInCart,
    getItemTotal,
    getTotalPrice,
    getTotalItems,
    getCartItems,
    clearError,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

// Hook personnalisé
export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export default CartContext
