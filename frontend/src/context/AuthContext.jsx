import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { authService } from '../services/authService'
import toast from 'react-hot-toast'

// État initial
const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
}

// Actions
const AUTH_ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  REGISTER_START: 'REGISTER_START',
  REGISTER_SUCCESS: 'REGISTER_SUCCESS',
  REGISTER_FAILURE: 'REGISTER_FAILURE',
  LOAD_USER_START: 'LOAD_USER_START',
  LOAD_USER_SUCCESS: 'LOAD_USER_SUCCESS',
  LOAD_USER_FAILURE: 'LOAD_USER_FAILURE',
  UPDATE_USER: 'UPDATE_USER',
  CLEAR_ERROR: 'CLEAR_ERROR',
}

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
    case AUTH_ACTIONS.REGISTER_START:
    case AUTH_ACTIONS.LOAD_USER_START:
      return {
        ...state,
        isLoading: true,
        error: null,
      }

    case AUTH_ACTIONS.LOGIN_SUCCESS:
    case AUTH_ACTIONS.REGISTER_SUCCESS:
    case AUTH_ACTIONS.LOAD_USER_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      }

    case AUTH_ACTIONS.LOGIN_FAILURE:
    case AUTH_ACTIONS.REGISTER_FAILURE:
    case AUTH_ACTIONS.LOAD_USER_FAILURE:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      }

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      }

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      }

    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      }

    default:
      return state
  }
}

// Contexte
const AuthContext = createContext()

// Provider
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Charger l'utilisateur au démarrage
  useEffect(() => {
    loadUser()
  }, [])

  // Charger l'utilisateur depuis le token
  const loadUser = async () => {
    const token = localStorage.getItem('accessToken')
    
    if (!token) {
      dispatch({ type: AUTH_ACTIONS.LOAD_USER_FAILURE, payload: 'No token found' })
      return
    }

    try {
      dispatch({ type: AUTH_ACTIONS.LOAD_USER_START })
      const response = await authService.getProfile()
      
      dispatch({
        type: AUTH_ACTIONS.LOAD_USER_SUCCESS,
        payload: { user: response.data.user }
      })
    } catch (error) {
      dispatch({
        type: AUTH_ACTIONS.LOAD_USER_FAILURE,
        payload: error.response?.data?.message || 'Failed to load user'
      })
      // Nettoyer les tokens invalides
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    }
  }

  // Connexion
  const login = async (credentials) => {
    try {
      dispatch({ type: AUTH_ACTIONS.LOGIN_START })
      
      const response = await authService.login(credentials)
      const { user, accessToken, refreshToken } = response.data

      // Stocker les tokens
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: { user }
      })

      toast.success('Connexion réussie !')
      return response
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur de connexion'
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: errorMessage
      })
      throw error
    }
  }

  // Inscription
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.REGISTER_START })
      
      const response = await authService.register(userData)
      const { user, accessToken, refreshToken } = response.data

      // Stocker les tokens
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)

      dispatch({
        type: AUTH_ACTIONS.REGISTER_SUCCESS,
        payload: { user }
      })

      toast.success('Inscription réussie !')
      return response
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erreur d\'inscription'
      dispatch({
        type: AUTH_ACTIONS.REGISTER_FAILURE,
        payload: errorMessage
      })
      throw error
    }
  }

  // Déconnexion
  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        await authService.logout(refreshToken)
      }
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error)
    } finally {
      // Nettoyer les tokens et l'état
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      dispatch({ type: AUTH_ACTIONS.LOGOUT })
      toast.success('Déconnexion réussie')
    }
  }

  // Déconnexion de tous les appareils
  const logoutAll = async () => {
    try {
      await authService.logoutAll()
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      dispatch({ type: AUTH_ACTIONS.LOGOUT })
      toast.success('Déconnexion de tous les appareils réussie')
    } catch (error) {
      toast.error('Erreur lors de la déconnexion')
      throw error
    }
  }

  // Mettre à jour l'utilisateur
  const updateUser = async (userData) => {
    try {
      const response = await authService.updateProfile(state.user._id, userData)
      dispatch({
        type: AUTH_ACTIONS.UPDATE_USER,
        payload: response.data.user
      })
      toast.success('Profil mis à jour avec succès')
      return response
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du profil')
      throw error
    }
  }

  // Effacer les erreurs
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR })
  }

  // Vérifier si l'utilisateur est admin
  const isAdmin = () => {
    return state.user?.role === 'admin'
  }

  // Valeurs du contexte
  const value = {
    ...state,
    login,
    register,
    logout,
    logoutAll,
    updateUser,
    clearError,
    loadUser,
    isAdmin,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook personnalisé
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
