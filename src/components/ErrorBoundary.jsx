import { Component } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

// Class component is required here — React error boundaries only work as
// classes. This is the last line of defense against a white screen: any
// uncaught render error anywhere below it shows a friendly fallback instead.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("SmartPrepWithHamxii crashed:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white px-4">
          <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border-2 border-red-100 text-center">
            <AlertTriangle className="mx-auto text-red-500 mb-4" size={44} />
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Something went wrong</h1>
            <p className="text-gray-500 mb-6">
              SmartPrepWithHamxii hit an unexpected error. Your data is safe — try reloading.
            </p>
            <button
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              <RefreshCw size={18} /> Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
