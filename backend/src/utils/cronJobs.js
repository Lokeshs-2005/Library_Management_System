import cron from 'node-cron';
import prisma from '../config/database.js';
import { sendEmail } from '../config/email.js';
import { addDays } from './helpers.js';

// Run daily at 9 AM
export const startCronJobs = () => {
  // Mark overdue loans
  cron.schedule('0 9 * * *', async () => {
    console.log('🕐 Running overdue loan check...');
    
    try {
      const now = new Date();
      
      const overdueLoans = await prisma.loan.updateMany({
        where: {
          status: 'ACTIVE',
          dueDate: {
            lt: now,
          },
        },
        data: {
          status: 'OVERDUE',
        },
      });
      
      console.log(`✅ Marked ${overdueLoans.count} loans as overdue`);
    } catch (error) {
      console.error('❌ Error marking overdue loans:', error);
    }
  });
  
  // Send due date reminders (3 days before)
  cron.schedule('0 9 * * *', async () => {
    console.log('🕐 Sending due date reminders...');
    
    try {
      const threeDaysFromNow = addDays(new Date(), 3);
      const startOfDay = new Date(threeDaysFromNow.setHours(0, 0, 0, 0));
      const endOfDay = new Date(threeDaysFromNow.setHours(23, 59, 59, 999));
      
      const upcomingDueLoans = await prisma.loan.findMany({
        where: {
          status: 'ACTIVE',
          dueDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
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
      
      for (const loan of upcomingDueLoans) {
        try {
          await sendEmail({
            to: loan.member.user.email,
            subject: 'Book Due Date Reminder',
            html: `
              <h2>Due Date Reminder</h2>
              <p>Dear ${loan.member.user.name},</p>
              <p>This is a reminder that the following book is due in 3 days:</p>
              <ul>
                <li><strong>Title:</strong> ${loan.book.title}</li>
                <li><strong>Author:</strong> ${loan.book.author}</li>
                <li><strong>Due Date:</strong> ${loan.dueDate.toLocaleDateString()}</li>
              </ul>
              <p>Please return the book on time to avoid fines (₹2 per day).</p>
            `,
          });
          
          await prisma.notification.create({
            data: {
              memberId: loan.memberId,
              message: `Book "${loan.book.title}" is due in 3 days`,
              type: 'DUE_REMINDER',
            },
          });
        } catch (error) {
          console.error(`Failed to send reminder for loan ${loan.id}:`, error);
        }
      }
      
      console.log(`✅ Sent ${upcomingDueLoans.length} due date reminders`);
    } catch (error) {
      console.error('❌ Error sending reminders:', error);
    }
  });
  
  // Send overdue notifications
  cron.schedule('0 9 * * *', async () => {
    console.log('🕐 Sending overdue notifications...');
    
    try {
      const overdueLoans = await prisma.loan.findMany({
        where: {
          status: 'OVERDUE',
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
      
      for (const loan of overdueLoans) {
        const daysSinceDue = Math.ceil((new Date() - new Date(loan.dueDate)) / (1000 * 60 * 60 * 24));
        const fineAmount = daysSinceDue * 2;
        
        try {
          await sendEmail({
            to: loan.member.user.email,
            subject: 'Overdue Book Notice',
            html: `
              <h2>Overdue Book Notice</h2>
              <p>Dear ${loan.member.user.name},</p>
              <p>The following book is overdue:</p>
              <ul>
                <li><strong>Title:</strong> ${loan.book.title}</li>
                <li><strong>Author:</strong> ${loan.book.author}</li>
                <li><strong>Due Date:</strong> ${loan.dueDate.toLocaleDateString()}</li>
                <li><strong>Days Overdue:</strong> ${daysSinceDue}</li>
                <li><strong>Current Fine:</strong> ₹${fineAmount}</li>
              </ul>
              <p>Please return the book as soon as possible to avoid additional fines.</p>
            `,
          });
        } catch (error) {
          console.error(`Failed to send overdue notice for loan ${loan.id}:`, error);
        }
      }
      
      console.log(`✅ Sent ${overdueLoans.length} overdue notifications`);
    } catch (error) {
      console.error('❌ Error sending overdue notifications:', error);
    }
  });
  
  console.log('✅ Cron jobs started');
};
