# Page.AI backend

A REST API for the Page.AI frontend, implementing the endpoint contract that
was already documented as comments across `src/services/*.api.ts` in the
frontend app (that's where every route below came from - this is a straight
implementation of that spec, not a new design).

## Stack

- Node.js + TypeScript + Express
- Persistence: a single JSON file (`data/db.json`), written through a tiny
  key-value wrapper (`src/lib/jsonStore.ts`). No native modules, no database
  server to install - good enough for a single-user desktop companion app.
  If this ever needs to support many concurrent users, that's the one file
  to swap for a real database; every route only talks to `getCollection` /
  `setCollection`.
- No auth. The frontend has no login flow right now (it was intentionally
  removed - see the router comment), so this backend assumes a single
  local user, the same way the frontend's mock layer did.

## Getting started

```bash
cd backend
npm install
cp .env.example .env
npm run dev        # http://localhost:4000, auto-reloads on change
```

`npm run build && npm start` for a production build.

## AI - template vs. Gemma

Every AI-touching route goes through one interface (`src/ai/types.ts`,
`AiProvider`) instead of calling a model directly, so swapping providers is
a one-file change (`src/ai/index.ts`, controlled by `AI_PROVIDER` in `.env`):

- **`AI_PROVIDER=template`** (default) - `src/ai/templateProvider.ts`.
  Canned, clearly-labelled placeholder responses with the right shape for
  every endpoint. Nothing to configure; every route works end-to-end right
  away. This is the same logic that used to live in the frontend's mock
  services, just moved behind an HTTP boundary.

- **`AI_PROVIDER=gemma`** - `src/ai/gemmaProvider.ts`. This is the template
  you asked for to build on:
  - `chat()` / `streamChat()` are **fully wired** against an Ollama-style
    `POST /api/chat` endpoint (`GEMMA_BASE_URL`, default
    `http://localhost:11434`; `GEMMA_MODEL`, default `gemma3`). Run
    `ollama pull gemma3 && ollama serve` and it should work as-is. If
    you're running Gemma through something else (llama.cpp server, LM
    Studio, LiteRT-LM, MediaPipe LLM Inference), the only thing that needs
    to change is the request/response shape inside the private `rawChat()`
    method - everything else is built on top of that one function.
  - `remediate()` is a **worked example** of the "structured task" pattern:
    build a prompt asking for strict JSON, call `chat()`, `JSON.parse()`
    the result, and fall back to the template provider if parsing fails
    (e.g. because a small/undertrained checkpoint didn't follow the format
    yet). Use this as the template for the rest.
  - `generateMnemonic`, `explain`, `simplify`, `summarize`, `quizMe`,
    `generateStudyGuide`, `generateStudyGuideFromText` are currently thin
    passthroughs to the template provider, marked `// TODO` - apply the
    same prompt -> chat -> parse -> fallback pattern to each as you go.

Nothing about the routes needs to change as this fills in - they just call
`aiProvider.someMethod(...)`.

## Routes

| Method | Path | Notes |
|---|---|---|
| GET | `/health` | Liveness + which AI provider is active |
| GET/PATCH/DELETE | `/users/me` | Profile |
| GET | `/dashboard` | Home screen data |
| GET | `/subjects`, `/subjects/:id` | |
| GET | `/resources` | `?type=&subject=&search=` |
| POST | `/resources/:id/bookmark` | `{ bookmarked }` |
| GET | `/practice/subjects` | |
| GET | `/practice/subjects/:subject/topics` | |
| GET | `/practice/questions` | `?subject=&topic=&difficulty=` |
| POST | `/practice/attempts` | `{ questionId, chosenIndex }` |
| GET | `/cbt/papers` | |
| GET | `/cbt/:examId/questions` | |
| POST | `/cbt/:examId/submit` | `{ answers, timeTakenSeconds }` - scored server-side |
| GET | `/mistakes` | `?subject=` |
| POST | `/mistakes` | `{ questionId, chosenIndex, mastery? }` |
| DELETE | `/mistakes/:id` | |
| GET | `/streaks` | |
| GET/PATCH | `/settings` | |
| GET | `/downloads` | |
| DELETE | `/downloads/:id` | |
| GET | `/help/faqs` | |
| POST | `/help/contact` | `{ subject, message }` |
| GET | `/study-guides` | |
| POST | `/study-guides` | `{ subject, topic }` - AI-generated |
| POST | `/study-guides/from-text` | `{ sourceName, text }` - AI-generated |
| DELETE | `/study-guides/:id` | |
| GET | `/chat/sources` | Chat with Book sources |
| GET | `/chat/personas` | |
| POST | `/chat/:sourceId/message` | `{ message }` - AI |
| POST | `/chat/upload` | multipart `file` field |
| GET | `/ai/tutor/capabilities` | |
| POST | `/ai/tutor/message` | `{ message }` - AI |
| POST | `/ai/chat` | `{ messages }` - AI, non-streaming |
| POST | `/ai/chat/stream` | `{ messages }` - AI, Server-Sent Events |
| POST | `/ai/remediate` | `RemediationContext` - AI |
| POST | `/ai/mnemonic` | `{ concept, subject }` - AI |
| POST | `/ai/explain` \| `/simplify` \| `/summarize` \| `/quiz-me` | `{ text }` - AI |
| POST | `/ai/vision` | multipart `file` - **not implemented**, template only |
| POST | `/ai/documents` | `{ fileId }` - **not implemented**, template only |

## Wiring up the frontend

The frontend's `src/services/*.api.ts` files currently call `mockResponse()`
from `src/lib/api/client.ts` instead of hitting this server. To point them
at this backend, swap those calls for `fetch(`${API_BASE_URL}/...`)` (a
`src/lib/api/config.ts` already exists as the natural place to add
`API_BASE_URL`). That rewiring is a separate frontend task, deliberately
left alone here - this backend is ready to be called as soon as you want to
do it.
