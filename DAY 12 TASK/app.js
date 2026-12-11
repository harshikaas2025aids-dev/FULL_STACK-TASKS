const express = require("express");
const studentRoutes = require("./backend/routes/studentRoutes");
const collegeRoutes = require("./backend/routes/collegeRoutes");

const app = express();
app.use(express.json());
app.use("/api", studentRoutes);
app.use("/colleges", collegeRoutes);

module.exports = app;
