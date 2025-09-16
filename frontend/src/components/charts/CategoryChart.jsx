import React from 'react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts'

const CategoryChart = ({ data = [] }) => {
  // Couleurs pour les segments
  const COLORS = [
    '#3b82f6', // blue
    '#10b981', // green
    '#f59e0b', // yellow
    '#ef4444', // red
    '#8b5cf6', // purple
    '#06b6d4', // cyan
    '#f97316', // orange
    '#84cc16', // lime
  ]

  // Formater les données pour le graphique
  const formattedData = data.map((item, index) => ({
    name: item.name,
    value: Number(item.totalSales) || 0,
    quantity: item.totalQuantity || 0,
    color: COLORS[index % COLORS.length]
  }))

  // Tooltip personnalisé
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            Ventes: {data.value.toLocaleString('fr-FR')}€
          </p>
          <p className="text-sm text-gray-600">
            Quantité: {data.quantity}
          </p>
        </div>
      )
    }
    return null
  }

  // Fonction pour le rendu des labels
  const renderLabel = (entry) => {
    const percent = ((entry.value / data.reduce((sum, item) => sum + item.totalSales, 0)) * 100).toFixed(1)
    return `${percent}%`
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
      <PieChart>
        <Pie
          data={formattedData}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={renderLabel}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {formattedData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend 
          verticalAlign="bottom" 
          height={36}
          formatter={(value, entry) => (
            <span style={{ color: entry.color }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

export default CategoryChart
