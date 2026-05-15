import jwt from 'jsonwebtoken';
import redis from '../config/redis.js';
import { apiResponse } from '../utils/helpers.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(apiResponse(false, null, 'No token provided'));
    }
    
    const token = authHeader.substring(7);
    
    // Check if token is blacklisted
    const isBlacklisted = await redis.get(`blacklist:${token}`);
    if (isBlacklisted) {
      return res.status(401).json(apiResponse(false, null, 'Token has been revoked'));
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json(apiResponse(false, null, 'Token expired'));
    }
    return res.status(401).json(apiResponse(false, null, 'Invalid token'));
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json(apiResponse(false, null, 'Unauthorized'));
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json(apiResponse(false, null, 'Insufficient permissions'));
    }
    
    next();
  };
};
