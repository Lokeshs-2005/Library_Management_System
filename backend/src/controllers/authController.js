import * as authService from '../services/authService.js';
import { apiResponse } from '../utils/helpers.js';

export const register = async (req, res, next) => {
  try {
    const user = await authService.register(req.body);
    res.status(201).json(apiResponse(true, user, 'User registered successfully'));
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json(apiResponse(true, result, 'Login successful'));
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refreshAccessToken(refreshToken);
    res.json(apiResponse(true, result, 'Token refreshed successfully'));
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const token = req.headers.authorization.substring(7);
    await authService.logout(req.user.userId, token);
    res.json(apiResponse(true, null, 'Logout successful'));
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.user.userId, req.body);
    res.json(apiResponse(true, user, 'Profile updated successfully'));
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    await authService.changePassword(req.user.userId, req.body);
    res.json(apiResponse(true, null, 'Password changed successfully'));
  } catch (error) {
    next(error);
  }
};
