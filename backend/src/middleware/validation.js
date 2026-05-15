import { z } from 'zod';
import { apiResponse } from '../utils/helpers.js';

export const validate = (schema) => {
  return async (req, res, next) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json(apiResponse(false, error.errors, 'Validation failed'));
      }
      next(error);
    }
  };
};

// Common validation schemas
export const schemas = {
  register: z.object({
    body: z.object({
      name: z.string().min(2).max(100),
      email: z.string().email(),
      password: z.string().min(6).max(100),
      role: z.enum(['ADMIN', 'LIBRARIAN', 'MEMBER']).optional(),
    }),
  }),
  
  login: z.object({
    body: z.object({
      email: z.string().email(),
      password: z.string(),
    }),
  }),
  
  createBook: z.object({
    body: z.object({
      title: z.string().min(1).max(255),
      author: z.string().min(1).max(255),
      isbn: z.string().min(10).max(13),
      genre: z.string().min(1).max(100),
      publisher: z.string().max(255).optional(),
      publishYear: z.number().int().min(1000).max(new Date().getFullYear() + 1).optional(),
      totalCopies: z.number().int().min(1).default(1),
      description: z.string().optional(),
    }),
  }),
  
  updateBook: z.object({
    body: z.object({
      title: z.string().min(1).max(255).optional(),
      author: z.string().min(1).max(255).optional(),
      genre: z.string().min(1).max(100).optional(),
      publisher: z.string().max(255).optional(),
      publishYear: z.number().int().min(1000).max(new Date().getFullYear() + 1).optional(),
      totalCopies: z.number().int().min(1).optional(),
      description: z.string().optional(),
    }),
  }),
  
  createMember: z.object({
    body: z.object({
      name: z.string().min(2).max(100),
      email: z.string().email(),
      password: z.string().min(6).max(100),
      membershipType: z.enum(['STUDENT', 'FACULTY', 'PUBLIC']),
      phone: z.string().optional(),
      address: z.string().optional(),
      expiryDate: z.string().datetime().optional(),
    }),
  }),
  
  issueLoan: z.object({
    body: z.object({
      bookId: z.string().uuid(),
      memberId: z.string().uuid(),
      dueDate: z.string().datetime().optional(),
    }),
  }),
  
  createReservation: z.object({
    body: z.object({
      bookId: z.string().uuid(),
    }),
  }),
};
