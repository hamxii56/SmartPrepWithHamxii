import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, CheckCircle2, XCircle, Lightbulb } from "lucide-react";
import { explainMCQ } from "../utils/ai";
import { logMCQExplainActivity } from "../utils/firestore";

/**
 * Renders a quiz's questions, lets the user pick answers, and provides the
 * "Explain this MCQ" AI feature per question. Used by both a freshly
 * generated quiz and a saved quiz being replayed from history.
 */
export default function QuizPlayer(props) {
  var quiz = props.quiz;
  var uid = props.uid;

  var [selected, setSelected] = useState({});
  var [explaining, setExplaining] = useState({});
  var [explanations, setExplanations] = useState({});

  function handleSelect(qIndex, optionText) {
    setSelected(function (prev) {
      var next = Object.assign({}, prev);
      next[qIndex] = optionText;
      return next;
    });
  }

  async function handleExplain(qIndex) {
    var q = quiz.mcqs[qIndex];

    setExplaining(function (prev) {
      var next = Object.assign({}, prev);
      next[qIndex] = true;
      return next;
    });

    try {
      var result = await explainMCQ({
        question: q.question,
        options: q.options,
        answer: q.answer,
      });
      setExplanations(function (prev) {
        var next = Object.assign({}, prev);
        next[qIndex] = result.explanation;
        return next;
      });

      if (uid) {
        logMCQExplainActivity(uid, q.question.slice(0, 60));
      }
    } catch (err) {
      var message = err && err.message ? err.message : "Couldn't generate an explanation right now.";
      setExplanations(function (prev) {
        var next = Object.assign({}, prev);
        next[qIndex] = message;
        return next;
      });
    }

    setExplaining(function (prev) {
      var next = Object.assign({}, prev);
      next[qIndex] = false;
      return next;
    });
  }

  var answeredCount = Object.keys(selected).length;
  var correctCount = quiz.mcqs.filter(function (q, i) {
    return selected[i] === q.answer;
  }).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h2 className="text-xl font-bold text-gray-800">
          {quiz.topic} — {quiz.mcqs.length} Questions
        </h2>
        <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full w-fit">
          Score: {correctCount}/{answeredCount} answered
        </span>
      </div>

      {quiz.mcqs.map(function (q, i) {
        var userAnswer = selected[i];
        var isAnswered = Boolean(userAnswer);

        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i, 10) * 0.03 }}
            className="border border-gray-200 p-4 rounded-lg"
          >
            <p className="font-semibold text-gray-800 mb-3">
              {i + 1}. {q.question}
            </p>

            <div className="space-y-2 mb-3">
              {q.options.map(function (opt, j) {
                var isCorrectOpt = opt === q.answer;
                var isUserPick = opt === userAnswer;

                var optClass = "border-gray-200 hover:border-blue-300";
                if (isAnswered && isCorrectOpt) {
                  optClass = "border-green-400 bg-green-50";
                } else if (isAnswered && isUserPick && !isCorrectOpt) {
                  optClass = "border-red-400 bg-red-50";
                }

                return (
                  <button
                    key={j}
                    type="button"
                    disabled={isAnswered}
                    onClick={function () {
                      handleSelect(i, opt);
                    }}
                    className={
                      "w-full text-left px-4 py-2 rounded-lg border-2 transition-colors duration-150 flex items-center justify-between gap-2 " +
                      optClass +
                      (isAnswered ? " cursor-default" : " cursor-pointer")
                    }
                  >
                    <span>{opt}</span>
                    {isAnswered && isCorrectOpt ? (
                      <CheckCircle2 size={18} className="text-green-600 shrink-0" />
                    ) : null}
                    {isAnswered && isUserPick && !isCorrectOpt ? (
                      <XCircle size={18} className="text-red-500 shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {isAnswered ? <p className="text-sm text-gray-500 mb-3">{q.explanation}</p> : null}

            <button
              onClick={function () {
                handleExplain(i);
              }}
              disabled={explaining[i]}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 disabled:text-gray-400"
            >
              {explaining[i] ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="animate-spin" size={14} /> Explaining...
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Lightbulb size={14} /> Explain this MCQ
                </span>
              )}
            </button>

            <AnimatePresence>
              {explanations[i] ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 text-sm text-gray-700 bg-blue-50 border border-blue-100 rounded-lg p-3 overflow-hidden"
                >
                  {explanations[i]}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}