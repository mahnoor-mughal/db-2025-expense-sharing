# Windows Setup Guide

Quick setup guide for testing the backend on Windows.

## Prerequisites

- [Node.js](https://nodejs.org/) (v16+)
- [PostgreSQL](https://www.postgresql.org/download/windows/)

## 1. Install PostgreSQL

1. Download PostgreSQL installer from https://www.postgresql.org/download/windows/
2. Run installer, use default settings
3. **Remember the password** you set for the `postgres` user during installation
4. Install pgAdmin 4 when prompted (database GUI tool)

## 2. Create Database

### Option A: Using pgAdmin 4
1. Open pgAdmin 4
2. Connect to PostgreSQL (localhost)
3. Right-click "Servers" → "Register..." → "Server"
4. Name: `we_pay`
5. Go to Connections Tab
6. Host name: localhost, Port: 5432, Username: your windows username
7. Click "Save"
8. Right-click `we_pay` → "Query Tool"
9. Copy and paste entire `proj1.sql` file
10. Click Execute (▶️ button)

### Option B: Using Command Line (Preferred)
```cmd
cd "C:\Program Files\PostgreSQL\15\bin"
psql -U postgres
```
Enter password, then:
```sql
CREATE DATABASE we_pay;
\c we_pay
\i C:/path/to/proj1.sql
\q
```
After this, you can set up the connection as above in pgAdmin 4, but skip the 8th instruction and onwards.

## 3. Setup Backend

```cmd
cd backend
npm install
copy .env.example .env
```

Edit `.env` file:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=we_pay
DB_USER=postgres
DB_PASSWORD=your_password_here
PORT=3000
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

## 4. Run Backend

```cmd
npm run dev
```

Server runs at `http://localhost:3000`

## 5. Test API

```cmd
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"pass123\"}"
```

Or use Postman/Thunder Client.

## 6. View Database

Open pgAdmin 4 → we_pay → Schemas → Tables → users → Right-click → "View/Edit Data" → "All Rows"

## Troubleshooting

**PostgreSQL not found:**
- Add to PATH: `C:\Program Files\PostgreSQL\15\bin`

**Port 3000 already in use:**
- Change `PORT` in `.env` to `3001`

**Database connection failed:**
- Check PostgreSQL service is running (Services → postgresql-x64-15)
- Verify password in `.env`
