import React from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

const ConversionChart = ({ data = [] }) => {
  // Formater les données pour le graphique
  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.date).toLocaleDateString('fr-FR', {
      month: 'short',
      day: 'numeric'
    }),
    conversionRate: Number(item.conversionRate) || 0
  }))

  // Tooltip personnalisé
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label}</p>
          <p className="text-sm text-blue-600">
            Taux de conversion: {data.conversionRate.toFixed(1)}%
          </p>
          <p className="text-sm text-gray-600">
            Commandes: {data.orders}
          </p>
          <p className="text-sm text-gray-600">
            Complétées: {data.completed}
          </p>
        </div>
      )
    }
    return null
  }

  if (formattedData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        Aucune donnée disponible
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={formattedData}>
        <defs>
          <linearGradient id="conversionGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis 
          dataKey="date" 
          stroke="#6b7280"
          fontSize={12}
        />
        <YAxis 
          stroke="#6b7280"
          fontSize={12}
          domain={[0, 100]}
          tickFormatter={(value) => `${value}%`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="conversionRate"
          stroke="#3b82f6"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#conversionGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default ConversionChart
