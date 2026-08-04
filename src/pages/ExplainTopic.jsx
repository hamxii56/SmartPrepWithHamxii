import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Lightbulb, AlertTriangle, Sparkles } from "lucide-react";
import { explainTopic } from "../utils/ai";
import { useAuth } from "../context/AuthContext";
import { logTopicExplainActivity } from "../utils/firestore";

export default function ExplainTopic() {
  const { user } = useAuth();
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [bullets, setBullets] = useState(null);
  const [error, setError] = useState("");

  const handleExplain = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic first.");
      return;
    }
    setError("");
    setLoading(true);
    setBullets(null);

    try {
      const result = await explainTopic(topic.trim());
      setBullets(result.bullets);

      if (user?.uid) {
        logTopicExplainActivity(user.uid, topic.trim());
      }
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 pb-16 px-4">
      <div className="p-6 max-w-2xl mx-auto bg-white rounded-xl shadow-lg border border-blue-100">
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-2 mx-auto mb-3 bg-blue-50 text-blue-600 border border-blue-200 px-4 py-1.5 rounded-full text-sm font-semibold">
            <Sparkles size={16} /> Quick Concept Explainer
          </span>
          <h1 className="text-3xl font-bold">Explain Any Topic</h1>
          <p className="text-gray-500 mt-1">Get a clean 5-point summary of any concept, instantly.</p>
        </div>

        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Closures in JavaScript"
          className="border p-3 w-full rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
          onKeyDown={(e) => e.key === "Enter" && handleExplain()}
        />

        {error && (
          <div className="mb-4 flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={handleExplain}
          disabled={loading}
          className="bg-blue-600 text-white w-full py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} /> Explaining...
            </>
          ) : (
            "Explain Topic"
          )}
        </button>

        {bullets && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-5"
          >
            <h2 className="font-bold text-blue-700 mb-3 flex items-center gap-2">
              <Lightbulb size={18} /> Key Points
            </h2>
            <ul className="space-y-2">
              {bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-700">
                  <span className="text-blue-500 font-bold mt-0.5">•</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>
    </div>
  );
}
