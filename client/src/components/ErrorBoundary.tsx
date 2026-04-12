import { Component, type ReactNode } from "react";

interface State { hasError: boolean; error?: Error; }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 text-center"
        style={{ background: "linear-gradient(135deg, #0d0d2b 0%, #1a0a2e 100%)" }}
      >
        <div className="text-6xl">💙</div>
        <div>
          <h1 className="text-white text-xl font-black mb-2">حدث خطأ ما</h1>
          <p className="text-white/40 text-sm mb-1">{this.state.error?.message}</p>
          <p className="text-white/25 text-xs">عالمنا السري · يتم التعافي...</p>
        </div>
        <button
          onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
          className="px-6 py-3 rounded-2xl text-sm font-bold transition-all active:scale-95"
          style={{ background: "rgba(255,215,0,0.2)", color: "#FFD700", border: "1px solid rgba(255,215,0,0.3)" }}
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }
}
