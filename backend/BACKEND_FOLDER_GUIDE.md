# Page.AI Backend – Simple Explanation

This folder is the backend for the Page.AI desktop app. Its job is to act like a small local API server that serves data to the frontend, stores simple user progress and settings, and provides AI-related features such as tutoring, chat, study guides, and practice tools.

In simple terms: the frontend shows the app screens, while this backend provides the data and logic behind them.

---

## 1. What this backend is for

This backend is built to support a single-user desktop learning app. It is not a large-scale production server with a database like PostgreSQL or MongoDB. Instead, it uses:

- Node.js + TypeScript
- Express for HTTP routes
- a local JSON file for storage
- simple AI provider logic for tutor and chat features

It is designed to be lightweight, easy to run locally, and easy to understand.

---

## 2. How the backend is set up

### Main technology stack

- Node.js: runs the server
- TypeScript: adds typing and better code structure
- Express: handles API requests
- Cors: allows requests from the frontend
- Dotenv: loads environment variables from .env
- Multer: handles uploaded files

### Main idea

The backend starts an Express server, listens on a port, and exposes many routes such as:

- /health
- /users/me
- /dashboard
- /subjects
- /practice
- /cbt
- /mistakes
- /ai
- /chat
- /study-guides

These routes are used by the frontend when it needs data or wants to perform actions.

---

## 3. How to run it

From the project root:

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

This starts the server in development mode and watches for changes.

### Important scripts

- npm run dev → starts the server in watch mode
- npm run build → compiles TypeScript to JavaScript
- npm start → runs the built version
- npm run typecheck → checks for TypeScript errors

The default port is 4000 unless you change it in your environment file.

---

## 4. Main structure of the backend folder

```text
backend/
├── package.json
├── tsconfig.json
├── README.md
├── .env.example
├── src/
│   ├── index.ts
│   ├── ai/
│   ├── lib/
│   ├── middleware/
│   ├── routes/
│   └── seed/
```

### What each top-level part is for

- package.json: project config, dependencies, and scripts
- tsconfig.json: TypeScript compiler settings
- README.md: basic instructions
- .env.example: example environment file
- src/: all application code

---

## 5. File-by-file explanation

## Root files

### package.json
This file defines:

- the project name
- scripts like dev/build/start
- dependencies such as express, cors, dotenv, multer
- development tools such as TypeScript and tsx

It is the control center for how the backend runs.

### tsconfig.json
This tells TypeScript how to compile the project.

It sets:

- target JavaScript version
- module system
- output folder for built files
- strict type-checking rules

### README.md
This gives a quick overview of the project and how to get started.

### .env.example
This shows the environment variables the backend expects, such as:

- AI provider selection
- CORS origins
- model connection settings

---

## 6. The core server file: src/index.ts

This is the heart of the backend.

It does the following:

1. creates an Express app
2. enables CORS
3. parses JSON request bodies
4. registers all route groups
5. defines a health endpoint
6. starts the server on a port

It is the file that wires everything together.

### Why it matters
If the server is not running, the frontend cannot talk to it. This file is what brings the whole application online.

---

## 7. Middleware: src/middleware/errorHandler.ts

This file handles errors in a clean and consistent way.

Instead of crashing the application whenever something goes wrong, it:

- wraps async route handlers
- catches thrown errors
- returns a friendly JSON error response

### Why this exists
It keeps the rest of the code cleaner and makes the API more predictable.

---

## 8. Storage layer: src/lib/jsonStore.ts

This is a very important file.

Since this app does not use a real database, it stores data in a JSON file on disk. The file is usually located in:

- data/db.json

This helper gives simple functions such as:

- getCollection()
- setCollection()
- resetStore()

### Why this is useful
It allows the backend to save things like:

- user profile
- study guides
- practice attempts
- downloads
- mistakes
- settings

without requiring a database server.

### Simple explanation
Think of this as a tiny local database built with JSON files.

---

## 9. AI layer: src/ai/

The AI system is organized in a way that makes it easy to swap providers later.

### src/ai/types.ts
Defines the shared AI contract.

It describes what the backend expects from any AI provider, such as methods for:

- chat
- streamChat
- remediate
- generateMnemonic
- explain
- simplify
- summarize
- quizMe
- generateStudyGuide

### src/ai/templateProvider.ts
This is the default AI provider.

It returns template or placeholder responses. It does not require a real model. It is useful for development and testing because everything still works end-to-end even without an AI model.

### src/ai/gemmaProvider.ts
This is meant for connecting to a real local AI model, especially Gemma through Ollama.

It contains logic for:

- sending requests to a local model server
- receiving responses
- streaming chat output
- handling structured prompts for tutoring tasks

### src/ai/index.ts
This file becomes the switchboard for AI logic.

It decides which AI provider is active based on environment configuration, such as:

- template
- gemma

### Why this design is good
The routes do not need to care which AI provider is used. They can just call the shared AI interface.

---

## 10. Seed data: src/seed/seedData.ts

This file contains the default content that the app uses when it starts.

It includes things like:

- questions for practice
- subjects
- past papers for CBT
- resources
- tutor prompts
- chat sources
- sample mistakes
- dashboard cards
- default user profile and settings

### Why it matters
The backend can work immediately without needing any external database because this file provides the initial content.

It acts like the app’s starter data.

---

## 11. Routes: src/routes/

Each route file handles one area of the app.

### src/routes/user.routes.ts
Handles user profile information.

Endpoints include:

- GET /users/me
- PATCH /users/me
- DELETE /users/me

### src/routes/dashboard.routes.ts
Returns dashboard data such as:

- student profile
- progress card
- recommendations
- recent activity

### src/routes/subjects.routes.ts
Provides the subject list and full subject details.

### src/routes/resources.routes.ts
Handles learning resources.

It supports:

- listing resources
- filtering by type/subject/search query
- bookmarking resources

### src/routes/practice.routes.ts
Manages practice-related features.

It handles:

- available subjects
- topics for each subject
- practice questions
- storing attempts

### src/routes/cbt.routes.ts
Handles CBT exam logic.

It provides:

- available exam papers
- exam questions
- exam submission and scoring

### src/routes/mistakes.routes.ts
Stores and returns mistakes a student has made.

### src/routes/streaks.routes.ts
Returns streak information and history.

### src/routes/settings.routes.ts
Handles app settings such as reminders and theme.

### src/routes/downloads.routes.ts
Manages downloaded items and storage info.

### src/routes/help.routes.ts
Handles help/support data and support tickets.

### src/routes/studyguides.routes.ts
Creates and stores study guides.

This is one of the more AI-connected routes.

### src/routes/chat.routes.ts
Handles chat-with-book features.

It exposes routes for:

- available chat sources
- personas and game-based prompts
- sending messages
- uploading files

### src/routes/tutor.routes.ts
Handles tutor features.

It exposes:

- tutor capabilities
- tutor chat responses

### src/routes/ai.routes.ts
This is the main AI endpoint hub.

It handles routes for:

- chat
- streaming chat
- remediation
- mnemonic generation
- explanation
- simplification
- summarization
- quiz generation
- image/document placeholders

---

## 12. How the frontend connects to this backend

The frontend and backend are meant to work together as separate layers.

### The frontend is the UI layer
The frontend contains:

- pages
- components
- UI state
- app layout
- navigation

### The backend is the data and logic layer
The backend provides:

- API endpoints
- persisted data
- AI responses
- exam scoring logic
- tutorial logic

### Important connection note
At the moment, the frontend service files in the main app are still mostly using mock responses instead of this backend server.

That means:

- the UI can still work in mock mode
- the backend exists and is ready
- the frontend needs to be wired to call the backend endpoints explicitly

This backend was built to match the shape of the app’s expected frontend API contract, but the frontend is not yet fully connected to it.

### In simple terms
The frontend asks for data like:

- “show me my dashboard”
- “give me practice questions”
- “submit this CBT exam”
- “explain this topic”

The backend answers those requests through its routes.

---

## 13. What makes this backend different from a normal database app

This backend is intentionally simple.

It does not have:

- authentication
- database migrations
- a user login system
- complex persistence logic
- multi-user support

It is built for a local desktop companion app where one user interacts with the app on one machine.

### Why that is okay
This is enough for:

- development
- prototypes
- lightweight app use
- offline/local experimentation

If the app grows a lot later, you could replace the JSON file storage with a real database.

---

## 14. Important things to know

### No authentication right now
There is no login or user account system in this backend.

### Data is stored locally
Everything is saved into a JSON file rather than a real database.

### AI is flexible
The backend supports a template provider and a more advanced Gemma-based provider.

### The app is modular
Each route is separated, so it is easier to maintain and extend.

### The backend is designed to be extended
If you later want to add:

- real AI model integration
- PDF processing
- richer chat memory
- user accounts
- cloud sync

you can build on this structure without rewriting everything.

---

## 15. Suggested mental model

If you want to understand the whole backend quickly, think of it like this:

- src/index.ts = the server starter
- src/routes/ = the feature handlers
- src/seed/ = sample app content
- src/lib/jsonStore.ts = local storage layer
- src/ai/ = AI logic
- src/middleware/ = shared error handling

That is the full shape of the system.

---

## 16. Summary

This backend folder is a small local API server for the Page.AI app.

It provides:

- frontend data endpoints
- learning features such as practice, CBT, mistakes, and resources
- AI-powered tutor and chat features
- local persistence through JSON files
- a clean route-based structure

It is simple, beginner-friendly, and built for a desktop learning app rather than a large web platform.

If you want to understand the project faster, the best places to start are:

1. src/index.ts
2. src/routes/
3. src/lib/jsonStore.ts
4. src/ai/
5. src/seed/seedData.ts

---

## 17. Quick next steps for you

If you are exploring this project further, these are the best next steps:

- run the server locally
- test the health endpoint
- inspect one route like /subjects or /dashboard
- see how the frontend service layer should call these endpoints
- try switching the AI provider from template to gemma

That will give you the clearest picture of how this backend truly works.
