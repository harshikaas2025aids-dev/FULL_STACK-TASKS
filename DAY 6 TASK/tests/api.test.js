const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { app, resetStudents } = require("../server");

let server;
let baseUrl;

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test.beforeEach(() => {
  resetStudents();
});

test("GET / returns API overview with CORS and Helmet security headers", async () => {
  const res = await fetch(`${baseUrl}/`, {
    headers: { Origin: "http://localhost:5173" },
  });
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.message, "Student Management System REST API is running");
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.ok(res.headers.get("content-security-policy"));
  assert.equal(res.headers.get("x-powered-by"), null);
});

test("OPTIONS preflight request returns CORS headers", async () => {
  const res = await fetch(`${baseUrl}/students`, {
    method: "OPTIONS",
    headers: {
      Origin: "http://localhost:5173",
      "Access-Control-Request-Method": "POST",
    },
  });

  assert.equal(res.status, 204);
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
});

test("GET /students returns all students with 200", async () => {
  const res = await fetch(`${baseUrl}/students`);
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.count, 2);
  assert.equal(body.data.length, 2);
  assert.equal(body.data[0].department, "Computer Science");
});

test("POST /students creates a student and returns 201", async () => {
  const res = await fetch(`${baseUrl}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "  Rohan Verma  ",
      age: 22,
      department: "Artificial Intelligence",
      email: "ROHAN@example.com",
    }),
  });
  const body = await res.json();

  assert.equal(res.status, 201);
  assert.equal(body.success, true);
  assert.equal(body.data.id, 3);
  assert.equal(body.data.name, "Rohan Verma");
  assert.equal(body.data.department, "Artificial Intelligence");
  assert.equal(body.data.email, "rohan@example.com");
});

test("POST /students rejects invalid payload and duplicate email with 400", async () => {
  const invalidRes = await fetch(`${baseUrl}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "", age: -5, department: "", email: "bad-email" }),
  });
  assert.equal(invalidRes.status, 400);

  const dupRes = await fetch(`${baseUrl}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Duplicate",
      age: 20,
      department: "CS",
      email: "aarav@example.com",
    }),
  });
  assert.equal(dupRes.status, 400);
});

test("GET /students/:id returns student (200), invalid ID (400), and missing ID (404)", async () => {
  const okRes = await fetch(`${baseUrl}/students/1`);
  const okBody = await okRes.json();
  assert.equal(okRes.status, 200);
  assert.equal(okBody.data.name, "Aarav Sharma");

  const badRes = await fetch(`${baseUrl}/students/abc`);
  assert.equal(badRes.status, 400);

  const missingRes = await fetch(`${baseUrl}/students/999`);
  assert.equal(missingRes.status, 404);
});

test("PUT /students/:id updates an existing student and handles errors", async () => {
  const res = await fetch(`${baseUrl}/students/1`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Aarav Updated",
      age: 21,
      department: "Software Engineering",
      email: "aarav@example.com",
    }),
  });
  const body = await res.json();

  assert.equal(res.status, 200);
  assert.equal(body.data.name, "Aarav Updated");
  assert.equal(body.data.department, "Software Engineering");

  const missingRes = await fetch(`${baseUrl}/students/999`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Nobody",
      age: 20,
      department: "CS",
      email: "nobody@example.com",
    }),
  });
  assert.equal(missingRes.status, 404);
});

test("DELETE /students/:id removes student and returns 404 on second delete", async () => {
  const delRes = await fetch(`${baseUrl}/students/2`, { method: "DELETE" });
  const delBody = await delRes.json();
  assert.equal(delRes.status, 200);
  assert.equal(delBody.data.id, 2);

  const secondDelRes = await fetch(`${baseUrl}/students/2`, { method: "DELETE" });
  assert.equal(secondDelRes.status, 404);
});

test("Malformed JSON returns 400 Bad Request", async () => {
  const res = await fetch(`${baseUrl}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{ bad json",
  });
  assert.equal(res.status, 400);
});
