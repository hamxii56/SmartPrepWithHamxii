import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white px-4">
      <div className="text-center">
        <h1 className="text-6xl font-extrabold text-blue-600 mb-2">404</h1>
        <p className="text-gray-600 mb-6">This page doesn't exist.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          <Home size={18} /> Back Home
        </Link>
      </div>
    </div>
  );
}
