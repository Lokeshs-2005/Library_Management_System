import prisma from '../config/database.js';
import { addDays, getPaginationParams, createPaginationMeta } from '../utils/helpers.js';
import { calculateFine, canMemberBorrow } from '../utils/fineCalculator.js';
import { sendEmail } from '../config/email.js';

const LOAN_DURATION_DAYS = parseInt(process.env.LOAN_DURATION_DAYS || '14');
const MAX_RENEWALS = parseInt(process.env.MAX_RENEWALS || '2');

export const getLoans = async (filters = {}) => {
  const { page = 1, limit = 10, status, memberId, overdue } = filters;
  const { skip, take } = getPaginationParams(page, limit);
  
  const where = {};
  
  if (status) {
    where.status = status;
  }
  
  if (memberId) {
    where.memberId = memberId;
  }
  
  if (overdue === 'true') {
    where.status = 'OVERDUE';
  }
  
  const [loans, total] = await Promise.all([
    prisma.loan.findMany({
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
        fines: true,
      },
      orderBy: { issuedAt: 'desc' },
    }),
    prisma.loan.count({ where }),
  ]);
  
  return {
    loans,
    pagination: createPaginationMeta(total, parseInt(page), parseInt(limit)),
  };
};

export const issueLoan = async (loanData, issuedBy) => {
  const { bookId, memberId, dueDate } = loanData;
  
  // Check book availability
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) {
    throw new Error('Book not found');
  }
  
  if (book.availableCopies < 1) {
    throw new Error('Book is not available');
  }
  
  // Check member status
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
  
  if (member.expiryDate && new Date(member.expiryDate) < new Date()) {
    throw new Error('Member membership has expired');
  }
  
  // Check unpaid fines
  const fineCheck = await canMemberBorrow(prisma, memberId);
  if (!fineCheck.canBorrow) {
    throw new Error(`Member has unpaid fines of ₹${fineCheck.unpaidAmount}. Maximum allowed is ₹${fineCheck.maxAllowed}`);
  }
  
  // Create loan
  const calculatedDueDate = dueDate ? new Date(dueDate) : addDays(new Date(), LOAN_DURATION_DAYS);
  
  const loan = await prisma.$transaction(async (tx) => {
    const newLoan = await tx.loan.create({
      data: {
        bookId,
        memberId,
        dueDate: calculatedDueDate,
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
    
    // Decrease available copies
    await tx.book.update({
      where: { id: bookId },
      data: { availableCopies: { decrement: 1 } },
    });
    
    // Create audit log
    await tx.auditLog.create({
      data: {
        userId: issuedBy,
        action: 'ISSUE_LOAN',
        entity: 'Loan',
        entityId: newLoan.id,
        metadata: { bookId, memberId },
      },
    });
    
    return newLoan;
  });
  
  // Send email notification
  try {
    await sendEmail({
      to: member.user.email,
      subject: 'Book Issued Successfully',
      html: `
        <h2>Book Issued</h2>
        <p>Dear ${member.user.name},</p>
        <p>The following book has been issued to you:</p>
        <ul>
          <li><strong>Title:</strong> ${book.title}</li>
          <li><strong>Author:</strong> ${book.author}</li>
          <li><strong>Due Date:</strong> ${calculatedDueDate.toLocaleDateString()}</li>
        </ul>
        <p>Please return the book on or before the due date to avoid fines.</p>
      `,
    });
  } catch (error) {
    console.error('Failed to send email:', error);
  }
  
  return loan;
};

export const returnLoan = async (loanId, returnedBy) => {
  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: {
      book: true,
      member: {
        include: {
          user: true,
        },
      },
    },
  });
  
  if (!loan) {
    throw new Error('Loan not found');
  }
  
  if (loan.status === 'RETURNED') {
    throw new Error('Loan already returned');
  }
  
  const returnDate = new Date();
  
  // Calculate fine if overdue
  const fineData = calculateFine(loan.dueDate, returnDate);
  
  const updatedLoan = await prisma.$transaction(async (tx) => {
    // Update loan status
    const updated = await tx.loan.update({
      where: { id: loanId },
      data: {
        returnedAt: returnDate,
        status: 'RETURNED',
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
    
    // Increase available copies
    await tx.book.update({
      where: { id: loan.bookId },
      data: { availableCopies: { increment: 1 } },
    });
    
    // Create fine if overdue
    if (fineData.fineAmount > 0) {
      await tx.fine.create({
        data: {
          loanId,
          memberId: loan.memberId,
          amount: fineData.fineAmount,
          reason: fineData.reason,
        },
      });
    }
    
    // Check for pending reservations
    const pendingReservation = await tx.reservation.findFirst({
      where: {
        bookId: loan.bookId,
        status: 'PENDING',
      },
      orderBy: { reservedAt: 'asc' },
      include: {
        member: {
          include: {
            user: true,
          },
        },
      },
    });
    
    if (pendingReservation) {
      // Notify the next person in queue
      await tx.notification.create({
        data: {
          memberId: pendingReservation.memberId,
          message: `The book "${loan.book.title}" is now available for you`,
          type: 'RESERVATION_READY',
        },
      });
      
      // Send email
      try {
        await sendEmail({
          to: pendingReservation.member.user.email,
          subject: 'Reserved Book Available',
          html: `
            <h2>Your Reserved Book is Available</h2>
            <p>Dear ${pendingReservation.member.user.name},</p>
            <p>The book "${loan.book.title}" by ${loan.book.author} is now available.</p>
            <p>Please visit the library to collect it.</p>
          `,
        });
      } catch (error) {
        console.error('Failed to send email:', error);
      }
    }
    
    // Create audit log
    await tx.auditLog.create({
      data: {
        userId: returnedBy,
        action: 'RETURN_LOAN',
        entity: 'Loan',
        entityId: loanId,
        metadata: { fine: fineData.fineAmount },
      },
    });
    
    return updated;
  });
  
  return { loan: updatedLoan, fine: fineData };
};

export const renewLoan = async (loanId, renewedBy) => {
  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: {
      book: true,
      member: {
        include: {
          user: true,
        },
      },
    },
  });
  
  if (!loan) {
    throw new Error('Loan not found');
  }
  
  if (loan.status !== 'ACTIVE') {
    throw new Error('Only active loans can be renewed');
  }
  
  if (loan.renewCount >= MAX_RENEWALS) {
    throw new Error(`Maximum ${MAX_RENEWALS} renewals allowed`);
  }
  
  // Check for pending reservations
  const pendingReservations = await prisma.reservation.count({
    where: {
      bookId: loan.bookId,
      status: 'PENDING',
    },
  });
  
  if (pendingReservations > 0) {
    throw new Error('Cannot renew. Book has pending reservations');
  }
  
  const newDueDate = addDays(loan.dueDate, LOAN_DURATION_DAYS);
  
  const updatedLoan = await prisma.$transaction(async (tx) => {
    const updated = await tx.loan.update({
      where: { id: loanId },
      data: {
        dueDate: newDueDate,
        renewCount: { increment: 1 },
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
    
    // Create audit log
    await tx.auditLog.create({
      data: {
        userId: renewedBy,
        action: 'RENEW_LOAN',
        entity: 'Loan',
        entityId: loanId,
        metadata: { newDueDate },
      },
    });
    
    return updated;
  });
  
  return updatedLoan;
};

export const getOverdueLoans = async () => {
  const loans = await prisma.loan.findMany({
    where: {
      status: 'OVERDUE',
    },
    include: {
      book: {
        select: {
          title: true,
          author: true,
          isbn: true,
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
    orderBy: { dueDate: 'asc' },
  });
  
  return loans;
};

export const getMyLoans = async (userId, filters = {}) => {
  const { page = 1, limit = 10, status } = filters;
  const { skip, take } = getPaginationParams(page, limit);
  
  // Find member by userId
  const member = await prisma.member.findUnique({
    where: { userId },
  });
  
  if (!member) {
    throw new Error('Member not found');
  }
  
  const where = { memberId: member.id };
  
  if (status) {
    where.status = status;
  }
  
  const [loans, total] = await Promise.all([
    prisma.loan.findMany({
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
            coverImage: true,
          },
        },
        fines: true,
      },
      orderBy: { issuedAt: 'desc' },
    }),
    prisma.loan.count({ where }),
  ]);
  
  return {
    loans,
    pagination: createPaginationMeta(total, parseInt(page), parseInt(limit)),
  };
};
