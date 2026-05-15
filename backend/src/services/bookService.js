import prisma from '../config/database.js';
import cloudinary from '../config/cloudinary.js';
import { getPaginationParams, createPaginationMeta } from '../utils/helpers.js';

export const getBooks = async (filters = {}) => {
  const { page = 1, limit = 10, search, genre, author } = filters;
  const { skip, take } = getPaginationParams(page, limit);
  
  const where = {};
  
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { author: { contains: search, mode: 'insensitive' } },
      { isbn: { contains: search, mode: 'insensitive' } },
    ];
  }
  
  if (genre) {
    where.genre = { contains: genre, mode: 'insensitive' };
  }
  
  if (author) {
    where.author = { contains: author, mode: 'insensitive' };
  }
  
  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.book.count({ where }),
  ]);
  
  return {
    books,
    pagination: createPaginationMeta(total, parseInt(page), parseInt(limit)),
  };
};

export const getBookById = async (id) => {
  const book = await prisma.book.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          loans: { where: { status: 'ACTIVE' } },
          reservations: { where: { status: 'PENDING' } },
        },
      },
    },
  });
  
  if (!book) {
    throw new Error('Book not found');
  }
  
  return book;
};

export const createBook = async (bookData) => {
  const { totalCopies = 1 } = bookData;
  
  const book = await prisma.book.create({
    data: {
      ...bookData,
      availableCopies: totalCopies,
    },
  });
  
  return book;
};

export const updateBook = async (id, bookData) => {
  const existingBook = await prisma.book.findUnique({ where: { id } });
  
  if (!existingBook) {
    throw new Error('Book not found');
  }
  
  // If totalCopies is updated, adjust availableCopies
  if (bookData.totalCopies !== undefined) {
    const difference = bookData.totalCopies - existingBook.totalCopies;
    bookData.availableCopies = Math.max(0, existingBook.availableCopies + difference);
  }
  
  const book = await prisma.book.update({
    where: { id },
    data: bookData,
  });
  
  return book;
};

export const deleteBook = async (id) => {
  const book = await prisma.book.findUnique({
    where: { id },
    include: {
      loans: { where: { status: 'ACTIVE' } },
    },
  });
  
  if (!book) {
    throw new Error('Book not found');
  }
  
  if (book.loans.length > 0) {
    throw new Error('Cannot delete book with active loans');
  }
  
  await prisma.book.delete({ where: { id } });
  
  return true;
};

export const uploadBookCover = async (bookId, file) => {
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  
  if (!book) {
    throw new Error('Book not found');
  }
  
  // Upload to Cloudinary
  const result = await new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'library/book-covers',
        public_id: `book_${bookId}`,
        overwrite: true,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    uploadStream.end(file.buffer);
  });
  
  // Update book with cover URL
  const updatedBook = await prisma.book.update({
    where: { id: bookId },
    data: { coverImage: result.secure_url },
  });
  
  return updatedBook;
};
