import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import SalesChart from '../components/charts/SalesChart'

// Mock de Recharts
vi.mock('recharts', () => ({
  LineChart: ({ children, data }) => (
    <div data-testid="line-chart" data-chart-data={JSON.stringify(data)}>
      {children}
    </div>
  ),
  BarChart: ({ children, data }) => (
    <div data-testid="bar-chart" data-chart-data={JSON.stringify(data)}>
      {children}
    </div>
  ),
  Line: ({ dataKey, name }) => (
    <div data-testid="line" data-key={dataKey} data-name={name} />
  ),
  Bar: ({ dataKey, name }) => (
    <div data-testid="bar" data-key={dataKey} data-name={name} />
  ),
  XAxis: ({ dataKey }) => <div data-testid="x-axis" data-key={dataKey} />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="grid" />,
  Tooltip: ({ content }) => <div data-testid="tooltip" />,
  ResponsiveContainer: ({ children }) => (
    <div data-testid="responsive-container">{children}</div>
  )
}))

describe('SalesChart Component', () => {
  const mockData = [
    {
      date: '2024-01-01',
      sales: 1500,
      orders: 25
    },
    {
      date: '2024-01-02',
      sales: 2000,
      orders: 30
    },
    {
      date: '2024-01-03',
      sales: 1800,
      orders: 28
    }
  ]

  it('renders line chart by default', () => {
    render(<SalesChart data={mockData} />)

    expect(screen.getByTestId('line-chart')).toBeInTheDocument()
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    expect(screen.getByTestId('x-axis')).toBeInTheDocument()
    expect(screen.getByTestId('y-axis')).toBeInTheDocument()
    expect(screen.getByTestId('grid')).toBeInTheDocument()
    expect(screen.getByTestId('tooltip')).toBeInTheDocument()
  })

  it('renders bar chart when type is bar', () => {
    render(<SalesChart data={mockData} type="bar" />)

    expect(screen.getByTestId('bar-chart')).toBeInTheDocument()
    expect(screen.getByTestId('bar')).toBeInTheDocument()
  })

  it('renders line chart elements for line type', () => {
    render(<SalesChart data={mockData} type="line" />)

    const lines = screen.getAllByTestId('line')
    expect(lines).toHaveLength(2) // Une ligne pour sales, une pour orders
    
    expect(lines[0]).toHaveAttribute('data-key', 'sales')
    expect(lines[0]).toHaveAttribute('data-name', 'Ventes')
    expect(lines[1]).toHaveAttribute('data-key', 'orders')
    expect(lines[1]).toHaveAttribute('data-name', 'Commandes')
  })

  it('formats data correctly', () => {
    render(<SalesChart data={mockData} />)

    const chart = screen.getByTestId('line-chart')
    const chartData = JSON.parse(chart.getAttribute('data-chart-data'))

    expect(chartData).toHaveLength(3)
    expect(chartData[0]).toEqual({
      date: '1 janv.',
      sales: 1500,
      orders: 25
    })
  })

  it('shows no data message when data is empty', () => {
    render(<SalesChart data={[]} />)

    expect(screen.getByText('Aucune donnée disponible')).toBeInTheDocument()
    expect(screen.queryByTestId('line-chart')).not.toBeInTheDocument()
  })

  it('handles missing data gracefully', () => {
    const incompleteData = [
      {
        date: '2024-01-01',
        sales: 1500
        // orders manquant
      },
      {
        date: '2024-01-02',
        // sales manquant
        orders: 30
      }
    ]

    render(<SalesChart data={incompleteData} />)

    const chart = screen.getByTestId('line-chart')
    const chartData = JSON.parse(chart.getAttribute('data-chart-data'))

    expect(chartData[0].sales).toBe(1500)
    expect(chartData[0].orders).toBe(0) // Valeur par défaut
    expect(chartData[1].sales).toBe(0) // Valeur par défaut
    expect(chartData[1].orders).toBe(30)
  })

  it('uses default empty array when no data prop provided', () => {
    render(<SalesChart />)

    expect(screen.getByText('Aucune donnée disponible')).toBeInTheDocument()
  })

  it('sets correct data key for x-axis', () => {
    render(<SalesChart data={mockData} />)

    const xAxis = screen.getByTestId('x-axis')
    expect(xAxis).toHaveAttribute('data-key', 'date')
  })
})
