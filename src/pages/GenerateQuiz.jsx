import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { Loader2, AlertTriangle, History } from "lucide-react";
import { generateQuiz } from "../utils/ai";
import { useAuth } from "../context/AuthContext";
import { saveQuizAndLog } from "../utils/firestore";
import QuizPlayer from "../components/QuizPlayer";

export default function GenerateQuiz() {
  var location = useLocation();
  var auth = useAuth();
  var user = auth.user;

  var initialTopic = location.state && location.state.topic ? location.state.topic : "";

  var [topic, setTopic] = useState(initialTopic);
  var [loading, setLoading] = useState(false);
  var [quiz, setQuiz] = useState(null);
  var [error, setError] = useState("");
  var [saved, setSaved] = useState(false);

  async function handleGenerate() {
    if (!topic.trim()) {
      setError("Please enter a topic first.");
      return;
    }

    setError("");
    setLoading(true);
    setQuiz(null);
    setSaved(false);

    try {
      var quizData = await generateQuiz(topic.trim());
      setQuiz(quizData);

      // Save the full quiz to Firestore so the user can revisit it later —
      // never let a save failure block showing the quiz itself.
      if (user && user.uid) {
        saveQuizAndLog(user.uid, quizData.topic, quizData.mcqs).then(function (quizId) {
          if (quizId) setSaved(true);
        });
      }
    } catch (err) {
      var message = err && err.message ? err.message : "Something went wrong. Please try again.";
      setError(message);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 pb-16 px-4">
      <div className="p-6 max-w-3xl mx-auto bg-white rounded-xl shadow-lg border border-blue-100">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold">Generate a Quiz</h1>
          <Link
            to="/my-quizzes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <History size={16} /> My Quizzes
          </Link>
        </div>
        <p className="text-center text-gray-500 mb-6">
          Enter a topic → get 20 AI-generated MCQs with explanations.
        </p>

        <div className="border-2 border-dashed border-blue-300 rounded-lg p-6">
          <div className="text-center mb-4">
            <span className="text-4xl">🧠</span>
            <h2 className="text-xl font-bold text-blue-600">Topic</h2>
          </div>

          <input
            type="text"
            value={topic}
            onChange={function (e) {
              setTopic(e.target.value);
            }}
            placeholder="e.g. Photosynthesis"
            className="border p-3 w-full rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
            onKeyDown={function (e) {
              if (e.key === "Enter") handleGenerate();
            }}
          />

          {error ? (
            <div className="mb-4 flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="bg-blue-600 text-white w-full py-3 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="animate-spin" size={18} /> Generating 20 MCQs...
              </span>
            ) : (
              "Generate Quiz"
            )}
          </button>
        </div>

        {saved ? (
          <p className="text-center text-xs text-green-600 mt-3">
            ✓ Saved to your quiz history — find it anytime under "My Quizzes"
          </p>
        ) : null}

        {quiz ? (
          <div className="mt-8">
            <QuizPlayer quiz={quiz} uid={user && user.uid ? user.uid : null} />
          </div>
        ) : null}
      </div>
    </div>
  );
}