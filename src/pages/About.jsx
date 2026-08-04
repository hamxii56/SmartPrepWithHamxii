export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 px-4 animate-fadeIn">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">About 𝒮𝓂𝒶𝓇𝓉𝒫𝓇𝑒𝓅𝒲𝒾𝓉𝒽𝐻𝒶𝓂𝓍𝒾𝒾</h1>
        <p className="text-lg text-gray-600 leading-relaxed">
         Made for students. 
Upload a PDF, write a topic, and get instant quizzes, MCQs, and summaries from AI. 
Save time, learn more.
        </p>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-md border-blue-100 hover:scale-105 transition">
            <h3 className="font-bold text-blue-600 text-xl">AI Powered</h3>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border border-blue-100 hover:scale-105 transition">
            <h3 className="font-bold text-blue-600 text-xl">Fast</h3>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border-blue-100 hover:scale-105 transition">
            <h3 className="font-bold text-blue-600 text-xl">Free</h3>
          </div>
        </div>
      </div>
    </div>
  )
}