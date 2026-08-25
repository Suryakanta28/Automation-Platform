import { validationResult } from 'express-validator';
import { authService } from '../services/authService.js';

export const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const user = await authService.register(req.body);
    return res.status(201).json({ user });
  } catch (error) {
    return res.status(error.statusCode || 500).json({ message: error.message || 'Registration failed.' });
  }
};

export const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const result = await authService.login(req.body);
    return res.json(result);
  } catch (error) {
    return res.status(error.statusCode || 500).json({ message: error.message || 'Login failed.' });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await authService.me(req.user.id);
    return res.json({ user });
  } catch (error) {
    return res.status(error.statusCode || 500).json({ message: error.message || 'Unable to load profile.' });
  }
};
