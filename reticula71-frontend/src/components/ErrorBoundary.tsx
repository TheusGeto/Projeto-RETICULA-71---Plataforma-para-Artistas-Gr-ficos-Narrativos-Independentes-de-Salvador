import React from 'react';

interface State {
  hasError: boolean;
  error?: Error | null;
}

export class ErrorBoundary extends React.Component<React.PropsWithChildren<{}>, State> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: any) {
    // Log to console for now
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-white rounded-xl shadow-lg text-center">
          <h3 className="font-bold text-lg text-red-600">Erro inesperado</h3>
          <p className="text-sm text-gray-700 mt-2">Ocorreu um erro ao exibir este componente. Veja o console para detalhes.</p>
        </div>
      );
    }

    return this.props.children as any;
  }
}
