import { apiResponse } from '../utils/helpers.js';

export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  
  // Prisma errors
  if (err.code === 'P2002') {
    return res.status(409).json(apiResponse(false, null, 'Duplicate entry. Record already exists.'));
  }
  
  if (err.code === 'P2025') {
    return res.status(404).json(apiResponse(false, null, 'Record not found'));
  }
  
  // Validation errors
  if (err.name === 'ZodError') {
    return res.status(400).json(apiResponse(false, err.errors, 'Validation failed'));
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json(apiResponse(false, null, 'Invalid token'));
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(apiResponse(false, null, 'Token expired'));
  }
  
  // Multer errors
  if (err.name === 'MulterError') {
    return res.status(400).json(apiResponse(false, null, err.message));
  }
  
  // Default error
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';
  
  res.status(statusCode).json(apiResponse(false, null, message));
};

export const notFound = (req, res) => {
  res.status(404).json(apiResponse(false, null, 'Route not found'));
};
