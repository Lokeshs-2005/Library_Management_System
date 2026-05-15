import prisma from '../config/database.js';

export const getDashboardStats = async () => {
  const [
    totalBooks,
    totalMembers,
    activeLoans,
    overdueLoans,
    totalFineRevenue,
    unpaidFines,
    pendingReservations,
  ] = await Promise.all([
    prisma.book.count(),
    prisma.member.count({ where: { status: 'ACTIVE' } }),
    prisma.loan.count({ where: { status: 'ACTIVE' } }),
    prisma.loan.count({ where: { status: 'OVERDUE' } }),
    prisma.fine.aggregate({
      where: { status: 'PAID' },
      _sum: { amount: true },
    }),
    prisma.fine.aggregate({
      where: { status: 'UNPAID' },
      _sum: { amount: true },
    }),
    prisma.reservation.count({ where: { status: 'PENDING' } }),
  ]);
  
  const totalCopies = await prisma.book.aggregate({
    _sum: {
      totalCopies: true,
      availableCopies: true,
    },
  });
  
  return {
    totalBooks,
    totalCopies: totalCopies._sum.totalCopies || 0,
    availableCopies: totalCopies._sum.availableCopies || 0,
    totalMembers,
    activeLoans,
    overdueLoans,
    pendingReservations,
    fineRevenue: totalFineRevenue._sum.amount || 0,
    unpaidFines: unpaidFines._sum.amount || 0,
  };
};

export const getTopBooks = async (limit = 10) => {
  const topBooks = await prisma.loan.groupBy({
    by: ['bookId'],
    _count: {
      bookId: true,
    },
    orderBy: {
      _count: {
        bookId: 'desc',
      },
    },
    take: limit,
  });
  
  const bookIds = topBooks.map((item) => item.bookId);
  const books = await prisma.book.findMany({
    where: {
      id: { in: bookIds },
    },
  });
  
  const booksMap = books.reduce((acc, book) => {
    acc[book.id] = book;
    return acc;
  }, {});
  
  return topBooks.map((item) => ({
    book: booksMap[item.bookId],
    borrowCount: item._count.bookId,
  }));
};

export const getOverdueReport = async () => {
  const overdueLoans = await prisma.loan.findMany({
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
      fines: true,
    },
    orderBy: { dueDate: 'asc' },
  });
  
  const totalOverdue = overdueLoans.length;
  const totalFines = overdueLoans.reduce((sum, loan) => {
    const loanFines = loan.fines.reduce((fineSum, fine) => fineSum + fine.amount, 0);
    return sum + loanFines;
  }, 0);
  
  return {
    overdueLoans,
    summary: {
      totalOverdue,
      totalFines,
    },
  };
};

export const getFineRevenueReport = async (startDate, endDate) => {
  const where = {
    status: 'PAID',
  };
  
  if (startDate || endDate) {
    where.paidAt = {};
    if (startDate) where.paidAt.gte = new Date(startDate);
    if (endDate) where.paidAt.lte = new Date(endDate);
  }
  
  const [fines, summary] = await Promise.all([
    prisma.fine.findMany({
      where,
      include: {
        loan: {
          include: {
            book: {
              select: {
                title: true,
                author: true,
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
      orderBy: { paidAt: 'desc' },
    }),
    prisma.fine.aggregate({
      where,
      _sum: { amount: true },
      _count: { _all: true },
    }),
  ]);
  
  return {
    fines,
    summary: {
      totalRevenue: summary._sum.amount || 0,
      totalFines: summary._count._all,
    },
  };
};

export const getNewMembersReport = async (startDate, endDate) => {
  const where = {};
  
  if (startDate || endDate) {
    where.joinDate = {};
    if (startDate) where.joinDate.gte = new Date(startDate);
    if (endDate) where.joinDate.lte = new Date(endDate);
  }
  
  const [members, summary] = await Promise.all([
    prisma.member.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { joinDate: 'desc' },
    }),
    prisma.member.groupBy({
      by: ['membershipType'],
      where,
      _count: {
        membershipType: true,
      },
    }),
  ]);
  
  const byType = summary.reduce((acc, item) => {
    acc[item.membershipType] = item._count.membershipType;
    return acc;
  }, {});
  
  return {
    members,
    summary: {
      total: members.length,
      byType,
    },
  };
};

export const getBorrowingTrends = async (days = 30) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const loans = await prisma.loan.groupBy({
    by: ['issuedAt'],
    where: {
      issuedAt: {
        gte: startDate,
      },
    },
    _count: {
      id: true,
    },
  });
  
  // Group by date
  const trendData = loans.reduce((acc, item) => {
    const date = new Date(item.issuedAt).toISOString().split('T')[0];
    if (!acc[date]) {
      acc[date] = 0;
    }
    acc[date] += item._count.id;
    return acc;
  }, {});
  
  return Object.entries(trendData).map(([date, count]) => ({
    date,
    count,
  }));
};
