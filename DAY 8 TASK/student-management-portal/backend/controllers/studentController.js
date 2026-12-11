import Student, { DEPARTMENTS, STUDENT_STATUSES } from '../models/Student.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import ensureDbConnected from '../utils/ensureDbConnected.js';

/**
 * @desc    Fetch all students with optional search, department, and status filters
 * @route   GET /api/students
 */
export const getStudents = asyncHandler(async (req, res) => {
  ensureDbConnected();

  const { q, department, status } = req.query;
  const filter = {};

  if (department && department !== 'All') {
    filter.department = department;
  }

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { studentId: regex },
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { department: regex },
    ];
  }

  const students = await Student.find(filter).sort({ createdAt: -1 });

  res.json({
    success: true,
    count: students.length,
    data: students,
  });
});

/**
 * @desc    Fetch summary statistics for the dashboard
 * @route   GET /api/students/stats
 */
export const getStudentStats = asyncHandler(async (_req, res) => {
  ensureDbConnected();

  const [totalStudents, activeStudents, avgResult, departmentCounts] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ status: 'Active' }),
    Student.aggregate([{ $group: { _id: null, averageGpa: { $avg: '$gpa' } } }]),
    Student.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const averageGpa = avgResult.length > 0 ? Number(avgResult[0].averageGpa.toFixed(2)) : 0;

  res.json({
    success: true,
    data: {
      totalStudents,
      activeStudents,
      averageGpa,
      departments: departmentCounts.map((item) => ({
        department: item._id,
        count: item.count,
      })),
      meta: {
        supportedDepartments: DEPARTMENTS,
        supportedStatuses: STUDENT_STATUSES,
      },
    },
  });
});

/**
 * @desc    Fetch a single student by MongoDB _id
 * @route   GET /api/students/:id
 */
export const getStudentById = asyncHandler(async (req, res) => {
  ensureDbConnected();

  const student = await Student.findById(req.params.id);

  if (!student) {
    throw new ApiError(404, 'Student not found');
  }

  res.json({
    success: true,
    data: student,
  });
});

/**
 * @desc    Create a new student record
 * @route   POST /api/students
 */
export const createStudent = asyncHandler(async (req, res) => {
  ensureDbConnected();

  const student = await Student.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Student created successfully',
    data: student,
  });
});

/**
 * @desc    Update an existing student record
 * @route   PUT /api/students/:id
 */
export const updateStudent = asyncHandler(async (req, res) => {
  ensureDbConnected();

  const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!student) {
    throw new ApiError(404, 'Student not found');
  }

  res.json({
    success: true,
    message: 'Student updated successfully',
    data: student,
  });
});

/**
 * @desc    Delete a student record
 * @route   DELETE /api/students/:id
 */
export const deleteStudent = asyncHandler(async (req, res) => {
  ensureDbConnected();

  const student = await Student.findByIdAndDelete(req.params.id);

  if (!student) {
    throw new ApiError(404, 'Student not found');
  }

  res.json({
    success: true,
    message: 'Student deleted successfully',
  });
});
