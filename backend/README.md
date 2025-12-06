# WePay Backend API

Express.js backend for the WePay expense sharing application.

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm, pnpm, or yarn

## 🚀 Quick Start

### 1. Install Dependencies

**Using pnpm (recommended - faster):**
```bash
cd backend
pnpm install
```

**Using npm:**
```bash
cd backend
npm install
```

### 2. Setup Database

Make sure PostgreSQL is running, then create the database:

```bash
# Connect to PostgreSQL
psql postgres

# Create database
CREATE DATABASE we_pay;

# Connect to the new database
\c we_pay

# Run the SQL schema (from project root)
\i ../proj1.sql

# Exit psql
\q
```

### 3. Configure Environment

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=we_pay
DB_USER=postgres
DB_PASSWORD=your_password

PORT=3000
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
```

**5. Start backend:**
```bash
pnpm dev  # or: npm run dev
```

### 5. Test the API

Visit `http://localhost:3000/health` to check if server and database are connected.

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # PostgreSQL connection pool
│   ├── controllers/
│   │   ├── authController.js    # Login/register logic
│   │   ├── userController.js    # User/friends logic
│   │   ├── groupController.js   # Group management
│   │   └── expenseController.js # Expense & balance logic
│   ├── middleware/
│   │   └── authMiddleware.js    # JWT authentication
│   ├── routes/
│   │   ├── auth.js              # Auth endpoints
│   │   ├── users.js             # User endpoints
│   │   ├── groups.js            # Group endpoints
│   │   └── expenses.js          # Expense endpoints
│   └── server.js                # Main application
├── .env                         # Environment variables (create this)
├── .env.example                 # Environment template
├── .gitignore
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Authentication (No auth required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |

### Users (Auth required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/friends` | Get user's friends |
| POST | `/api/users/friends` | Add friend by email |
| DELETE | `/api/users/friends` | Remove friend |

### Groups (Auth required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/groups` | Create new group |
| GET | `/api/groups` | Get user's groups |
| GET | `/api/groups/:groupId/members` | Get group members |
| PUT | `/api/groups/:groupId` | Edit group details |
| DELETE | `/api/groups/:groupId` | Delete group |

### Expenses (Auth required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/expenses` | Add new expense |
| GET | `/api/expenses/group/:groupId` | Get all group expenses |
| GET | `/api/expenses/user/:groupId` | Get user's expenses in group |
| GET | `/api/expenses/balance/:groupId` | Get user's balance in group |
| GET | `/api/expenses/balances/:groupId` | Get all balances in group |
| PUT | `/api/expenses/:expenseId` | Edit expense |
| DELETE | `/api/expenses/:expenseId` | Delete expense |

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API information |
| GET | `/health` | Health check |

## 📝 Example API Calls

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"john_doe","email":"john@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"john_doe","password":"password123"}'
```

### Create Group (requires JWT token)
```bash
curl -X POST http://localhost:3000/api/groups \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"groupName":"Trip to Murree","description":"Friends trip"}'
```

### Add Expense (requires JWT token)
```bash
curl -X POST http://localhost:3000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"groupId":1,"amount":500,"description":"Hotel booking"}'
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication.

1. **Register** or **Login** to get a token
2. Include token in subsequent requests:
   ```
   Authorization: Bearer YOUR_JWT_TOKEN
   ```
3. Token is valid for 7 days (configurable in .env)

## 🗄️ Database Connection

The backend connects to PostgreSQL and uses your existing stored procedures:
- `add_user()` - Register users
- `add_friend()` - Add friends
- `create_group()` - Create groups
- `add_expense()` - Add expenses
- `update_balance_after_expense()` - Update balances
- And all your other procedures/functions

## 🛠️ Development

**Auto-restart on file changes:**
```bash
pnpm dev  # or: npm run dev
```

**View logs:**
All HTTP requests are logged to console with timestamps.

## 📦 Package Manager Support

This project supports both **npm** and **pnpm**:
- **pnpm** (recommended): Faster installs, saves disk space, stricter dependency management
- **npm**: Standard package manager, works everywhere

Choose one and stick with it to avoid lock file conflicts.

## 🐛 Troubleshooting

### Database connection fails
- Check PostgreSQL is running: `brew services list`
- Verify credentials in `.env`
- Test connection: `psql -U postgres -d we_pay`

### Port already in use
- Change `PORT` in `.env` file
- Or kill existing process: `lsof -ti:3000 | xargs kill`

### JWT errors
- Make sure you're sending token in header
- Check token hasn't expired
- Verify `JWT_SECRET` matches

## 📦 Dependencies

- **express** - Web framework
- **pg** - PostgreSQL client
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication
- **dotenv** - Environment variables
- **cors** - Cross-origin resource sharing
- **nodemon** - Auto-restart (dev only)

## 🚢 Deployment

For production deployment, consider:
- Setting `NODE_ENV=production`
- Using process manager (PM2)
- Setting up HTTPS
- Moving to cloud PostgreSQL (Supabase, Heroku, etc.)
- Adding rate limiting
- Enabling request validation

## 📄 License

ISC
