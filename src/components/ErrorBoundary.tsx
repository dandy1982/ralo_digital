import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'Ocurrió un inconveniente inesperado al cargar esta sección.';
    if (error.message.includes('permission-denied') || error.message.includes('PERMISSION_DENIED')) {
      readable = 'No tenés permisos suficientes para realizar esta acción.';
    } else if (error.message.includes('Quota exceeded')) {
      readable = 'Se alcanzó el límite diario de consultas de la base de datos.';
    }
    return { hasError: true, message: readable };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-dark-background text-dark-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-lg bg-dark-surface-container-low border border-error-container p-6 flex flex-col items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-error-container/40 text-on-error-container flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="font-headline text-xl font-bold text-dark-on-surface">
              Error de aplicación
            </h2>
            <p className="text-sm text-dark-on-surface-variant">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold hover:bg-dark-primary-container transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Recargar tienda
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
