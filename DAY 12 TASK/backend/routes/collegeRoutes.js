const express = require('express');

const router = express.Router();
const colleges = [];
let nextCollegeId = 1;

router.get('/', (req, res) => {
  res.json(colleges);
});

router.get('/:id', (req, res) => {
  const collegeId = Number(req.params.id);
  if (!Number.isInteger(collegeId) || collegeId < 1) {
    return res.status(400).json({ error: 'College id must be a positive integer' });
  }

  const college = colleges.find(({ id }) => id === collegeId);
  if (!college) {
    return res.status(404).json({ error: 'College not found' });
  }

  res.json(college);
});

router.post('/', (req, res) => {
  const { name, ...details } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'College name is required' });
  }

  const college = { id: nextCollegeId++, ...details, name: name.trim() };
  colleges.push(college);

  res.status(201).json({
    message: 'College created successfully',
    college
  });
});

router.put('/:id', (req, res) => {
  const collegeId = Number(req.params.id);
  if (!Number.isInteger(collegeId) || collegeId < 1) {
    return res.status(400).json({ error: 'College id must be a positive integer' });
  }

  const index = colleges.findIndex(({ id }) => id === collegeId);
  if (index === -1) {
    return res.status(404).json({ error: 'College not found' });
  }

  const { name, ...details } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'College name is required' });
  }

  const college = { ...colleges[index], ...details, id: collegeId, name: name.trim() };
  colleges[index] = college;

  res.json({
    message: 'College updated successfully',
    college
  });
});

router.delete('/:id', (req, res) => {
  const collegeId = Number(req.params.id);
  if (!Number.isInteger(collegeId) || collegeId < 1) {
    return res.status(400).json({ error: 'College id must be a positive integer' });
  }

  const index = colleges.findIndex(({ id }) => id === collegeId);
  if (index === -1) {
    return res.status(404).json({ error: 'College not found' });
  }

  const [college] = colleges.splice(index, 1);
  res.json({
    message: 'College deleted successfully',
    college
  });
});

module.exports = router;