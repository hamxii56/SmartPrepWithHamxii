import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, ChevronRight, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { subscribeToQuizHistory } from "../utils/firestore";

function formatDate(timestamp) {
  try {
    if (!timestamp || !timestamp.toDate) return "";
    var date = timestamp.toDate();
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return "";
  }
}

export default function QuizHistory() {
  var auth = useAuth();
  var user = auth.user;

  var [quizzes, setQuizzes] = useState([]);
  var [loading, setLoading] = useState(true);

  useEffect(function () {
    if (!user || !user.uid) return;
    var unsub = subscribeToQuizHistory(user.uid, function (data) {
      setQuizzes(data);
      setLoading(false);
    });
    return unsub;
  }, [user && user.uid]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">My Quizzes</h1>
          <Link
            to="/generate"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            <Sparkles size={16} /> New Quiz
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-blue-100 p-4">
          {loading ? (
            <p className="text-gray-400 text-sm py-8 text-center">Loading your quizzes...</p>
          ) : quizzes.length === 0 ? (
            <div className="text-center py-10">
              <BookOpen className="mx-auto text-gray-300 mb-3" size={40} />
              <p className="text-gray-500">You haven't generated any quizzes yet.</p>
              <Link to="/generate" className="text-blue-600 font-semibold hover:underline mt-2 inline-block">
                Generate your first quiz
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {quizzes.map(function (q, i) {
                return (
                  <motion.li
                    key={q.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i, 10) * 0.03 }}
                  >
                    <Link
                      to={"/quiz/" + q.id}
                      className="flex items-center justify-between gap-4 py-4 px-2 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-gray-800">{q.topic}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {q.mcqCount} MCQs · {formatDate(q.createdAt)}
                        </p>
                      </div>
                      <ChevronRight className="text-gray-300 shrink-0" size={20} />
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}