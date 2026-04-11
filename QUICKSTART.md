# 🚀 Quick Start Guide

Get the TNP System up and running in 5 minutes!

## Prerequisites Check

```bash
node --version    # Need v14+
mysql --version   # Need v8+
```

## 1️⃣ Database Setup (2 minutes)

```bash
# Start MySQL (if not running)
# Windows: net start MySQL80
# Mac: brew services start mysql
# Linux: sudo systemctl start mysql

# Create database and user
mysql -u root -p
```

In MySQL console:
```sql
CREATE DATABASE tnp_system;
CREATE USER 'tnp_admin'@'localhost' IDENTIFIED BY 'tnp_pass_123';
GRANT ALL PRIVILEGES ON tnp_system.* TO 'tnp_admin'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

```bash
# Load schema
cd tnp-system/database
mysql -u tnp_admin -p tnp_system < updated_schema.sql
# Password: tnp_pass_123
```

## 2️⃣ Backend Setup (1 minute)

```bash
cd ../server
npm install

# Create .env file with these contents:
# PORT=5000
# DB_HOST=localhost
# DB_USER=tnp_admin
# DB_PASSWORD=tnp_pass_123
# DB_NAME=tnp_system
# JWT_SECRET=your_secret_key_change_in_production_min_32_chars
# NODE_ENV=development

# Create test users
node scripts/create-users.js

# Start server
npm run dev
```

Keep this terminal open!

## 3️⃣ Frontend Setup (1 minute)

Open new terminal:

```bash
cd tnp-system/client
npm install

# Create .env file with:
# REACT_APP_API_URL=http://localhost:5000/api

# Start frontend
npm start
```

## 4️⃣ Login & Test (1 minute)

Browser opens at `http://localhost:3000`

**TPO Login (Full Access):**
- Email: `tpo@example.com`
- Password: `tpo123`

**User Login (View Only):**
- Email: `user@example.com`
- Password: `user123`

## ✨ First Steps

1. **Login as TPO**
2. **Add a company** (Dashboard → Add Company)
3. **View master table** (Dashboard → View Companies)
4. **Try inline editing** (Double-click any cell)
5. **Add visit schedule** (Dashboard → Visit Schedule → Add Schedule)

## 🎯 Key Features to Test

### As TPO:
- ✅ Add companies via form
- ✅ Double-click cells to edit inline
- ✅ Filter companies by multiple criteria
- ✅ Schedule upcoming visits
- ✅ Edit visit notes
- ✅ See countdown cards

### As User:
- ✅ View all companies (read-only)
- ✅ Filter and search
- ✅ View visit schedules
- ✅ See countdown cards
- ❌ Cannot edit anything

## 🆘 Quick Fixes

**Can't connect to database?**
```bash
mysql -u tnp_admin -p tnp_system
# If fails, recreate user in MySQL
```

**Port already in use?**
- Change PORT in server/.env
- Update REACT_APP_API_URL in client/.env

**Login not working?**
```bash
cd server
node scripts/create-users.js
```

## 📚 Full Documentation

See `README.md` and `SETUP_GUIDE.md` for detailed information.

---

**Ready to manage placements! 🎓**
