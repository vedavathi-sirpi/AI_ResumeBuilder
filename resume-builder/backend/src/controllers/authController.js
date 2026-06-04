import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { generateTokens, hashPassword, comparePasswords, generateResetToken } from '../utils/auth.js';
import { ApiError } from '../middleware/errorHandler.js';
import transporter from '../config/email.js';
import { Op } from 'sequelize';

export const signup = async (req, res, next) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;
    const firstName = req.body.firstName.trim();
    const lastName = req.body.lastName.trim();

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new ApiError('User already exists', 400);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
    });

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.subscription);

    // Send verification email if email service is configured
    try {
      if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
        await transporter.sendMail({
          to: email,
          subject: 'Welcome to Resume Builder',
          html: `<p>Welcome ${firstName}! Verify your email to get started.</p>`,
        });
      } else {
        console.warn('Skipping welcome email because SMTP is not configured');
      }
    } catch (emailError) {
      console.warn('Failed to send signup email:', emailError.message || emailError);
    }

    res.status(201).json({
      message: 'User created successfully',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        subscription: user.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new ApiError('Invalid credentials', 401);
    }

    // Compare passwords
    const isMatch = await comparePasswords(password, user.password);
    if (!isMatch) {
      throw new ApiError('Invalid credentials', 401);
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id, user.subscription);

    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        subscription: user.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new ApiError('Refresh token required', 400);
    }

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findByPk(decoded.userId);

    if (!user) {
      throw new ApiError('User not found', 404);
    }

    const { accessToken: newAccessToken } = generateTokens(user.id, user.subscription);

    res.json({
      accessToken: newAccessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res) => {
  // In production, you might want to blacklist the token in Redis
  res.json({ message: 'Logout successful' });
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new ApiError('User not found', 404);
    }

    const resetToken = generateResetToken();
    const resetTokenExpiry = new Date(Date.now() + 1800000); // 30 minutes

    await user.update({
      resetToken,
      resetTokenExpiry,
    });

    // Send email with reset token
    await transporter.sendMail({
      to: email,
      subject: 'Password Reset Request',
      html: `<p>Click this link to reset your password: <a href="${process.env.FRONTEND_URL}/reset-password?token=${resetToken}">Reset Password</a></p>`,
    });

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOne({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          [Op.gt]: new Date(),
        },
      },
    });

    if (!user) {
      throw new ApiError('Invalid or expired reset token', 400);
    }

    const hashedPassword = await hashPassword(newPassword);
    await user.update({
      password: hashedPassword,
      resetToken: null,
      resetTokenExpiry: null,
    });

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.userId);

    if (!user) {
      throw new ApiError('User not found', 404);
    }

    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      subscription: user.subscription,
      preferences: user.preferences,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, preferences } = req.body;

    const user = await User.findByPk(req.user.userId);

    if (!user) {
      throw new ApiError('User not found', 404);
    }

    await user.update({
      firstName: firstName || user.firstName,
      lastName: lastName || user.lastName,
      preferences: preferences || user.preferences,
    });

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  signup,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
};
