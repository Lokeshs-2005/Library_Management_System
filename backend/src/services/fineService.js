import prisma from '../config/database.js';
import { getPaginationParams, createPaginationMeta } from '../utils/helpers.js';

export const getFines = async (filters = {}) => {
  const { page = 1, limit = 10, status, memberId } = filters;
  const { skip, take } = getPaginationParams(page, limit);
  
  const where = {};
  
  if (status) {
    where.status = status;
  }
  
  if (memberId) {
    where.memberId = memberId;
  }
  
  const [fines, total] = await Promise.all([
    prisma.fine.findMany({
      where,
      skip,
      take,
      include: {
        loan: {
          include: {
            book: {
              select: {
                title: true,
                author: true,
                isbn: true,
              },
            },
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
      orderBy: { createdAt: 'desc' },
    }),
    prisma.fine.count({ where }),
  ]);
  
  return {
    fines,
    pagination: createPaginationMeta(total, parseInt(page), parseInt(limit)),
  };
};

export const getMemberFines = async (memberId) => {
  const member = await prisma.member.findUnique({ where: { id: memberId } });
  if (!member) {
    throw new Error('Member not found');
  }
  
  const fines = await prisma.fine.findMany({
    where: { memberId },
    include: {
      loan: {
        include: {
          book: {
            select: {
              title: true,
              author: true,
              isbn: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  
  const summary = await prisma.fine.aggregate({
    where: { memberId },
    _sum: {
      amount: true,
    },
    _count: {
      _all: true,
    },
  });
  
  const unpaidTotal = await prisma.fine.aggregate({
    where: {
      memberId,
      status: 'UNPAID',
    },
    _sum: {
      amount: true,
    },
  });
  
  return {
    fines,
    summary: {
      total: summary._sum.amount || 0,
      count: summary._count._all,
      unpaid: unpaidTotal._sum.amount || 0,
    },
  };
};

export const payFine = async (fineId, paidBy) => {
  const fine = await prisma.fine.findUnique({ where: { id: fineId } });
  
  if (!fine) {
    throw new Error('Fine not found');
  }
  
  if (fine.status === 'PAID') {
    throw new Error('Fine already paid');
  }
  
  if (fine.status === 'WAIVED') {
    throw new Error('Fine has been waived');
  }
  
  const updatedFine = await prisma.$transaction(async (tx) => {
    const updated = await tx.fine.update({
      where: { id: fineId },
      data: {
        status: 'PAID',
        paidAt: new Date(),
      },
      include: {
        loan: {
          include: {
            book: true,
          },
        },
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
        userId: paidBy,
        action: 'PAY_FINE',
        entity: 'Fine',
        entityId: fineId,
        metadata: { amount: fine.amount },
      },
    });
    
    return updated;
  });
  
  return updatedFine;
};

export const waiveFine = async (fineId, waivedBy) => {
  const fine = await prisma.fine.findUnique({ where: { id: fineId } });
  
  if (!fine) {
    throw new Error('Fine not found');
  }
  
  if (fine.status === 'PAID') {
    throw new Error('Cannot waive a paid fine');
  }
  
  if (fine.status === 'WAIVED') {
    throw new Error('Fine already waived');
  }
  
  const updatedFine = await prisma.$transaction(async (tx) => {
    const updated = await tx.fine.update({
      where: { id: fineId },
      data: {
        status: 'WAIVED',
      },
      include: {
        loan: {
          include: {
            book: true,
          },
        },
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
        userId: waivedBy,
        action: 'WAIVE_FINE',
        entity: 'Fine',
        entityId: fineId,
        metadata: { amount: fine.amount },
      },
    });
    
    return updated;
  });
  
  return updatedFine;
};

export const getMyFines = async (userId, filters = {}) => {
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
  
  const [fines, total] = await Promise.all([
    prisma.fine.findMany({
      where,
      skip,
      take,
      include: {
        loan: {
          include: {
            book: {
              select: {
                title: true,
                author: true,
                isbn: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.fine.count({ where }),
  ]);
  
  return {
    fines,
    pagination: createPaginationMeta(total, parseInt(page), parseInt(limit)),
  };
};
