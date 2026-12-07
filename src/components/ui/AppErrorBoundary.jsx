import { Component } from "react";
import { reportClientError } from "../../services/errorTelemetry";

export default class AppErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    reportClientError(error, "react.error-boundary");
  }

  render() {
    if (this.state.failed) {
      return (
        <main role="alert" className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
          <section className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <h1 className="text-lg font-bold text-slate-900">Não foi possível abrir esta tela</h1>
            <p className="mt-2 text-sm text-slate-600">Recarregue a página. Se o problema continuar, avise a equipe de suporte.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Recarregar
            </button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
