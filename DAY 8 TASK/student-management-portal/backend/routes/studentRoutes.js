import express from 'express';
import {
  createStudent,
  deleteStudent,
  getStudentById,
  getStudents,
  getStudentStats,
  updateStudent,
} from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/stats', getStudentStats);
router.route('/').get(getStudents).post(createStudent);
router.route('/:id').get(getStudentById).put(updateStudent).delete(deleteStudent);

export default router;
