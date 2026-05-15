import * as bookService from '../services/bookService.js';
import { apiResponse } from '../utils/helpers.js';

export const getBooks = async (req, res, next) => {
  try {
    const result = await bookService.getBooks(req.query);
    res.json(apiResponse(true, result.books, 'Books retrieved successfully', result.pagination));
  } catch (error) {
    next(error);
  }
};

export const getBookById = async (req, res, next) => {
  try {
    const book = await bookService.getBookById(req.params.id);
    res.json(apiResponse(true, book, 'Book retrieved successfully'));
  } catch (error) {
    next(error);
  }
};

export const createBook = async (req, res, next) => {
  try {
    const book = await bookService.createBook(req.body);
    res.status(201).json(apiResponse(true, book, 'Book created successfully'));
  } catch (error) {
    next(error);
  }
};

export const updateBook = async (req, res, next) => {
  try {
    const book = await bookService.updateBook(req.params.id, req.body);
    res.json(apiResponse(true, book, 'Book updated successfully'));
  } catch (error) {
    next(error);
  }
};

export const deleteBook = async (req, res, next) => {
  try {
    await bookService.deleteBook(req.params.id);
    res.json(apiResponse(true, null, 'Book deleted successfully'));
  } catch (error) {
    next(error);
  }
};

export const uploadCover = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json(apiResponse(false, null, 'No file uploaded'));
    }
    
    const book = await bookService.uploadBookCover(req.params.id, req.file);
    res.json(apiResponse(true, book, 'Cover uploaded successfully'));
  } catch (error) {
    next(error);
  }
};
