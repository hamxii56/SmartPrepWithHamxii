export default function Contact() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 px-4 animate-fadeIn">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-6 text-center">Contact Us</h1>
        <form className="bg-white p-8 rounded-xl shadow-lg border-blue-100 space-y-4">
          <input type="text" placeholder="Your Name" className="w-full p-3 border-2 border-blue-100 rounded-lg focus:border-blue-500 outline-none"/>
          <input type="email" placeholder="Your Email" className="w-full p-3 border-2 border-blue-100 rounded-lg focus:border-blue-500 outline-none"/>
          <textarea placeholder="Your Message" rows="4" className="w-full p-3 border-2 border-blue-100 rounded-lg focus:border-blue-500 outline-none"></textarea>
          <button className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 btn-glow transition">Send Message</button>
        </form>
      </div>
    </div>
  )
}