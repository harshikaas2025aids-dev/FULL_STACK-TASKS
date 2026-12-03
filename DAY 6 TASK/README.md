# Student Management System (Express.js)

A beginner-friendly CRUD REST API built with **Express.js**, using an in-memory array store, `express.json()`, **CORS**, and **Helmet**.

## Setup & Run

```bash
npm install
npm start
```

The server starts on `http://localhost:3000`.

To run the automated tests:

```bash
npm test
```

## API Endpoints & Status Codes

| Action | Method | Endpoint | Success Status | Error Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| Health Check | `GET` | `/` | `200 OK` | — |
| Add Student | `POST` | `/students` | `201 Created` | `400 Bad Request` |
| Get All Students | `GET` | `/students` | `200 OK` | — |
| Get Student by ID | `GET` | `/students/:id` | `200 OK` | `400 Bad Request`, `404 Not Found` |
| Update Student | `PUT` | `/students/:id` | `200 OK` | `400 Bad Request`, `404 Not Found` |
| Delete Student | `DELETE` | `/students/:id` | `200 OK` | `400 Bad Request`, `404 Not Found` |

### Student Object Format

```json
{
  "name": "Rohan Verma",
  "age": 22,
  "department": "Artificial Intelligence",
  "email": "rohan@example.com"
}
```
