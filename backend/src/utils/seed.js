import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcryptjs';
import prisma from '../config/database.js';
import { generateMemberId, addDays } from './helpers.js';

const sampleBooks = [
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061120084', genre: 'Fiction', publisher: 'HarperCollins', publishYear: 1960, totalCopies: 3, description: 'A classic of modern American literature.' },
  { title: '1984', author: 'George Orwell', isbn: '9780451524935', genre: 'Dystopian', publisher: 'Signet Classic', publishYear: 1949, totalCopies: 2, description: 'A dystopian social science fiction novel.' },
  { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '9780141439518', genre: 'Romance', publisher: 'Penguin Classics', publishYear: 1813, totalCopies: 2, description: 'A romantic novel of manners.' },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', genre: 'Fiction', publisher: 'Scribner', publishYear: 1925, totalCopies: 3, description: 'A novel about the American Dream.' },
  { title: 'Harry Potter and the Sorcerer\'s Stone', author: 'J.K. Rowling', isbn: '9780590353427', genre: 'Fantasy', publisher: 'Scholastic', publishYear: 1997, totalCopies: 5, description: 'The first book in the Harry Potter series.' },
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '9780547928227', genre: 'Fantasy', publisher: 'Houghton Mifflin', publishYear: 1937, totalCopies: 2, description: 'A fantasy novel and children\'s book.' },
  { title: 'The Catcher in the Rye', author: 'J.D. Salinger', isbn: '9780316769174', genre: 'Fiction', publisher: 'Little, Brown', publishYear: 1951, totalCopies: 2, description: 'A story about teenage rebellion.' },
  { title: 'The Lord of the Rings', author: 'J.R.R. Tolkien', isbn: '9780544003415', genre: 'Fantasy', publisher: 'Houghton Mifflin', publishYear: 1954, totalCopies: 3, description: 'An epic high-fantasy novel.' },
  { title: 'Animal Farm', author: 'George Orwell', isbn: '9780451526342', genre: 'Political Satire', publisher: 'Signet Classic', publishYear: 1945, totalCopies: 2, description: 'An allegorical novella.' },
  { title: 'Brave New World', author: 'Aldous Huxley', isbn: '9780060850524', genre: 'Dystopian', publisher: 'Harper Perennial', publishYear: 1932, totalCopies: 2, description: 'A dystopian novel set in a futuristic World State.' },
  { title: 'The Chronicles of Narnia', author: 'C.S. Lewis', isbn: '9780066238500', genre: 'Fantasy', publisher: 'HarperCollins', publishYear: 1950, totalCopies: 3, description: 'A series of seven fantasy novels.' },
  { title: 'Jane Eyre', author: 'Charlotte Brontë', isbn: '9780141441146', genre: 'Romance', publisher: 'Penguin Classics', publishYear: 1847, totalCopies: 2, description: 'A novel about the experiences of its eponymous heroine.' },
  { title: 'Wuthering Heights', author: 'Emily Brontë', isbn: '9780141439556', genre: 'Gothic', publisher: 'Penguin Classics', publishYear: 1847, totalCopies: 2, description: 'A novel about passion and revenge.' },
  { title: 'Moby-Dick', author: 'Herman Melville', isbn: '9780142437247', genre: 'Adventure', publisher: 'Penguin Classics', publishYear: 1851, totalCopies: 2, description: 'The narrative of Captain Ahab.' },
  { title: 'The Odyssey', author: 'Homer', isbn: '9780140268867', genre: 'Epic', publisher: 'Penguin Classics', publishYear: -800, totalCopies: 2, description: 'An ancient Greek epic poem.' },
  { title: 'Crime and Punishment', author: 'Fyodor Dostoevsky', isbn: '9780143058144', genre: 'Psychological Fiction', publisher: 'Penguin Classics', publishYear: 1866, totalCopies: 2, description: 'A novel about moral dilemmas.' },
  { title: 'The Brothers Karamazov', author: 'Fyodor Dostoevsky', isbn: '9780374528379', genre: 'Philosophical', publisher: 'Farrar, Straus and Giroux', publishYear: 1880, totalCopies: 2, description: 'A philosophical novel.' },
  { title: 'War and Peace', author: 'Leo Tolstoy', isbn: '9780199232765', genre: 'Historical', publisher: 'Oxford University Press', publishYear: 1869, totalCopies: 2, description: 'A novel that chronicles the French invasion of Russia.' },
  { title: 'The Divine Comedy', author: 'Dante Alighieri', isbn: '9780142437223', genre: 'Epic Poetry', publisher: 'Penguin Classics', publishYear: 1320, totalCopies: 2, description: 'An Italian narrative poem.' },
  { title: 'Don Quixote', author: 'Miguel de Cervantes', isbn: '9780060934347', genre: 'Satire', publisher: 'HarperCollins', publishYear: 1605, totalCopies: 2, description: 'A Spanish novel about a man who loses his sanity.' },
];

async function seed() {
  console.log('🌱 Starting seed...');
  
  try {
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await prisma.auditLog.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.fine.deleteMany();
    await prisma.reservation.deleteMany();
    await prisma.loan.deleteMany();
    await prisma.book.deleteMany();
    await prisma.member.deleteMany();
    await prisma.user.deleteMany();
    
    // Create users
    console.log('👤 Creating users...');
    const passwordHash = await bcrypt.hash('Admin@123', 10);
    
    const admin = await prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@library.com',
        passwordHash,
        role: 'ADMIN',
      },
    });
    
    const librarian = await prisma.user.create({
      data: {
        name: 'Librarian User',
        email: 'librarian@library.com',
        passwordHash: await bcrypt.hash('Librarian@123', 10),
        role: 'LIBRARIAN',
      },
    });
    
    // Create members
    console.log('👥 Creating members...');
    const memberUsers = await Promise.all([
      prisma.user.create({
        data: {
          name: 'John Doe',
          email: 'john@example.com',
          passwordHash: await bcrypt.hash('Member@123', 10),
          role: 'MEMBER',
        },
      }),
      prisma.user.create({
        data: {
          name: 'Jane Smith',
          email: 'jane@example.com',
          passwordHash: await bcrypt.hash('Member@123', 10),
          role: 'MEMBER',
        },
      }),
      prisma.user.create({
        data: {
          name: 'Bob Johnson',
          email: 'bob@example.com',
          passwordHash: await bcrypt.hash('Member@123', 10),
          role: 'MEMBER',
        },
      }),
      prisma.user.create({
        data: {
          name: 'Alice Williams',
          email: 'alice@example.com',
          passwordHash: await bcrypt.hash('Member@123', 10),
          role: 'MEMBER',
        },
      }),
      prisma.user.create({
        data: {
          name: 'Charlie Brown',
          email: 'charlie@example.com',
          passwordHash: await bcrypt.hash('Member@123', 10),
          role: 'MEMBER',
        },
      }),
    ]);
    
    const members = await Promise.all(
      memberUsers.map((user, index) =>
        prisma.member.create({
          data: {
            userId: user.id,
            memberId: generateMemberId(),
            membershipType: ['STUDENT', 'FACULTY', 'PUBLIC', 'STUDENT', 'FACULTY'][index],
            phone: `+91-98765432${index}0`,
            address: `${index + 1}23 Main Street, City`,
            expiryDate: addDays(new Date(), 365),
          },
        })
      )
    );
    
    // Create books
    console.log('📚 Creating books...');
    const books = await Promise.all(
      sampleBooks.map((book) =>
        prisma.book.create({
          data: {
            ...book,
            availableCopies: book.totalCopies,
          },
        })
      )
    );
    
    // Create some loans
    console.log('📖 Creating sample loans...');
    await prisma.loan.create({
      data: {
        bookId: books[0].id,
        memberId: members[0].id,
        dueDate: addDays(new Date(), 14),
      },
    });
    
    await prisma.book.update({
      where: { id: books[0].id },
      data: { availableCopies: { decrement: 1 } },
    });
    
    await prisma.loan.create({
      data: {
        bookId: books[1].id,
        memberId: members[1].id,
        dueDate: addDays(new Date(), 10),
      },
    });
    
    await prisma.book.update({
      where: { id: books[1].id },
      data: { availableCopies: { decrement: 1 } },
    });
    
    // Create an overdue loan
    await prisma.loan.create({
      data: {
        bookId: books[2].id,
        memberId: members[2].id,
        dueDate: addDays(new Date(), -5),
        status: 'OVERDUE',
      },
    });
    
    await prisma.book.update({
      where: { id: books[2].id },
      data: { availableCopies: { decrement: 1 } },
    });
    
    console.log('✅ Seed completed successfully!');
    console.log('\n📝 Default credentials:');
    console.log('Admin: admin@library.com / Admin@123');
    console.log('Librarian: librarian@library.com / Librarian@123');
    console.log('Member: john@example.com / Member@123');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seed();
