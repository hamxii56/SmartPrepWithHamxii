import { useState } from "react";
import { Link } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { auth } from "../firebase";
import { friendlyAuthError } from "./Signup";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!auth) {
      setError("Auth isn't configured yet — please add your Firebase keys to .env");
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
    } catch (err) {
      setError(friendlyAuthError(err?.code));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white pt-20 px-4 animate-fadeIn">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-2xl border-2 border-blue-100 hover:shadow-blue-100 transition-shadow duration-300">
        <Link to="/login" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4">
          <ArrowLeft size={18} /> Back to Login
        </Link>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Reset Password</h1>
        <p className="text-center text-gray-500 mb-6">We will send you a reset link</p>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </div>
        )}

        {sent ? (
          <div className="text-center py-4">
            <CheckCircle2 className="mx-auto text-green-500 mb-3" size={44} />
            <p className="text-gray-700 font-medium">Reset link sent!</p>
            <p className="text-gray-500 text-sm mt-1">
              Check <span className="font-semibold">{email}</span> for instructions.
            </p>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-gray-400" size={20} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-10 p-3 border-2 border-blue-100 rounded-lg focus:border-blue-500 outline-none transition-colors duration-200"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 btn-glow transition disabled:bg-gray-400"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        <div className="text-center mt-6 text-gray-600">
          <p>
            Remember Password?
            <Link to="/login" className="text-blue-600 font-semibold hover:underline ml-1">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
