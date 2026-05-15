import prisma from '../config/database.js';
import { getPaginationParams, createPaginationMeta } from '../utils/helpers.js';

export const getReservations = async (filters = {}) => {
  const { page = 1, limit = 10, status, memberId, bookId } = filters;
  const { skip, take } = getPaginationParams(page, limit);
  
  const where = {};
  
  if (status) {
    where.status = status;
  }
  
  if (memberId) {
    where.memberId = memberId;
  }
  
  if (bookId) {
    where.bookId = bookId;
  }
  
  const [reservations, total] = await Promise.all([
    prisma.reservation.findMany({
      where,
      skip,
      take,
      include: {
        book: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
            availableCopies: true,
            coverImage: true,
          },
        },
        member: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { reservedAt: 'asc' },
    }),
    prisma.reservation.count({ where }),
  ]);
  
  return {
    reservations,
    pagination: createPaginationMeta(total, parseInt(page), parseInt(limit)),
  };
};

export const createReservation = async (bookId, memberId) => {
  // Check if book exists
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) {
    throw new Error('Book not found');
  }
  
  // Check if member exists and is active
  const member = await prisma.member.findUnique({
    where: { id: memberId },
    include: { user: true },
  });
  
  if (!member) {
    throw new Error('Member not found');
  }
  
  if (member.status !== 'ACTIVE') {
    throw new Error(`Member is ${member.status.toLowerCase()}`);
  }
  
  // Check if member already has a pending reservation for this book
  const existingReservation = await prisma.reservation.findFirst({
    where: {
      bookId,
      memberId,
      status: 'PENDING',
    },
  });
  
  if (existingReservation) {
    throw new Error('You already have a pending reservation for this book');
  }
  
  // Check if member currently has this book on loan
  const activeLoan = await prisma.loan.findFirst({
    where: {
      bookId,
      memberId,
      status: 'ACTIVE',
    },
  });
  
  if (activeLoan) {
    throw new Error('You currently have this book on loan');
  }
  
  const reservation = await prisma.reservation.create({
    data: {
      bookId,
      memberId,
    },
    include: {
      book: {
        select: {
          id: true,
          title: true,
          author: true,
          isbn: true,
          availableCopies: true,
          coverImage: true,
        },
      },
      member: {
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });
  
  // Get queue position
  const queuePosition = await prisma.reservation.count({
    where: {
      bookId,
      status: 'PENDING',
      reservedAt: {
        lte: reservation.reservedAt,
      },
    },
  });
  
  return { ...reservation, queuePosition };
};

export const cancelReservation = async (reservationId, memberId) => {
  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
  });
  
  if (!reservation) {
    throw new Error('Reservation not found');
  }
  
  if (reservation.memberId !== memberId) {
    throw new Error('Unauthorized to cancel this reservation');
  }
  
  if (reservation.status !== 'PENDING') {
    throw new Error('Only pending reservations can be cancelled');
  }
  
  const updatedReservation = await prisma.reservation.update({
    where: { id: reservationId },
    data: {
      status: 'CANCELLED',
    },
    include: {
      book: true,
      member: {
        include: {
          user: true,
        },
      },
    },
  });
  
  return updatedReservation;
};

export const getBookReservationQueue = async (bookId) => {
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) {
    throw new Error('Book not found');
  }
  
  const reservations = await prisma.reservation.findMany({
    where: {
      bookId,
      status: 'PENDING',
    },
    include: {
      member: {
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
    },
    orderBy: { reservedAt: 'asc' },
  });
  
  return reservations.map((reservation, index) => ({
    ...reservation,
    queuePosition: index + 1,
  }));
};
