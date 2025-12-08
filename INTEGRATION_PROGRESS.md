# Frontend-Backend Integration Progress

## ✅ Completed

### 1. **API Services Layer** (`frontend/services/`)
- **api.ts**: Axios instance with request/response interceptors, auto-adds JWT tokens
- **authService.ts**: Login, register, logout, token management
- **userService.ts**: Get friends, add/remove friends
- **groupService.ts**: Create/edit/delete groups, get members
- **expenseService.ts**: Add/edit/delete expenses, get balances

### 2. **Authentication System**
- **AuthContext.tsx**: Global auth state with React Context
- **login.tsx**: Login screen with username/password
- **register.tsx**: Registration screen with validation
- **index.tsx**: Auto-redirect based on auth status
- **Home screen**: Shows logged-in user's name, logout button

### 3. **App Structure**
- Root layout wrapped with `AuthProvider`
- Protected routes (tabs) only accessible when authenticated
- Public routes (login/register) accessible without auth

## 📦 Required Package

You need to install AsyncStorage:
```bash
cd frontend
npm install @react-native-async-storage/async-storage
```

## 🚀 Next Steps

### Priority 1: Connect Social Screen to Real API
1. Update `social.tsx` to fetch friends from backend
2. Implement add friend functionality
3. Show real friend data instead of hardcoded

### Priority 2: Connect Home Screen Balances
1. Fetch user's groups
2. Calculate total balance across groups
3. Show you-owe and you're-owed amounts

### Priority 3: Build Remaining Screens
1. Groups list screen
2. Group details with members
3. Add expense screen
4. Expense history

## 🔧 Backend Configuration

Make sure your backend is running:
```bash
cd backend
npm run dev
```

For iOS Simulator, update `frontend/services/api.ts`:
```typescript
const API_BASE_URL = 'http://localhost:3000/api';
```

For Android Emulator:
```typescript
const API_BASE_URL = 'http://10.0.2.2:3000/api';
```

For Physical Device (same WiFi):
```typescript
const API_BASE_URL = 'http://YOUR_COMPUTER_IP:3000/api';
// Find your IP: ifconfig (Mac) or ipconfig (Windows)
```

## 📱 Testing Flow

1. **Start Backend**: `cd backend && npm run dev`
2. **Start Frontend**: `cd frontend && npx expo start`
3. **Test Registration**: Create new account
4. **Test Login**: Login with created account
5. **View Home**: Should show your username
6. **Test Logout**: Should redirect to login

## 🐛 Common Issues

**"Network request failed"**
- Backend not running
- Wrong API_BASE_URL for your device type
- CORS issues (already handled in backend)

**AsyncStorage error**
- Run: `npm install @react-native-async-storage/async-storage`

**TypeScript errors**
- Expo Router type issues with navigation (use `as any` for now)

## 📊 Architecture

```
Frontend (React Native)
    ↓ HTTP Requests with JWT
Backend (Express API)
    ↓ SQL Procedures
Database (PostgreSQL)
```
