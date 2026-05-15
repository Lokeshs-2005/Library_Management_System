# 📚 Library Management System

A full-stack library management system with role-based access control, fine management, reservations, and comprehensive reporting.

![Status](https://img.shields.io/badge/status-production--ready-brightgreen)
![Version](https://img.shields.io/badge/version-2.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 👨‍💼 Admin & Librarian Features
- 📊 **Dashboard** - Real-time statistics and analytics
- 📚 **Books Management** - CRUD operations with cover image upload
- 👥 **Members Management** - Complete member lifecycle management
- 📖 **Loans Management** - Issue, return, and renew books
- 💰 **Fines Management** - Automatic calculation and payment tracking
- 🔖 **Reservations** - Queue management with notifications
- 📈 **Reports** - Comprehensive analytics and charts

### 👤 Member Features
- 📚 **Browse Books** - Search and reserve books
- 📖 **My Loans** - View and renew borrowed books
- 💰 **My Fines** - View and pay fines
- 🔖 **My Reservations** - Manage book reservations
- 👤 **Profile Management** - Update profile and change password

### 🔐 Security Features
- JWT-based authentication
- Role-based access control (Admin, Librarian, Member)
- Password hashing with bcrypt
- Session management with Redis
- Rate limiting on sensitive endpoints

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router v6** - Routing
- **React Query** - Data fetching and caching
- **React Hot Toast** - Notifications
- **Recharts** - Data visualization

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma ORM** - Database toolkit
- **JWT** - Authentication
- **Redis** - Caching (optional)
- **Nodemailer** - Email notifications
- **Cloudinary** - Image storage (optional)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis (optional)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/library-management-system.git
cd library-management-system
```

2. **Install dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **Setup environment variables**
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your database credentials

# Frontend
cp frontend/.env.example frontend/.env
# Edit frontend/.env with your API URL
```

4. **Setup database**
```bash
cd backend
npx prisma generate
npx prisma migrate deploy
npm run seed  # Optional: Add demo data
```

5. **Start the application**
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

6. **Access the application**
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## 🔑 Demo Credentials

After running the seed script:

```
Admin:
Email: admin@library.com
Password: Admin@123

Librarian:
Email: librarian@library.com
Password: Librarian@123

Member:
Email: john@example.com
Password: Member@123
```

## 📁 Project Structure

```
library-management-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   └── utils/           # Helper functions
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/             # API client
│   │   ├── components/      # React components
│   │   ├── context/         # React context
│   │   ├── pages/           # Page components
│   │   └── App.jsx
│   └── package.json
│
└── docker-compose.yml       # Docker setup
```

## 🐳 Docker Setup

```bash
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Redis on port 6379
- Backend on port 5000
- Frontend on port 5173

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Books
- `GET /api/books` - Get all books
- `POST /api/books` - Create book
- `PUT /api/books/:id` - Update book
- `DELETE /api/books/:id` - Delete book
- `POST /api/books/:id/cover` - Upload cover image

### Loans
- `GET /api/loans` - Get all loans
- `GET /api/loans/my-loans` - Get my loans (member)
- `POST /api/loans/issue` - Issue book
- `PUT /api/loans/:id/return` - Return book
- `PUT /api/loans/:id/renew` - Renew loan

### Fines
- `GET /api/fines` - Get all fines
- `GET /api/fines/my-fines` - Get my fines (member)
- `PUT /api/fines/:id/pay` - Pay fine
- `PUT /api/fines/:id/waive` - Waive fine (admin)

### Members
- `GET /api/members` - Get all members
- `POST /api/members` - Create member
- `PUT /api/members/:id` - Update member
- `DELETE /api/members/:id` - Delete member

### Reservations
- `GET /api/reservations` - Get reservations
- `POST /api/reservations` - Create reservation
- `PUT /api/reservations/:id/cancel` - Cancel reservation

### Reports
- `GET /api/reports/dashboard` - Dashboard stats
- `GET /api/reports/top-books` - Top borrowed books
- `GET /api/reports/overdue` - Overdue loans
- `GET /api/reports/fine-revenue` - Fine revenue
- `GET /api/reports/new-members` - New members

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📦 Deployment

### Backend (Heroku/Railway)
1. Set environment variables
2. Run migrations: `npx prisma migrate deploy`
3. Start: `npm start`

### Frontend (Vercel/Netlify)
1. Build: `npm run build`
2. Deploy `dist` folder

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Your Name - [@yourusername](https://github.com/yourusername)

## 🙏 Acknowledgments

- Built with React, Node.js, PostgreSQL, and Prisma
- UI inspired by modern library systems
- Icons from Heroicons

## 📧 Support

For support, email your-email@example.com or open an issue.

---

**Made with ❤️ for libraries everywhere**
- **Auth**: JWT (access + refresh tokens) with role-based access control
- **File Storage**: Cloudinary for book cover images
- **Email**: Nodemailer for notifications

## Features

- 📚 Book Management (CRUD, search, filter, cover upload)
- 👥 Member Management (registration, profiles, history)
- 📖 Borrowing & Returns (issue, return, renew with limits)
- 🔖 Reservations (queue management, auto-notifications)
- 💰 Fine Management (auto-calculation, payment tracking)
- 🔐 Role-based Access Control (Admin, Librarian, Member)
- 📊 Reports & Dashboard (analytics, exports)
- 📧 Email Notifications (due reminders, overdue alerts)

## Setup Instructions

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- Docker & Docker Compose (optional)

### Environment Setup

1. Clone the repository
2. Copy environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Update the `.env` files with your credentials

### Using Docker Compose (Recommended)

```bash
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Redis on port 6379
- Backend API on port 5000
- Frontend on port 3000

### Manual Setup

#### Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
npm run dev
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Default Credentials

After running the seed script:

- **Admin**: admin@library.com / Admin@123
- **Librarian**: librarian@library.com / Librarian@123
- **Member**: member@library.com / Member@123

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
All protected routes require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

### Endpoints

#### Auth
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout

#### Books
- `GET /books` - List books (search, filter, paginate)
- `POST /books` - Create book (ADMIN/LIBRARIAN)
- `GET /books/:id` - Get book details
- `PUT /books/:id` - Update book (ADMIN/LIBRARIAN)
- `DELETE /books/:id` - Delete book (ADMIN)
- `POST /books/:id/cover` - Upload cover image

#### Members
- `GET /members` - List members (ADMIN/LIBRARIAN)
- `POST /members` - Create member (ADMIN/LIBRARIAN)
- `GET /members/:id` - Get member details
- `PUT /members/:id` - Update member
- `DELETE /members/:id` - Delete member (ADMIN)
- `GET /members/:id/history` - Get borrowing history

#### Loans
- `GET /loans` - List loans
- `POST /loans/issue` - Issue book
- `PUT /loans/:id/return` - Return book
- `PUT /loans/:id/renew` - Renew loan
- `GET /loans/overdue` - List overdue loans

#### Fines
- `GET /fines` - List fines
- `PUT /fines/:id/pay` - Mark fine as paid
- `PUT /fines/:id/waive` - Waive fine (ADMIN)
- `GET /members/:id/fines` - Get member fines

#### Reservations
- `POST /reservations` - Create reservation
- `GET /reservations` - List reservations
- `PUT /reservations/:id/cancel` - Cancel reservation

#### Reports
- `GET /reports/dashboard` - Dashboard statistics
- `GET /reports/top-books` - Most borrowed books
- `GET /reports/overdue` - Overdue report
- `GET /reports/fines-revenue` - Fine revenue report
- `GET /reports/new-members` - New members report

## Business Rules

1. **Fine Calculation**: ₹2 per day after due date
2. **Loan Issue**: Member must have less than ₹100 in unpaid fines
3. **Renewals**: Maximum 2 renewals per loan, only if no pending reservations
4. **Reservations**: Auto-notify when book becomes available
5. **Membership**: Must be active and not expired to borrow books
6. **Overdue**: Daily cron job marks loans as overdue and sends reminders

## Project Structure

```
library-management-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Helper functions
│   │   └── app.js           # Express app
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             # API client
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React context
│   │   ├── hooks/           # Custom hooks
│   │   └── App.jsx
│   └── package.json
└── docker-compose.yml

```

## License

MIT
