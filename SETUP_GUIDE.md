# TNP System - Complete Setup Guide

Follow these steps to set up and run the TNP Management System.

## 📋 Prerequisites

Before starting, make sure you have:
- ✅ Node.js (v14 or higher) installed
- ✅ MySQL (v8 or higher) installed and running
- ✅ Git installed (optional)
- ✅ A code editor (VS Code recommended)

## 🚀 Step-by-Step Setup

### Step 1: Verify Node.js and MySQL

Open terminal/command prompt and verify:

```bash
node --version
# Should show v14.x.x or higher

npm --version
# Should show 6.x.x or higher

mysql --version
# Should show 8.x.x or higher
```

### Step 2: Start MySQL Service

**Windows:**
```bash
net start MySQL80
```

**Mac:**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
```

### Step 3: Create Database and User

Open MySQL command line:

```bash
mysql -u root -p
# Enter your MySQL root password
```

Run these commands in MySQL:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS tnp_system;

-- Create user
CREATE USER IF NOT EXISTS 'tnp_admin'@'localhost' IDENTIFIED BY 'tnp_pass_123';

-- Grant permissions
GRANT ALL PRIVILEGES ON tnp_system.* TO 'tnp_admin'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;

-- Exit MySQL
EXIT;
```

### Step 4: Create Database Schema

Navigate to the database folder and run the schema:

```bash
cd tnp-system/database
mysql -u tnp_admin -p tnp_system < updated_schema.sql
# Password: tnp_pass_123
```

Verify tables were created:

```bash
mysql -u tnp_admin -p tnp_system
# Password: tnp_pass_123

SHOW TABLES;
# Should show: users, master_companies, visit_schedules, audit_logs, branches

EXIT;
```

### Step 5: Backend Setup

Navigate to server folder:

```bash
cd ../server
```

Install dependencies:

```bash
npm install
```

Create `.env` file:

```bash
# Windows (Command Prompt)
copy .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env

# Mac/Linux
cp .env.example .env
```

Edit `.env` file and update if needed:

```env
PORT=5000
DB_HOST=localhost
DB_USER=tnp_admin
DB_PASSWORD=tnp_pass_123
DB_NAME=tnp_system
JWT_SECRET=change_this_to_a_random_long_string_at_least_32_characters
NODE_ENV=development
```

**Important:** Change `JWT_SECRET` to a random string (at least 32 characters) for production!

### Step 6: Create Test Users

Run the user creation script:

```bash
node scripts/create-users.js
```

You should see:

```
✅ TPO user created
   Email: tpo@example.com
   Password: tpo123
   Role: TPO (Full Access)

✅ Regular user created
   Email: user@example.com
   Password: user123
   Role: User (View Only)
```

### Step 7: Start Backend Server

Start the development server:

```bash
npm run dev
```

You should see:

```
Server running on port 5000
```

**Keep this terminal open!**

### Step 8: Frontend Setup

Open a **new terminal** and navigate to client folder:

```bash
cd tnp-system/client
```

Install dependencies:

```bash
npm install
```

Create `.env` file:

```bash
# Windows (Command Prompt)
copy .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env

# Mac/Linux
cp .env.example .env
```

The `.env` should contain:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 9: Start Frontend

Start the React development server:

```bash
npm start
```

The browser should automatically open at `http://localhost:3000`

## 🎉 You're Done!

The system is now running. You should see the login page.

### Test Login Credentials

**TPO Account (Full Access):**
- Email: `tpo@example.com`
- Password: `tpo123`

**User Account (View Only):**
- Email: `user@example.com`
- Password: `user123`

## 📱 Using the System

### As TPO:
1. Login with TPO credentials
2. You'll see the dashboard with 3 cards:
   - View Companies
   - Add Company
   - Visit Schedule
3. Try adding a company
4. Double-click cells in the master table to edit
5. Add visit schedules for upcoming companies

### As User:
1. Login with User credentials
2. You'll see the dashboard with 2 cards (no "Add Company")
3. View companies (read-only)
4. View visit schedules
5. You cannot edit anything

## 🐛 Common Issues & Solutions

### Issue: "Cannot connect to database"
**Solution:**
- Check if MySQL is running: `mysql -u root -p`
- Verify database credentials in `server/.env`
- Make sure database `tnp_system` exists

### Issue: "Port 5000 already in use"
**Solution:**
- Change `PORT` in `server/.env` to a different port (e.g., 5001)
- Update `REACT_APP_API_URL` in `client/.env` accordingly

### Issue: "Port 3000 already in use"
**Solution:**
- React will ask if you want to use a different port
- Type `y` and press Enter
- It will use port 3001 instead

### Issue: Login not working
**Solution:**
- Check if users were created: `mysql -u tnp_admin -p tnp_system`
- Run: `SELECT * FROM users;`
- If empty, run the create-users script again

### Issue: Inline editing not working
**Solution:**
- Make sure you're logged in as TPO
- Double-click cells (not single click)
- Check browser console for errors (F12)
- Check backend terminal for error messages

### Issue: Visit schedule shows no companies
**Solution:**
- Add companies first in master table
- Make sure company status is set to "Upcoming"
- Only "Upcoming" companies can be scheduled

## 🔄 Restarting the System

If you need to restart:

1. **Stop both servers** (Ctrl+C in both terminals)
2. **Start backend**: `cd server && npm run dev`
3. **Start frontend**: `cd client && npm start`

## 📊 Adding Sample Data

To test the system properly:

1. **Login as TPO**
2. **Add a few companies** with different statuses:
   - Some with "Upcoming" status
   - Some with "Pending" status
   - Some with "Already Visited" status
3. **Create visit schedules** for "Upcoming" companies
4. **Try inline editing** by double-clicking cells
5. **Test filters** to search companies
6. **Logout and login as User** to see view-only mode

## 🎯 Next Steps

- Change default passwords for security
- Update JWT_SECRET to a secure random string
- Add your own company data
- Customize the styling if needed
- Set up proper deployment for production

## 📞 Need Help?

If you encounter issues:
1. Check the error messages in both terminals
2. Open browser console (F12) and check for errors
3. Verify all services are running
4. Check the troubleshooting section in README.md

---

**Happy Managing! 🎓**
