import React from 'react'

interface ErrorBoundaryProps {
  children: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Você pode logar o erro em um serviço externo aqui
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen text-center p-8">
          <h1 className="text-2xl font-bold mb-4">Ocorreu um erro inesperado</h1>
          <p className="text-muted-foreground mb-4">Por favor, tente recarregar a página ou voltar para a Home.</p>
          <pre className="bg-muted p-4 rounded text-xs text-destructive mb-4 max-w-xl mx-auto overflow-x-auto">
            {this.state.error?.message}
          </pre>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded" onClick={() => window.location.href = '/'}>
            Voltar para Home
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
