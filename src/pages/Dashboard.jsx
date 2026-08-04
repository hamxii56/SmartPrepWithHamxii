import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen,
  ListChecks,
  Lightbulb,
  Clock,
  Sparkles,
  History,
  ChevronRight,
  MessageCircleQuestion,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  ensureUserStatsDoc,
  subscribeToStats,
  subscribeToActivities,
  subscribeToQuizHistory,
} from "../utils/firestore";

function timeAgo(timestamp) {
  try {
    if (!timestamp || !timestamp.toDate) return "";
    var date = timestamp.toDate();
    var seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return "just now";
    var minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + "m ago";
    var hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + "h ago";
    var days = Math.floor(hours / 24);
    return days + "d ago";
  } catch (e) {
    return "";
  }
}

export default function Dashboard() {
  var auth = useAuth();
  var user = auth.user;
  var displayName =
    (user && user.displayName) ||
    (user && user.email ? user.email.split("@")[0] : "") ||
    "there";

  var [stats, setStats] = useState({
    totalQuizzes: 0,
    totalMCQs: 0,
    topicsExplained: 0,
    totalQuestions: 0,
  });
  var [activities, setActivities] = useState([]);
  var [recentQuizzes, setRecentQuizzes] = useState([]);
  var [loadingStats, setLoadingStats] = useState(true);

  useEffect(
    function () {
      if (!user || !user.uid) return;

      var unsubStats = function () {};
      var unsubActivities = function () {};
      var unsubQuizzes = function () {};

      (async function () {
        await ensureUserStatsDoc(user.uid);
        unsubStats = subscribeToStats(user.uid, function (data) {
          setStats(data);
          setLoadingStats(false);
        });
        unsubActivities = subscribeToActivities(user.uid, setActivities);
        unsubQuizzes = subscribeToQuizHistory(user.uid, function (data) {
          setRecentQuizzes(data.slice(0, 3));
        });
      })();

      return function () {
        unsubStats();
        unsubActivities();
        unsubQuizzes();
      };
    },
    [user && user.uid]
  );

  var statCards = [
    {
      label: "Total Quizzes Taken",
      value: stats.totalQuizzes,
      icon: BookOpen,
      color: "text-blue-600",
      border: "border-blue-600",
    },
    {
      label: "Total MCQs Solved",
      value: stats.totalMCQs,
      icon: ListChecks,
      color: "text-purple-600",
      border: "border-purple-600",
    },
    {
      label: "Topics Explained",
      value: stats.topicsExplained,
      icon: Lightbulb,
      color: "text-amber-600",
      border: "border-amber-600",
    },
    {
      label: "Questions Asked",
      value: stats.totalQuestions,
      icon: MessageCircleQuestion,
      color: "text-teal-600",
      border: "border-teal-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 px-4 pb-16 animate-fadeIn">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">Welcome, {displayName} 👋</h1>
            <p className="text-gray-500 mt-1">Here's your study snapshot.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/my-quizzes"
              className="inline-flex items-center gap-2 bg-white text-blue-600 border-2 border-blue-200 px-5 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-all duration-300 active:scale-95"
            >
              <History size={18} /> My Quizzes
            </Link>
            <Link
              to="/ask"
              className="inline-flex items-center gap-2 bg-white text-blue-600 border-2 border-blue-200 px-5 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-all duration-300 active:scale-95"
            >
              <MessageCircleQuestion size={18} /> Ask Anything
            </Link>
            <Link
              to="/explain-topic"
              className="inline-flex items-center gap-2 bg-white text-blue-600 border-2 border-blue-200 px-5 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-all duration-300 active:scale-95"
            >
              <Sparkles size={18} /> Explain a Topic
            </Link>
            <Link
              to="/generate"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all duration-300 active:scale-95 text-center"
            >
              + Generate New Quiz
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {statCards.map(function (card, i) {
            var Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={"bg-white p-6 rounded-xl shadow-md border-l-4 " + card.border + " hover:scale-105 transition"}
              >
                <div className="flex items-center justify-between">
                  <p className="text-gray-500 text-sm">{card.label}</p>
                  <Icon className={card.color} size={22} />
                </div>
                <p className={"text-3xl font-bold mt-2 " + card.color}>
                  {loadingStats ? "—" : card.value}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md border border-blue-100 p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Clock className="text-blue-600" size={20} /> Last 5 Activities
            </h2>

            {activities.length === 0 ? (
              <p className="text-gray-400 text-sm py-4 text-center">
                No activity yet — generate a quiz or ask a question to get started!
              </p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {activities.map(function (a) {
                  return (
                    <li key={a.id} className="py-3 flex items-center justify-between gap-4">
                      <span className="text-gray-700 font-medium truncate">{a.label}</span>
                      <span className="text-xs text-gray-400 whitespace-nowrap">{timeAgo(a.createdAt)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md border border-blue-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <BookOpen className="text-blue-600" size={20} /> Recent Quizzes
              </h2>
              <Link to="/my-quizzes" className="text-sm font-semibold text-blue-600 hover:underline">
                View all
              </Link>
            </div>

            {recentQuizzes.length === 0 ? (
              <p className="text-gray-400 text-sm py-4 text-center">
                No quizzes yet — generate your first one!
              </p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {recentQuizzes.map(function (q) {
                  return (
                    <li key={q.id}>
                      <Link
                        to={"/quiz/" + q.id}
                        className="py-3 flex items-center justify-between gap-4 hover:bg-blue-50 -mx-2 px-2 rounded-lg transition-colors"
                      >
                        <div>
                          <span className="text-gray-700 font-medium">{q.topic}</span>
                          <span className="text-xs text-gray-400 block">{q.mcqCount} MCQs</span>
                        </div>
                        <ChevronRight className="text-gray-300 shrink-0" size={18} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}