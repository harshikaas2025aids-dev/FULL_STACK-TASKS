const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------------------
// 1. Middleware Setup
// ---------------------------------------------------------------------------

// Helmet adds security-related HTTP headers (for example X-Content-Type-Options)
// and hides the X-Powered-By header.
app.use(helmet());

// CORS allows frontend apps (such as React on http://localhost:5173) to call this API.
app.use(cors());

// Built-in Express middleware to parse incoming JSON request bodies into req.body.
app.use(express.json());

// ---------------------------------------------------------------------------
// 2. Temporary In-Memory Storage (Array - No Database)
// ---------------------------------------------------------------------------

const initialStudents = () => [
  {
    id: 1,
    name: "Aarav Sharma",
    age: 20,
    department: "Computer Science",
    email: "aarav@example.com",
  },
  {
    id: 2,
    name: "Priya Nair",
    age: 21,
    department: "Information Technology",
    email: "priya@example.com",
  },
];

let students = initialStudents();
let nextId = 3;

function resetStudents() {
  students = initialStudents();
  nextId = 3;
}

// ---------------------------------------------------------------------------
// 3. Validation Helpers
// ---------------------------------------------------------------------------

function parseStudentId(rawId) {
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validateStudentInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errors: ["Request body must be a valid JSON object."] };
  }

  const { name, age, department, email } = body;
  const errors = [];

  if (typeof name !== "string" || name.trim() === "") {
    errors.push("'name' is required and must be a non-empty string.");
  }

  if (typeof age !== "number" || !Number.isInteger(age) || age < 1 || age > 120) {
    errors.push("'age' is required and must be an integer between 1 and 120.");
  }

  if (typeof department !== "string" || department.trim() === "") {
    errors.push("'department' is required and must be a non-empty string.");
  }

  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push("'email' is required and must be a valid email address.");
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    errors: [],
    data: {
      name: name.trim(),
      age,
      department: department.trim(),
      email: email.trim().toLowerCase(),
    },
  };
}

function isDuplicateEmail(email, excludeId = null) {
  return students.some(
    (student) => student.id !== excludeId && student.email.toLowerCase() === email.toLowerCase()
  );
}

// ---------------------------------------------------------------------------
// 4. CRUD API Routes
// ---------------------------------------------------------------------------

// Home route to quickly check if the server is running
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Student Management System REST API is running",
  });
});

// POST /students - Add a new student
app.post("/students", (req, res) => {
  const { errors, data } = validateStudentInput(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: "Invalid student input",
      details: errors,
    });
  }

  if (isDuplicateEmail(data.email)) {
    return res.status(400).json({
      success: false,
      error: "A student with this email already exists.",
    });
  }

  const newStudent = {
    id: nextId++,
    ...data,
  };

  students.push(newStudent);

  return res.status(201).json({
    success: true,
    message: "Student created successfully",
    data: newStudent,
  });
});

// GET /students - Retrieve all students
app.get("/students", (req, res) => {
  return res.status(200).json({
    success: true,
    count: students.length,
    data: students,
  });
});

// GET /students/:id - Retrieve a single student by ID
app.get("/students/:id", (req, res) => {
  const id = parseStudentId(req.params.id);
  if (id === null) {
    return res.status(400).json({
      success: false,
      error: "Invalid student ID. ID must be a positive integer.",
    });
  }

  const student = students.find((s) => s.id === id);
  if (!student) {
    return res.status(404).json({
      success: false,
      error: `Student with ID ${id} not found.`,
    });
  }

  return res.status(200).json({
    success: true,
    data: student,
  });
});

// PUT /students/:id - Update a student by ID
app.put("/students/:id", (req, res) => {
  const id = parseStudentId(req.params.id);
  if (id === null) {
    return res.status(400).json({
      success: false,
      error: "Invalid student ID. ID must be a positive integer.",
    });
  }

  const index = students.findIndex((s) => s.id === id);
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: `Student with ID ${id} not found.`,
    });
  }

  const { errors, data } = validateStudentInput(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: "Invalid student input",
      details: errors,
    });
  }

  if (isDuplicateEmail(data.email, id)) {
    return res.status(400).json({
      success: false,
      error: "Another student with this email already exists.",
    });
  }

  const updatedStudent = {
    id,
    ...data,
  };

  students[index] = updatedStudent;

  return res.status(200).json({
    success: true,
    message: "Student updated successfully",
    data: updatedStudent,
  });
});

// DELETE /students/:id - Delete a student by ID
app.delete("/students/:id", (req, res) => {
  const id = parseStudentId(req.params.id);
  if (id === null) {
    return res.status(400).json({
      success: false,
      error: "Invalid student ID. ID must be a positive integer.",
    });
  }

  const index = students.findIndex((s) => s.id === id);
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: `Student with ID ${id} not found.`,
    });
  }

  const [deletedStudent] = students.splice(index, 1);

  return res.status(200).json({
    success: true,
    message: "Student deleted successfully",
    data: deletedStudent,
  });
});

// ---------------------------------------------------------------------------
// 5. 404 & Error Handling Middleware
// ---------------------------------------------------------------------------

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      error: "Invalid JSON syntax in request body.",
    });
  }
  console.error(err);
  return res.status(500).json({
    success: false,
    error: "Internal server error.",
  });
});

// Start the server only when running `node server.js` directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = { app, resetStudents };
