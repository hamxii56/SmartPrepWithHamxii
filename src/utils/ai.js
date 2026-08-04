// src/utils/ai.js
// Centralized AI layer. EVERYTHING here is wrapped in try/catch so a missing
// key or a network failure can NEVER white-screen the app — callers always
// get back a normal object or a thrown Error with a friendly message.
//
// NOTE: This file intentionally avoids "?." and "??" syntax entirely
// (using && / || instead), because some copy-paste paths mangle those
// two-character operators into invalid syntax like "? ." or "? ?".

function safeGet(value) {
    return value === undefined || value === null ? null : value;
}

var GROQ_KEY = (
    import.meta.env &&
    import.meta.env.VITE_GROQ_API_KEY) || "";
var OPENROUTER_KEY = (
    import.meta.env &&
    import.meta.env.VITE_OPENROUTER_API_KEY) || "";

var GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
var OR_URL = "https://openrouter.ai/api/v1/chat/completions";

var GROQ_MODEL = "llama-3.1-8b-instant";
var OPENROUTER_MODEL = "meta-llama/llama-3.1-8b-instruct:free";

// Vision-capable free models, tried in order — used only when the user
// attaches a photo. Text-only models above can't read images.
var VISION_MODEL_PRIMARY = "google/gemma-4-31b-it:free";
var VISION_MODEL_FALLBACK = "openrouter/free";

// Tracks whichever provider last answered successfully, so the Navbar badge
// can reflect real usage, not just a boot-time ping.
let lastKnownProvider = "None";
export function getLastProvider() {
    return lastKnownProvider;
}

/** Pulls the message text out of an OpenAI-shaped response, safely. */
function extractText(data) {
    try {
        if (!data || !data.choices || !data.choices[0]) return null;
        var msg = data.choices[0].message;
        if (!msg || !msg.content) return null;
        return msg.content;
    } catch (e) {
        return null;
    }
}

/**
 * Low-level caller for a single provider. Never throws for "expected" HTTP
 * failures — it returns null so the caller can fall through to the next
 * provider. It only throws on a truly unexpected error, which the caller
 * also catches.
 */
async function callGroq(messages, options) {
    var json = options && options.json ? true : false;
    if (!GROQ_KEY) return null;
    try {
        var body = {
            model: GROQ_MODEL,
            messages: messages,
            temperature: 0.6,
        };
        if (json) body.response_format = { type: "json_object" };

        var res = await fetch(GROQ_URL, {
            method: "POST",
            headers: {
                Authorization: "Bearer " + GROQ_KEY,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });

        if (!res.ok) return null;
        var data = await res.json();
        var text = extractText(data);
        if (!text) return null;

        lastKnownProvider = "Groq";
        return { provider: "Groq", text: text };
    } catch (e) {
        console.warn("Groq call failed:", e && e.message);
        return null;
    }
}

async function callOpenRouterWithModel(messages, model, json) {
    if (!OPENROUTER_KEY) return null;
    try {
        var body = {
            model: model,
            messages: messages,
            temperature: 0.6,
        };
        if (json) body.response_format = { type: "json_object" };

        var referer = typeof window !== "undefined" ? window.location.origin : "https://smartprepwithhamxii.app";

        var res = await fetch(OR_URL, {
            method: "POST",
            headers: {
                Authorization: "Bearer " + OPENROUTER_KEY,
                "Content-Type": "application/json",
                "HTTP-Referer": referer,
                "X-Title": "SmartPrepWithHamxii",
            },
            body: JSON.stringify(body),
        });

        if (!res.ok) return null;
        var data = await res.json();
        var text = extractText(data);
        if (!text) return null;

        lastKnownProvider = "OpenRouter";
        return { provider: "OpenRouter", text: text };
    } catch (e) {
        console.warn("OpenRouter call failed:", e && e.message);
        return null;
    }
}

async function callOpenRouter(messages, options) {
    var json = options && options.json ? true : false;
    return callOpenRouterWithModel(messages, OPENROUTER_MODEL, json);
}

/**
 * The single entry point every TEXT AI feature goes through.
 * Priority: Groq -> OpenRouter -> throw "Disconnected" error.
 */
async function callAI(messages, opts) {
    var options = opts || {};
    var groqResult = await callGroq(messages, options);
    if (groqResult) return groqResult;

    var orResult = await callOpenRouter(messages, options);
    if (orResult) return orResult;

    lastKnownProvider = "None";
    throw new Error(
        "Disconnected: No AI provider is available right now. Please check your Groq / OpenRouter API keys."
    );
}

/**
 * Entry point for IMAGE (vision) questions. Groq's models here are text-only,
 * so this always goes through OpenRouter's free vision models, trying the
 * primary one first and a router fallback second.
 */
async function callVisionAI(messages) {
    if (!OPENROUTER_KEY) {
        throw new Error(
            "Disconnected: Reading images requires an OpenRouter API key. Please add VITE_OPENROUTER_API_KEY."
        );
    }

    var primary = await callOpenRouterWithModel(messages, VISION_MODEL_PRIMARY, false);
    if (primary) return primary;

    var fallback = await callOpenRouterWithModel(messages, VISION_MODEL_FALLBACK, false);
    if (fallback) return fallback;

    lastKnownProvider = "None";
    throw new Error("Disconnected: Couldn't read the image right now. Please try again.");
}

/** Cheap ping used by ApiContext to show Connected/Disconnected + which provider. */
export async function healthCheck() {
    try {
        var result = await callAI(
            [{ role: "user", content: "Reply with just the word OK." }], { json: false }
        );
        return { status: "Connected", provider: result.provider };
    } catch (e) {
        return { status: "Disconnected", provider: "None" };
    }
}

/** Strips ```json fences / stray text so JSON.parse doesn't blow up. */
function safeParseJSON(raw) {
    if (!raw) throw new Error("Empty response from AI.");
    var cleaned = raw.trim();
    cleaned = cleaned.replace(/^```json\s*/i, "").replace(/^```\s*/i, "");
    cleaned = cleaned.replace(/```\s*$/i, "");

    var firstBrace = cleaned.indexOf("{");
    var lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }

    try {
        return JSON.parse(cleaned);
    } catch (e) {
        throw new Error("AI returned an unexpected format. Please try generating again.");
    }
}

/**
 * Generates exactly 20 MCQs for a topic, each with 4 options, a correct
 * answer, and a short 1-line explanation.
 */
export async function generateQuiz(topic) {
    if (!topic || !topic.trim()) {
        throw new Error("Please enter a topic first.");
    }

    var cleanTopic = topic.trim();

    var prompt =
        'You are an expert exam tutor. Create a quiz for the topic: "' + cleanTopic + '".\n\n' +
        "Return ONLY a valid JSON object, no markdown, no extra text, in exactly this shape:\n" +
        "{\n" +
        '  "topic": "string",\n' +
        '  "mcqs": [\n' +
        "    {\n" +
        '      "question": "string",\n' +
        '      "options": ["string", "string", "string", "string"],\n' +
        '      "answer": "string (must exactly match one of the 4 options)",\n' +
        '      "explanation": "one short line explaining why the answer is correct"\n' +
        "    }\n" +
        "  ]\n" +
        "}\n\n" +
        "Rules:\n" +
        "- Generate EXACTLY 20 MCQ objects in the \"mcqs\" array.\n" +
        "- Each question must have EXACTLY 4 options.\n" +
        '- "answer" must be the exact text of the correct option.\n' +
        "- Keep each explanation to one concise sentence.\n" +
        '- Cover a good spread of sub-topics/difficulty within "' + cleanTopic + '".\n' +
        "- Do not include numbering inside the question text.";

    var result = await callAI(
        [{
                role: "system",
                content: "You always respond with strictly valid JSON and nothing else.",
            },
            { role: "user", content: prompt },
        ], { json: true }
    );

    var parsed = safeParseJSON(result.text);

    if (!Array.isArray(parsed.mcqs) || parsed.mcqs.length === 0) {
        throw new Error("AI did not return any questions. Please try again.");
    }

    var mcqs = parsed.mcqs
        .filter(function(q) {
            return q && q.question && Array.isArray(q.options);
        })
        .map(function(q) {
            var answerVal = safeGet(q.answer);
            var explanationVal = safeGet(q.explanation);
            return {
                question: String(q.question),
                options: q.options.slice(0, 4).map(String),
                answer: answerVal !== null ? String(answerVal) : String(q.options[0]),
                explanation: explanationVal !== null ? String(explanationVal) : "",
            };
        });

    return { topic: parsed.topic || cleanTopic, mcqs: mcqs, provider: result.provider };
}

/**
 * Gets a detailed 3-4 line explanation for one specific MCQ, including why
 * the other options are wrong.
 */
export async function explainMCQ(input) {
    var question = input.question;
    var options = input.options;
    var answer = input.answer;

    if (!question || !Array.isArray(options)) {
        throw new Error("Missing question data to explain.");
    }

    var optionsList = options
        .map(function(o, i) {
            return (i + 1) + ". " + o;
        })
        .join(", ");

    var prompt =
        'Question: "' + question + '"\n' +
        "Options: " + optionsList + "\n" +
        'Correct Answer: "' + answer + '"\n\n' +
        'Explain in 3-4 lines: why "' + answer + '" is correct, and briefly why each of the other options is wrong. ' +
        "Be clear and student-friendly. Do not use markdown headers, just plain sentences.";

    var result = await callAI([{ role: "user", content: prompt }], { json: false });
    return { explanation: result.text.trim(), provider: result.provider };
}

/**
 * "Explain Any Topic" feature: 5 bullet-point summary of a topic.
 */
export async function explainTopic(topic) {
    if (!topic || !topic.trim()) {
        throw new Error("Please enter a topic first.");
    }

    var cleanTopic = topic.trim();

    var prompt =
        'Explain the topic "' + cleanTopic + '" in exactly 5 concise bullet points for a student studying for an exam.\n\n' +
        "Return ONLY valid JSON, no markdown, in this exact shape:\n" +
        '{ "bullets": ["point 1", "point 2", "point 3", "point 4", "point 5"] }';

    var result = await callAI(
        [{
                role: "system",
                content: "You always respond with strictly valid JSON and nothing else.",
            },
            { role: "user", content: prompt },
        ], { json: true }
    );

    var parsed = safeParseJSON(result.text);
    if (!Array.isArray(parsed.bullets) || parsed.bullets.length === 0) {
        throw new Error("AI did not return a summary. Please try again.");
    }

    return { bullets: parsed.bullets.slice(0, 5).map(String), provider: result.provider };
}

/**
 * "Ask Anything" feature — general Q&A for any subject (coding, math,
 * English, etc). Supports an ongoing text conversation, and optionally a
 * single attached image (a photo of a question/problem) on the newest
 * message. Text-only file content (from .txt/.md uploads) should be merged
 * into `questionText` by the caller before calling this function.
 *
 * @param {Array} history   Prior turns: [{ role: "user"|"assistant", content: "..." }]
 * @param {string} questionText  The new question text
 * @param {string|null} imageDataUrl  A "data:image/...;base64,..." string, or null
 * @returns {Promise<{answer: string, provider: string}>}
 */
export async function askQuestion(history, questionText, imageDataUrl) {
    var cleanQuestion = (questionText || "").trim();

    if (!cleanQuestion && !imageDataUrl) {
        throw new Error("Please type a question or attach an image first.");
    }

    var priorTurns = Array.isArray(history) ? history : [];
    var systemMessage = {
        role: "system",
        content: "You are a friendly, knowledgeable tutor who can help with any subject: coding, math, " +
            "English, science, and general knowledge. Give clear, well-structured answers. Use short " +
            "paragraphs or bullet points where helpful. For code, use plain code blocks. Keep answers " +
            "focused and student-friendly.",
    };

    if (imageDataUrl) {
        var visionUserMessage = {
            role: "user",
            content: [
                { type: "text", text: cleanQuestion || "Please look at this image and answer the question shown in it." },
                { type: "image_url", image_url: { url: imageDataUrl } },
            ],
        };
        var visionMessages = [systemMessage].concat(priorTurns).concat([visionUserMessage]);
        var visionResult = await callVisionAI(visionMessages);
        return { answer: visionResult.text.trim(), provider: visionResult.provider };
    }

    var textMessages = [systemMessage].concat(priorTurns).concat([{ role: "user", content: cleanQuestion }]);
    var result = await callAI(textMessages, { json: false });
    return { answer: result.text.trim(), provider: result.provider };
}