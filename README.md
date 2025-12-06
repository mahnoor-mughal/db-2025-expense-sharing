# WePay - Expense Sharing App

DB Fall 2025 project

## 📱 Tech Stack

- **Frontend**: React Native + Expo
- **Backend**: Node.js + Express
- **Database**: PostgreSQL

## 🚀 Quick Start

### Prerequisites
- Node.js v16+
- PostgreSQL v12+
- npm or pnpm

### Package Manager

This project supports both **npm** and **pnpm**:
- **pnpm** (recommended): Faster, more efficient
- **npm**: Standard, works everywhere

**Choose one and use it consistently across frontend and backend.**

### Setup

1. **Clone repository**
   ```bash
   git clone <your-repo-url>
   cd db-2025-expense-sharing
   ```

2. **Setup Backend**
   ```bash
   cd backend
   pnpm install  # or: npm install
   cp .env.example .env
   # Edit .env with your database credentials
   pnpm dev  # or: npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd frontend
   pnpm install  # or: npm install
   pnpm start  # or: npx expo start
   ```

See individual README files for detailed instructions:
- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)

## 📁 Project Structure

```
db-2025-expense-sharing/
├── backend/          # Express.js API server
├── frontend/         # React Native mobile app
├── docs/             # Project documentation
├── proj1.sql         # Database schema
└── README.md
```

## 🎯 Features

- User authentication & management
- Friend connections
- Group creation & management
- Expense tracking & splitting
- Automatic balance calculation
- Payment settlement

## 📚 Database

The application uses PostgreSQL with:
- 8 tables (users, groups, expenses, etc.)
- 15+ stored procedures
- Multiple triggers and functions
- Soft delete support

See `proj1.sql` for complete schema.

## 🔧 Development

**Backend**: `http://localhost:3000`
**Frontend**: Expo Dev Server (scan QR code)

## 👥 Team

IBA Database Systems Fall 2025 Project

## 📄 License

ISC
