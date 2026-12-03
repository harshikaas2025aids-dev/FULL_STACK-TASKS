import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import ensureDbConnected from '../utils/ensureDbConnected.js';
import generateToken from '../utils/generateToken.js';

const serializeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

/**
 * @desc    Register a new user account
 * @route   POST /api/auth/register
 */
export const registerUser = asyncHandler(async (req, res) => {
  ensureDbConnected();

  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email, and password are required');
  }

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    ...(role ? { role } : {}),
  });

  res.status(201).json({
    success: true,
    message: 'Account registered successfully',
    data: {
      user: serializeUser(user),
      token: generateToken(user._id),
    },
  });
});

/**
 * @desc    Authenticate user and return JWT token
 * @route   POST /api/auth/login
 */
export const loginUser = asyncHandler(async (req, res) => {
  ensureDbConnected();

  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.json({
    success: true,
    message: 'Logged in successfully',
    data: {
      user: serializeUser(user),
      token: generateToken(user._id),
    },
  });
});

/**
 * @desc    Get currently authenticated user profile
 * @route   GET /api/auth/me
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  ensureDbConnected();

  res.json({
    success: true,
    data: serializeUser(req.user),
  });
});
