# Database Connection Troubleshooting

## If you see "Database connected successfully" ✅
Everything is working! You can login to the app.

## If you DON'T see the connection message ❌

### Step 1: Check Your .env File
Make sure your `backend/.env` file has:

```env
DB_HOST=aws-0-[region].pooler.supabase.com
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres.[your-project-ref]
DB_PASSWORD=your_actual_password
PORT=3000
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

**Common mistakes:**
- ❌ Missing quotes around values (don't use quotes!)
- ❌ Wrong password (check Supabase dashboard)
- ❌ Wrong host/user (should include `.pooler.supabase.com`)
- ❌ Spaces before/after the `=` sign

### Step 2: Test Database Connection

Run this command to test:
```bash
cd backend
pnpm run dev
```

Look for:
```
✅ Database connected successfully
📅 Database time: [timestamp]
```

### Step 3: Common Issues

**Issue: "connection timeout"**
- Solution: Check your internet connection
- Solution: Verify Supabase project is active (not paused)

**Issue: "password authentication failed"**
- Solution: Reset your database password in Supabase dashboard
- Solution: Update the password in `.env` file

**Issue: "database 'we_pay' does not exist"**
- Solution: Use `postgres` as DB_NAME (Supabase uses postgres, not we_pay)

**Issue: "SSL connection required"**
- Solution: Update to latest code (SSL is now auto-configured)

### Step 4: Verify Supabase Setup

1. Go to Supabase Dashboard
2. Check **Project Settings** → **Database**
3. Verify:
   - ✅ Project is active (not paused)
   - ✅ Database is running
   - ✅ Connection pooler is enabled

4. Go to **SQL Editor**
5. Run: `SELECT * FROM users LIMIT 1;`
6. Should show table exists (even if empty)

### Step 5: Test Health Endpoint

Open browser and go to:
```
http://localhost:3000/health
```

**If working:**
```json
{
  "status": "OK",
  "message": "Server and database are running"
}
```

**If broken:**
```json
{
  "status": "ERROR",
  "message": "Database connection failed"
}
```

### Step 6: Still Not Working?

1. Delete `node_modules` and reinstall:
   ```bash
   cd backend
   rm -rf node_modules
   pnpm install
   ```

2. Make sure you're using the same Supabase project as the person who shared the .env

3. Check if your IP needs to be whitelisted (usually not needed for Supabase)

4. Share your error message in the team chat!

## Quick Test Checklist

- [ ] Backend server starts (`pnpm run dev`)
- [ ] See "Database connected successfully" message
- [ ] `/health` endpoint returns "OK"
- [ ] Frontend can register a new user
- [ ] Frontend can login

If all checkboxes ✅, you're good to go!
