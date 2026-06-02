import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export const generateTokens = (userId, subscription = 'free') => {
  const accessToken = jwt.sign(
    { userId, subscription },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );

  const refreshToken = jwt.sign(
    { userId },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRE || '60d' }
  );

  return { accessToken, refreshToken };
};

export const verifyToken = (token, secret = process.env.JWT_SECRET) => {
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    return null;
  }
};

export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const comparePasswords = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

export const generateResetToken = () => {
  return require('crypto').randomBytes(32).toString('hex');
};

export default {
  generateTokens,
  verifyToken,
  hashPassword,
  comparePasswords,
  generateResetToken,
};
