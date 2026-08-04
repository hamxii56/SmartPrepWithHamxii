import { Link, useNavigate } from "react-router-dom";
import { Brain, Sparkles, Lightbulb, Rocket } from "lucide-react";
import { useState } from "react";
import Reveal from "../components/Reveal";

export default function Home() {
  const [topic, setTopic] = useState("");
  const navigate = useNavigate();

  const goGenerateWithTopic = () => {
    navigate("/generate", { state: { topic } });
  };

  return (
    <div className="w-full overflow-x-hidden">
      <section className="min-h-[calc(100vh-4rem)] flex flex-col justify-center pt-16 pb-16 px-4 text-center bg-gradient-to-b from-blue-50 via-white to-white relative">
        <div className="pointer-events-none absolute top-24 left-8 w-24 h-24 bg-blue-200/40 rounded-full blur-2xl animate-float" />
        <div
          className="pointer-events-none absolute bottom-16 right-10 w-32 h-32 bg-blue-300/30 rounded-full blur-2xl animate-float"
          style={{ animationDelay: "1.5s" }}
        />

        <Reveal>
          <span className="inline-flex items-center gap-2 mx-auto mb-4 bg-blue-50 text-blue-600 border border-blue-200 px-4 py-1.5 rounded-full text-sm font-semibold">
            <Sparkles size={16} /> AI Powered Study Companion
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-800">
            𝑺𝒎𝒂𝒓𝒕𝑷𝒓𝒆𝒑<span className="text-blue-600">𝑾𝒊𝒕𝒉𝑯𝒂𝒎𝒙𝒊𝒊</span> 🔥
          </h1>
          <p className="text-xl text-gray-600 mt-4 max-w-2xl mx-auto">
            Type any topic → get a 20-question AI quiz with explanations, or a quick
            5-point summary. Study smarter, not longer.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto w-full">
          <Reveal delay={100}>
            <div className="h-full bg-white p-8 rounded-2xl shadow-xl border-2 border-blue-100 hover:border-blue-300 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center animate-pulse-ring">
                <Brain className="text-blue-600" size={32} />
              </div>
              <h3 className="font-bold text-blue-600 text-2xl mb-3">Generate a 20-MCQ Quiz</h3>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Photosynthesis"
                className="w-full p-3 border-2 border-blue-100 rounded-lg focus:border-blue-500 outline-none mb-4 transition-colors duration-200"
                onKeyDown={(e) => e.key === "Enter" && goGenerateWithTopic()}
              />
              <button
                onClick={goGenerateWithTopic}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all duration-300 active:scale-95"
              >
                <Rocket size={18} /> Generate Quiz
              </button>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="h-full bg-white p-8 rounded-2xl shadow-xl border-2 border-blue-100 hover:border-blue-300 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center animate-pulse-ring">
                <Lightbulb className="text-blue-600" size={32} />
              </div>
              <h3 className="font-bold text-blue-600 text-2xl mb-3">Explain Any Topic</h3>
              <p className="text-gray-500 mb-6">
                Not sure where to start? Get an instant 5-bullet-point summary of any
                concept before you dive into a quiz.
              </p>
              <Link
                to="/explain-topic"
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all duration-300 active:scale-95"
              >
                <Sparkles size={18} /> Explain a Topic
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="bg-gray-800 text-white text-center py-6">
        <p>© 2026 𝒮𝓂𝒶𝓇𝓉𝒫𝓇𝑒𝓅𝒲𝒾𝓉𝒽𝐻𝒶𝓂𝓍𝒾𝒾. Made with 💙 for Students</p>
      </footer>
    </div>
  );
}
