import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const inMemoryUsers = [];

export const authService = {
  async register({ name, email, password, role = 'operator' }) {
    const existing = inMemoryUsers.find((user) => user.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      const error = new Error('User already exists');
      error.statusCode = 409;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = {
      id: `user_${Date.now()}`,
      name,
      email,
      password: hashedPassword,
      role,
      lastLogin: new Date().toISOString(),
    };

    inMemoryUsers.push(user);
    return this.safeUser(user);
  },

  async login({ email, password }) {
    const user = inMemoryUsers.find((entry) => entry.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.JWT_SECRET, {
      expiresIn: '7d',
    });

    user.lastLogin = new Date().toISOString();
    return {
      token,
      user: this.safeUser(user),
    };
  },

  async me(userId) {
    const user = inMemoryUsers.find((entry) => entry.id === userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return this.safeUser(user);
  },

  safeUser(user) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      lastLogin: user.lastLogin,
    };
  },
};

export const getUsersStore = () => inMemoryUsers;
