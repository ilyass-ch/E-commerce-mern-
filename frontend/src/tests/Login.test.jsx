import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Login from '../pages/Login'
import { AuthProvider } from '../context/AuthContext'

// Mock du module API
vi.mock('../services/api', () => ({
  apiRequest: {
    post: vi.fn()
  }
}))

// Composant wrapper pour les tests
const TestWrapper = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  })

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          {children}
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

describe('Login Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders login form correctly', () => {
    render(
      <TestWrapper>
        <Login />
      </TestWrapper>
    )

    // Vérifier la présence des éléments
    expect(screen.getByText('Connexion à votre compte')).toBeInTheDocument()
    expect(screen.getByLabelText(/adresse email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/mot de passe/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /se connecter/i })).toBeInTheDocument()
    expect(screen.getByText(/créez un nouveau compte/i)).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    render(
      <TestWrapper>
        <Login />
      </TestWrapper>
    )

    const submitButton = screen.getByRole('button', { name: /se connecter/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/l'email est requis/i)).toBeInTheDocument()
      expect(screen.getByText(/le mot de passe est requis/i)).toBeInTheDocument()
    })
  })

  it('shows validation error for invalid email format', async () => {
    render(
      <TestWrapper>
        <Login />
      </TestWrapper>
    )

    const emailInput = screen.getByLabelText(/adresse email/i)
    const submitButton = screen.getByRole('button', { name: /se connecter/i })

    fireEvent.change(emailInput, { target: { value: 'invalid-email' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/format d'email invalide/i)).toBeInTheDocument()
    })
  })

  it('toggles password visibility', () => {
    render(
      <TestWrapper>
        <Login />
      </TestWrapper>
    )

    const passwordInput = screen.getByLabelText(/mot de passe/i)
    const toggleButton = screen.getByRole('button', { name: '' }) // Bouton sans texte

    // Initialement, le mot de passe est masqué
    expect(passwordInput.type).toBe('password')

    // Cliquer pour afficher
    fireEvent.click(toggleButton)
    expect(passwordInput.type).toBe('text')

    // Cliquer pour masquer
    fireEvent.click(toggleButton)
    expect(passwordInput.type).toBe('password')
  })

  it('submits form with valid data', async () => {
    const mockLogin = vi.fn().mockResolvedValue({})
    
    // Mock du contexte d'authentification
    vi.mock('../context/AuthContext', () => ({
      useAuth: () => ({
        login: mockLogin,
        isLoading: false
      })
    }))

    render(
      <TestWrapper>
        <Login />
      </TestWrapper>
    )

    const emailInput = screen.getByLabelText(/adresse email/i)
    const passwordInput = screen.getByLabelText(/mot de passe/i)
    const submitButton = screen.getByRole('button', { name: /se connecter/i })

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    fireEvent.change(passwordInput, { target: { value: 'Test123!' } })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'Test123!'
      })
    })
  })

  it('shows loading state during submission', async () => {
    // Mock du contexte avec loading
    vi.mock('../context/AuthContext', () => ({
      useAuth: () => ({
        login: vi.fn().mockImplementation(() => new Promise(() => {})), // Promise qui ne se résout jamais
        isLoading: true
      })
    }))

    render(
      <TestWrapper>
        <Login />
      </TestWrapper>
    )

    const submitButton = screen.getByRole('button', { name: /se connecter/i })
    expect(submitButton).toBeDisabled()
  })

  it('has link to registration page', () => {
    render(
      <TestWrapper>
        <Login />
      </TestWrapper>
    )

    const registerLinks = screen.getAllByText(/créez un nouveau compte/i)
    expect(registerLinks[0].closest('a')).toHaveAttribute('href', '/register')
  })

  it('has link to forgot password page', () => {
    render(
      <TestWrapper>
        <Login />
      </TestWrapper>
    )

    const forgotPasswordLink = screen.getByText(/mot de passe oublié/i)
    expect(forgotPasswordLink.closest('a')).toHaveAttribute('href', '/forgot-password')
  })

  it('handles remember me checkbox', () => {
    render(
      <TestWrapper>
        <Login />
      </TestWrapper>
    )

    const rememberCheckbox = screen.getByLabelText(/se souvenir de moi/i)
    expect(rememberCheckbox).not.toBeChecked()

    fireEvent.click(rememberCheckbox)
    expect(rememberCheckbox).toBeChecked()
  })
})
