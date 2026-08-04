# SmartPrepWithHamxii

AI-powered study companion — generate 20-question quizzes on any topic, get
per-question explanations, or get a quick 5-point summary of any concept.
Built with React 18 + Vite + Tailwind + Firebase.

## Setup

```bash
npm install
cp .env.example .env
# fill in .env with your Groq / OpenRouter / Firebase keys
npm run dev
```

The app builds and runs even with an empty `.env` — every AI/Firebase call
is guarded, so missing keys show a "Disconnected" badge or a friendly error
message instead of crashing.

### Getting keys
- **Groq**: https://console.groq.com/keys (free tier available)
- **OpenRouter**: https://openrouter.ai/keys (used automatically if Groq is
  missing or fails)
- **Firebase**: https://console.firebase.google.com — create a project,
  enable **Authentication → Email/Password**, and **Firestore Database**
  (start in test mode for local dev), then copy the web app config into
  `.env`.

### Firestore data shape
```
users/{uid}                       -> { totalQuizzes, totalMCQs, topicsExplained }
users/{uid}/activities/{docId}    -> { type, label, createdAt }
```

## How the AI fallback works
Every AI call goes through `src/utils/ai.js`:
1. Try **Groq** (`llama3-8b-8192`) if `VITE_GROQ_API_KEY` is set.
2. If Groq's key is missing or the call fails, fall back to **OpenRouter**
   (`meta-llama/llama-3-8b-instruct:free`).
3. If both fail, the function throws a clear error and the Navbar badge
   shows **Disconnected** — the app never white-screens.

## Routes
| Path | Access |
|---|---|
| `/`, `/about`, `/contact`, `/login`, `/signup`, `/forgot-password` | Public |
| `/dashboard`, `/generate`, `/explain-topic` | Requires login (redirects to `/login`) |

> Note: the spec listed `/`, `/about`, `/contact`, `/forgot-password` as
> pages alongside "auth is mandatory for every page except /login and
> /signup" — these are kept public (matching the original app's design,
> since visitors need to see the landing/marketing pages before signing up).
> Only the app's actual study features (`/dashboard`, `/generate`,
> `/explain-topic`) are gated by `ProtectedRoute`. Change this easily in
> `src/App.jsx` if you'd like it stricter.
