import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Package,
  Users,
  ShoppingCart,
  TrendingUp,
  Home,
  CreditCard,
  Bell,
  ChevronRight,
  Sparkles,
  ChevronLeft
} from 'lucide-react'
import { clsx } from 'clsx'

const AdminSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const location = useLocation()

  const menuItems = [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: Home,
      current: location.pathname === '/admin',
      badge: null,
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      name: 'Produits',
      href: '/admin/products',
      icon: Package,
      current: location.pathname === '/admin/products',
      badge: '45',
      gradient: 'from-green-500 to-green-600'
    },
    {
      name: 'Utilisateurs',
      href: '/admin/users',
      icon: Users,
      current: location.pathname === '/admin/users',
      badge: '89',
      gradient: 'from-purple-500 to-purple-600'
    },
    {
      name: 'Commandes',
      href: '/admin/orders',
      icon: ShoppingCart,
      current: location.pathname === '/admin/orders',
      badge: '12',
      gradient: 'from-orange-500 to-orange-600'
    },
    {
      name: 'Analytics',
      href: '/admin/analytics',
      icon: TrendingUp,
      current: location.pathname === '/admin/analytics',
      badge: null,
      gradient: 'from-pink-500 to-pink-600'
    },
    {
      name: 'Paiements',
      href: '/admin/payments',
      icon: CreditCard,
      current: location.pathname === '/admin/payments',
      badge: 'NEW',
      gradient: 'from-indigo-500 to-indigo-600'
    },
  ]

  return (
    <div className={`flex flex-col bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 shadow-2xl border-r border-slate-700/50 transition-all duration-300 ${
      isCollapsed ? 'w-20' : 'w-72'
    }`}>
      {/* Logo Premium avec bouton toggle */}
      <div className="relative h-20 px-6 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20"></div>
        <div className="relative flex items-center justify-between h-full">
          {!isCollapsed && (
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="absolute inset-0 bg-white/20 rounded-xl blur-sm"></div>
                <div className="relative p-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
              </div>
              <div>
                <span className="text-2xl font-bold text-white tracking-tight">Admin</span>
                <div className="text-xs text-blue-200 font-medium">Dashboard Pro</div>
              </div>
            </div>
          )}
          {isCollapsed && (
            <div className="flex justify-center w-full">
              <div className="relative">
                <div className="absolute inset-0 bg-white/20 rounded-xl blur-sm"></div>
                <div className="relative p-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )}

          {/* Bouton Toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors duration-200 backdrop-blur-sm border border-white/20"
            title={isCollapsed ? 'Étendre le menu' : 'Réduire le menu'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-white" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-white" />
            )}
          </button>
        </div>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-slate-700/50">
        {!isCollapsed ? (
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-white">AD</span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-800"></div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">Admin User</p>
              <p className="text-xs text-slate-400 truncate">admin@example.com</p>
            </div>
            <Bell className="w-4 h-4 text-slate-400 hover:text-white transition-colors cursor-pointer" />
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white">AD</span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-800"></div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Premium */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            to={item.href}
            className={clsx(
              'group relative flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 transform hover:scale-105',
              item.current
                ? 'bg-gradient-to-r from-blue-600/90 to-indigo-600/90 text-white shadow-lg shadow-blue-500/25 border border-blue-500/30'
                : 'text-slate-300 hover:bg-slate-800/50 hover:text-white border border-transparent hover:border-slate-700/50'
            )}
            title={isCollapsed ? item.name : ''}
          >
            {!isCollapsed ? (
              <>
                <div className="flex items-center space-x-3">
                  <div className={clsx(
                    'p-2 rounded-lg transition-all duration-300',
                    item.current
                      ? 'bg-white/20 shadow-lg'
                      : `bg-gradient-to-br ${item.gradient} opacity-80 group-hover:opacity-100`
                  )}>
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-medium">{item.name}</span>
                </div>

                <div className="flex items-center space-x-2">
                  {item.badge && (
                    <span className={clsx(
                      'px-2 py-1 text-xs font-bold rounded-full',
                      item.badge === 'NEW'
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white animate-pulse'
                        : 'bg-slate-700 text-slate-300'
                    )}>
                      {item.badge}
                    </span>
                  )}
                  {item.current && (
                    <ChevronRight className="w-4 h-4 text-white/70" />
                  )}
                </div>
              </>
            ) : (
              <div className="flex justify-center w-full relative">
                <div className={clsx(
                  'p-2 rounded-lg transition-all duration-300',
                  item.current
                    ? 'bg-white/20 shadow-lg'
                    : `bg-gradient-to-br ${item.gradient} opacity-80 group-hover:opacity-100`
                )}>
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                {item.badge && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                )}
              </div>
            )}

            {item.current && (
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-indigo-600/20 rounded-xl blur-sm -z-10"></div>
            )}
          </Link>
        ))}
      </nav>

    </div>
  )
}

export default AdminSidebar
