import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT for the given user ID.
 */
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'student_portal_dev_secret_change_in_production';
  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export default generateToken;
