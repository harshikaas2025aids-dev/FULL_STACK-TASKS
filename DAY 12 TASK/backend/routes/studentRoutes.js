const express = require("express");
const router = express.Router();
const students = [];

router.get("/students", (req, res) => {
    res.json(students);
});

router.post("/students", (req, res) => {
    const { name, email, age } = req.body;
    if (!name || !email) {
        return res.status(400).json({ error: "Name and email are required" });
    }

    const student = {
        _id: String(Date.now()),
        name: name.charAt(0).toUpperCase() + name.slice(1),
        email,
        age
    };

    students.push(student);
    res.status(201).json(student);
});

module.exports = router;