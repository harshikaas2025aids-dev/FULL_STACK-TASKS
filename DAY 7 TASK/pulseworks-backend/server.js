import cors from "cors";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, "users.json");
const PORT = process.env.PORT || 5001;

const app = express();
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json());
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    message: `PulseWorks backend running on port ${PORT}`,
    usersEndpoint: "/api/users",
  });
});

function readUsers() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2), "utf8");
}

app.get("/api/users", (_req, res) => {
  const users = readUsers();
  res.json(users);
});

app.post("/api/users", (req, res) => {
  const { name, email, age, role } = req.body ?? {};
  const trimmedName = typeof name === "string" ? name.trim() : "";
  const trimmedEmail = typeof email === "string" ? email.trim() : "";
  const parsedAge = Number(age);
  const trimmedRole =
    typeof role === "string" && role.trim() ? role.trim() : "student";

  if (!trimmedName || !trimmedEmail || !Number.isFinite(parsedAge) || parsedAge <= 0) {
    return res.status(400).json({
      message: "Valid name, email, and positive age are required.",
    });
  }

  const users = readUsers();
  const duplicate = users.some(
    (user) => String(user.email).toLowerCase() === trimmedEmail.toLowerCase()
  );
  if (duplicate) {
    return res.status(409).json({
      message: `A user with email "${trimmedEmail}" already exists.`,
    });
  }

  const newUser = {
    _id: crypto.randomUUID(),
    name: trimmedName,
    email: trimmedEmail,
    age: parsedAge,
    role: trimmedRole,
    createdAt: new Date().toISOString(),
  };

  users.unshift(newUser);
  writeUsers(users);
  return res.status(201).json(newUser);
});

app.delete("/api/users/:id", (req, res) => {
  const { id } = req.params;
  const users = readUsers();
  const nextUsers = users.filter((user) => (user._id ?? user.id) !== id);

  if (nextUsers.length === users.length) {
    return res.status(404).json({ message: "User not found." });
  }

  writeUsers(nextUsers);
  return res.json({ message: "User deleted.", id });
});

app.listen(PORT, () => {
  console.log(`PulseWorks backend running at http://localhost:${PORT}`);
});
