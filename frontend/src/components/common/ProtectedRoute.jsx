import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Loading from './Loading'

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isLoading, user, isAdmin } = useAuth()
  const location = useLocation()

  // Afficher le loading pendant la vérification de l'authentification
  if (isLoading) {
    return <Loading fullScreen text="Vérification de l'authentification..." />
  }

  // Rediriger vers login si non authentifié
  if (!isAuthenticated) {
    return (
      <Navigate 
        to="/login" 
        state={{ from: location }} 
        replace 
      />
    )
  }

  // Vérifier les droits admin si requis
  if (requireAdmin && !isAdmin()) {
    return (
      <Navigate 
        to="/" 
        replace 
      />
    )
  }

  return children
}

export default ProtectedRoute
