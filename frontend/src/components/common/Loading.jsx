import React from 'react'
import { clsx } from 'clsx'

const Loading = ({ 
  size = 'md', 
  color = 'primary', 
  text = '', 
  className = '',
  fullScreen = false 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }

  const colorClasses = {
    primary: 'border-primary-600',
    secondary: 'border-secondary-600',
    white: 'border-white',
    gray: 'border-gray-600',
  }

  const spinnerClasses = clsx(
    'spinner',
    sizeClasses[size],
    colorClasses[color],
    className
  )

  const containerClasses = clsx(
    'flex flex-col items-center justify-center gap-3',
    fullScreen && 'fixed inset-0 bg-white bg-opacity-80 z-50'
  )

  return (
    <div className={containerClasses}>
      <div className={spinnerClasses} />
      {text && (
        <p className="text-sm text-gray-600 animate-pulse">
          {text}
        </p>
      )}
    </div>
  )
}

export default Loading
