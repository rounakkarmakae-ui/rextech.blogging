import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      let displayMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed.error) {
          displayMessage = `${parsed.operationType?.toUpperCase() || 'DATA'} error on ${parsed.path || 'resource'}: ${parsed.error}`;
        }
      } catch {
        // Not a JSON Firestore error
      }

      return (
        <div className="min-h-[320px] flex items-center justify-center p-6 bg-surface text-on-surface">
          <div className="max-w-lg w-full bg-surface-container border border-error/50 rounded-sm p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3 text-error">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 className="font-headline text-headline-md uppercase">
                System Recovery Notice
              </h2>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant break-words">
              {displayMessage}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex items-center gap-2 self-start px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-md uppercase tracking-wider cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry View</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
