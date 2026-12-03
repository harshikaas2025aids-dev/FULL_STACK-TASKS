# Task Management Workspace

A basic Task Management Workspace built with React, Vite, React Router, and Tailwind CSS.

## Features

- Persistent sidebar navigation (`Home` and `Tasks`) using `NavLink` with active route highlighting.
- Shared `Layout.jsx` component rendering child routes through `Outlet`.
- `Home.jsx` dashboard welcome page.
- `Tasks.jsx` page fetching live todo items from `https://jsonplaceholder.typicode.com/todos` using `useEffect`, `useState`, `fetch()`, and `async/await`.
- Task table displaying **ID**, **Task Title**, and **Status** (`Completed` / `Pending`) with status filtering.

## Project Structure

```text
src/
├── components/
│   └── Layout.jsx
├── pages/
│   ├── Home.jsx
│   └── Tasks.jsx
├── App.jsx
└── main.jsx
```

## Getting Started

```bash
npm install
npm run dev
```
