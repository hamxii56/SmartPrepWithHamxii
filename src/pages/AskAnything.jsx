import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, AlertTriangle, Send, Paperclip, X, ImageIcon, FileText } from "lucide-react";
import { askQuestion } from "../utils/ai";
import { useAuth } from "../context/AuthContext";
import { logQuestionActivity } from "../utils/firestore";

var MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4MB — keeps requests fast and within provider limits
var TEXT_FILE_EXTENSIONS = [".txt", ".md", ".csv", ".json"];

function isTextFile(file) {
  var name = file.name.toLowerCase();
  for (var i = 0; i < TEXT_FILE_EXTENSIONS.length; i++) {
    if (name.indexOf(TEXT_FILE_EXTENSIONS[i], name.length - TEXT_FILE_EXTENSIONS[i].length) !== -1) {
      return true;
    }
  }
  return false;
}

export default function AskAnything() {
  var auth = useAuth();
  var user = auth.user;

  var [messages, setMessages] = useState([]); // { role: "user"|"assistant", content, imagePreview? }
  var [input, setInput] = useState("");
  var [loading, setLoading] = useState(false);
  var [error, setError] = useState("");

  var [attachedImage, setAttachedImage] = useState(null); // { dataUrl, previewUrl, name }
  var [attachedTextFile, setAttachedTextFile] = useState(null); // { name, content }

  var fileInputRef = useRef(null);
  var bottomRef = useRef(null);

  useEffect(function () {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  function handleFileChange(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    setError("");

    if (file.type && file.type.indexOf("image/") === 0) {
      if (file.size > MAX_IMAGE_BYTES) {
        setError("That image is too large — please use one under 4MB.");
        e.target.value = "";
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        setAttachedImage({ dataUrl: reader.result, previewUrl: reader.result, name: file.name });
        setAttachedTextFile(null);
      };
      reader.onerror = function () {
        setError("Couldn't read that image. Please try another file.");
      };
      reader.readAsDataURL(file);
    } else if (isTextFile(file)) {
      var textReader = new FileReader();
      textReader.onload = function () {
        setAttachedTextFile({ name: file.name, content: String(textReader.result).slice(0, 8000) });
        setAttachedImage(null);
      };
      textReader.onerror = function () {
        setError("Couldn't read that file. Please try another one.");
      };
      textReader.readAsText(file);
    } else {
      setError("Unsupported file type. Please attach an image (jpg/png) or a text file (.txt, .md, .csv, .json).");
    }

    e.target.value = "";
  }

  function clearAttachment() {
    setAttachedImage(null);
    setAttachedTextFile(null);
  }

  async function handleSend() {
    var trimmed = input.trim();
    if (!trimmed && !attachedImage && !attachedTextFile) {
      setError("Please type a question or attach a file first.");
      return;
    }

    setError("");

    var questionForAI = trimmed;
    if (attachedTextFile) {
      questionForAI =
        'Here is the content of a file named "' + attachedTextFile.name + '":\n\n' +
        attachedTextFile.content +
        "\n\n" +
        (trimmed || "Please help me with the above.");
    }

    var displayContent = trimmed || (attachedImage ? "(Photo attached)" : "(File attached: " + attachedTextFile.name + ")");

    var userMessage = {
      role: "user",
      content: displayContent,
      imagePreview: attachedImage ? attachedImage.previewUrl : null,
    };

    var historyForAI = messages.map(function (m) {
      return { role: m.role, content: m.content };
    });

    setMessages(function (prev) {
      return prev.concat([userMessage]);
    });
    setInput("");
    var imageToSend = attachedImage ? attachedImage.dataUrl : null;
    var hadImage = Boolean(attachedImage);
    clearAttachment();
    setLoading(true);

    try {
      var result = await askQuestion(historyForAI, questionForAI, imageToSend);
      setMessages(function (prev) {
        return prev.concat([{ role: "assistant", content: result.answer }]);
      });

      if (user && user.uid) {
        var snippet = (trimmed || questionForAI).slice(0, 60);
        logQuestionActivity(user.uid, snippet, hadImage);
      }
    } catch (err) {
      var message = err && err.message ? err.message : "Something went wrong. Please try again.";
      setError(message);
    }

    setLoading(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 pb-6 px-4 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1">
        <div className="mb-4 text-center">
          <h1 className="text-3xl font-bold text-gray-800">Ask Anything</h1>
          <p className="text-gray-500 mt-1">
            Coding, math, English, science — ask a question, or attach a photo of a problem.
          </p>
        </div>

        <div className="flex-1 bg-white rounded-xl shadow-lg border border-blue-100 flex flex-col overflow-hidden min-h-[50vh]">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 py-12">
                <ImageIcon size={36} className="mb-3 text-blue-200" />
                <p>Ask a question, or tap the paperclip to attach a photo of a problem.</p>
              </div>
            ) : (
              messages.map(function (m, i) {
                var isUser = m.role === "user";
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={"flex " + (isUser ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={
                        "max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap " +
                        (isUser ? "bg-blue-600 text-white rounded-br-sm" : "bg-gray-100 text-gray-800 rounded-bl-sm")
                      }
                    >
                      {m.imagePreview ? (
                        <img
                          src={m.imagePreview}
                          alt="Attached"
                          className="rounded-lg mb-2 max-h-48 object-contain"
                        />
                      ) : null}
                      {m.content}
                    </div>
                  </motion.div>
                );
              })
            )}

            {loading ? (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-500 rounded-2xl rounded-bl-sm px-4 py-3 text-sm inline-flex items-center gap-2">
                  <Loader2 className="animate-spin" size={16} /> Thinking...
                </div>
              </div>
            ) : null}

            <div ref={bottomRef} />
          </div>

          {error ? (
            <div className="mx-4 mb-2 flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {attachedImage ? (
            <div className="mx-4 mb-2 flex items-center gap-3 bg-blue-50 border border-blue-100 rounded-lg p-2">
              <img src={attachedImage.previewUrl} alt="Preview" className="w-12 h-12 object-cover rounded" />
              <span className="text-sm text-gray-600 flex-1 truncate">{attachedImage.name}</span>
              <button onClick={clearAttachment} className="text-gray-400 hover:text-red-500">
                <X size={18} />
              </button>
            </div>
          ) : null}

          {attachedTextFile ? (
            <div className="mx-4 mb-2 flex items-center gap-3 bg-blue-50 border border-blue-100 rounded-lg p-2">
              <FileText className="text-blue-500 shrink-0" size={20} />
              <span className="text-sm text-gray-600 flex-1 truncate">{attachedTextFile.name}</span>
              <button onClick={clearAttachment} className="text-gray-400 hover:text-red-500">
                <X size={18} />
              </button>
            </div>
          ) : null}

          <div className="border-t border-gray-100 p-3 flex items-end gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.txt,.md,.csv,.json"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={function () {
                fileInputRef.current && fileInputRef.current.click();
              }}
              title="Attach a photo or text file"
              className="shrink-0 w-11 h-11 rounded-lg border-2 border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600 flex items-center justify-center transition-colors"
            >
              <Paperclip size={20} />
            </button>

            <textarea
              value={input}
              onChange={function (e) {
                setInput(e.target.value);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask a coding, math, English, or any question..."
              rows={1}
              className="flex-1 resize-none border-2 border-gray-200 rounded-lg px-3 py-2.5 focus:border-blue-500 outline-none text-sm"
            />

            <button
              onClick={handleSend}
              disabled={loading}
              className="shrink-0 w-11 h-11 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center transition-colors"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}