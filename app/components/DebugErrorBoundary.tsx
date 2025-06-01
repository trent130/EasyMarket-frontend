'use client';

import React from 'react';

interface DebugErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

interface DebugErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; errorInfo: React.ErrorInfo }>;
}

export class DebugErrorBoundary extends React.Component<
  DebugErrorBoundaryProps,
  DebugErrorBoundaryState
> {
  constructor(props: DebugErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<DebugErrorBoundaryState> {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('DebugErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  override render() {
    if (this.state.hasError) {
      const { error, errorInfo } = this.state;
      
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={error!} errorInfo={errorInfo!} />;
      }

      return (
        <div className="error-boundary-debug p-8 bg-red-50 border border-red-200 rounded-lg">
          <h2 className="text-xl font-bold text-red-800 mb-4">Something went wrong!</h2>
          
          <div className="mb-4">
            <h3 className="font-semibold text-red-700">Error:</h3>
            <pre className="bg-red-100 p-2 rounded text-sm overflow-auto">
              {error?.toString()}
            </pre>
          </div>

          {error?.stack && (
            <div className="mb-4">
              <h3 className="font-semibold text-red-700">Stack Trace:</h3>
              <pre className="bg-red-100 p-2 rounded text-xs overflow-auto max-h-40">
                {error.stack}
              </pre>
            </div>
          )}

          {errorInfo?.componentStack && (
            <div className="mb-4">
              <h3 className="font-semibold text-red-700">Component Stack:</h3>
              <pre className="bg-red-100 p-2 rounded text-xs overflow-auto max-h-40">
                {errorInfo.componentStack}
              </pre>
            </div>
          )}

          <button
            onClick={() => window.location.reload()}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook version for functional components
export const useErrorHandler = () => {
  return (error: Error, errorInfo?: React.ErrorInfo) => {
    console.error('Error caught by useErrorHandler:', error, errorInfo);
  };
};
