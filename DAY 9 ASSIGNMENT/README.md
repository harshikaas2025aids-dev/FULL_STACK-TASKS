# GeminiChat — ChatGPT-Like AI Chatbot

A full-stack ChatGPT-inspired AI chatbot built with **React.js**, **Tailwind CSS**, **shadcn/ui**, **Node.js**, **Express.js**, and the **Google Gemini API** (`@google/genai`).

## Features

- **ChatGPT-Like Interface**: Collapsible conversation sidebar, saved local chat history, starter prompt cards, Markdown & syntax-styled code block rendering with one-click copy, and auto-resizing message composer (`Enter` to send, `Shift+Enter` for newline).
- **Dark & Light Mode via `useContext`**: Implemented with `ThemeProvider` and `useTheme()` in `frontend/src/context/ThemeContext.jsx`, defaulting to dark mode and persisting preference in `localStorage`.
- **Secure Backend Gemini Integration**: `GEMINI_API_KEY` stays strictly on the Express backend (`POST /api/ai/chat`) and is never exposed to the React frontend.
- **Validation, Error Handling & Rate Limiting**:
  - Client- and server-side input validation (non-empty strings, max 4000 characters, validated conversation history).
  - `express-rate-limit` on `/api/ai/chat` returning HTTP `429` with structured JSON errors.
  - Loading indicator (`Gemini is thinking...`) and dismissible inline error banner with Retry.
- **Responsive Design**: Desktop collapsible sidebar and mobile slide-over drawer.

## Project Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/env.js             # Environment configuration
│   │   ├── middleware/
│   │   │   ├── rateLimiter.js        # express-rate-limit middleware
│   │   │   └── validateChat.js       # Input & history validation
│   │   ├── routes/aiRoutes.js        # POST /api/ai/chat
│   │   ├── services/geminiService.js # Google Gemini SDK integration
│   │   ├── utils/AppError.js         # Structured HTTP error class
│   │   ├── app.js                    # Express app setup (CORS, helmet, routes)
│   │   └── server.js                 # Server entry point
│   ├── tests/chat.test.js            # Automated API, validation & rate-limit tests
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ui/                   # shadcn/ui components (Button, Textarea, Card, Badge, ScrollArea, Tooltip)
    │   │   ├── ChatInput.jsx         # Auto-resizing composer + validation
    │   │   ├── ChatMessage.jsx       # User/AI message bubbles + Markdown + Copy
    │   │   ├── ChatSidebar.jsx       # Responsive sidebar + theme toggle
    │   │   └── EmptyState.jsx        # Welcome screen + starter prompts
    │   ├── context/ThemeContext.jsx  # Dark mode React Context provider & hook
    │   ├── lib/
    │   │   ├── api.js                # Backend API client
    │   │   └── utils.js              # cn() Tailwind class helper
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    └── components.json
```

## Setup & Running Locally

### 1. Configure the Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set your Google AI Studio key:

```env
PORT=5000
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
CLIENT_ORIGIN=http://localhost:5173
```

Start the Express backend:

```bash
npm run dev
```

### 2. Run the Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://localhost:5000`.

### 3. Run Tests & Production Build

```bash
# Backend unit & integration tests
cd backend
npm test

# Frontend production bundle
cd ../frontend
npm run build
```
