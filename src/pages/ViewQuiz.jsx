import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getSavedQuiz } from "../utils/firestore";
import QuizPlayer from "../components/QuizPlayer";

export default function ViewQuiz() {
  var params = useParams();
  var quizId = params.quizId;
  var auth = useAuth();
  var user = auth.user;

  var [quiz, setQuiz] = useState(null);
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState("");

  useEffect(function () {
    if (!user || !user.uid || !quizId) return;

    setLoading(true);
    getSavedQuiz(user.uid, quizId).then(function (data) {
      if (!data) {
        setError("This quiz couldn't be found — it may have been deleted.");
      } else {
        setQuiz(data);
      }
      setLoading(false);
    });
  }, [user && user.uid, quizId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 pb-16 px-4">
      <div className="p-6 max-w-3xl mx-auto bg-white rounded-xl shadow-lg border border-blue-100">
        <Link
          to="/my-quizzes"
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-4"
        >
          <ArrowLeft size={18} /> Back to My Quizzes
        </Link>

        {loading ? (
          <p className="text-gray-400 text-sm py-8 text-center">Loading quiz...</p>
        ) : error ? (
          <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : quiz ? (
          <QuizPlayer quiz={quiz} uid={user && user.uid ? user.uid : null} />
        ) : null}
      </div>
    </div>
  );
}