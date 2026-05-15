import { calculateDaysDifference } from './helpers.js';

const FINE_PER_DAY = parseFloat(process.env.FINE_PER_DAY || '2');

export const calculateFine = (dueDate, returnDate = new Date()) => {
  const due = new Date(dueDate);
  const returned = new Date(returnDate);
  
  if (returned <= due) {
    return 0;
  }
  
  const overdueDays = calculateDaysDifference(due, returned);
  const fineAmount = overdueDays * FINE_PER_DAY;
  
  return {
    overdueDays,
    fineAmount,
    reason: `Overdue by ${overdueDays} day(s) at ₹${FINE_PER_DAY}/day`,
  };
};

export const canMemberBorrow = async (prisma, memberId) => {
  const MAX_UNPAID_FINE = parseFloat(process.env.MAX_UNPAID_FINE || '100');
  
  const unpaidFines = await prisma.fine.aggregate({
    where: {
      memberId,
      status: 'UNPAID',
    },
    _sum: {
      amount: true,
    },
  });
  
  const totalUnpaid = unpaidFines._sum.amount || 0;
  
  return {
    canBorrow: totalUnpaid < MAX_UNPAID_FINE,
    unpaidAmount: totalUnpaid,
    maxAllowed: MAX_UNPAID_FINE,
  };
};
