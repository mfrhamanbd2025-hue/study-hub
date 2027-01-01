import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCw, AlertTriangle } from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  details: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    details: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      details: error.message,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const lang = document.documentElement.lang === 'bn' ? 'bn' : 'en';
    const copy = TRANSLATIONS[lang].errorBoundary;

    return (
      <div className="study-canvas flex min-h-dvh items-center justify-center p-6">
        <div className="glass-panel max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            {copy.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {copy.description}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
          >
            <RotateCw className="h-4 w-4" />
            {copy.reload}
          </button>
        </div>
      </div>
    );
  }
}
