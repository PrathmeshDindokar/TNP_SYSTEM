<<<<<<< HEAD
# Training & Placement Management System

A comprehensive role-based TNP management system with Excel-like inline editing capabilities.

## 🎯 Features

### Role-Based Access Control
- **TPO (Training & Placement Officer)**: Full access with edit permissions
- **User**: View-only access to all data

### Master Company Table
- **Excel-like inline editing** (TPO only)
- Double-click any cell to edit
- Auto-save on blur or Enter key
- Support for text, number, date, select, and textarea fields
- Color-coded company names based on status
- Comprehensive filtering system
- Read-only view for Users

### Visit Schedule Management
- Visual countdown cards for upcoming visits
- "Coming Today", "Coming Tomorrow", "Coming in X days"
- Color-coded company cards
- Add/edit visit notes (TPO only)
- Schedule management with status tracking

### Dashboard
- Role-based card display
- Quick access to all modules
- User permission overview
- System information display

### Security & Audit
- JWT-based authentication
- Role enforcement (frontend + backend)
- Complete audit logging for all TPO actions
- Track who changed what and when

## 📋 Requirements

- Node.js (v14 or higher)
- MySQL (v8 or higher)
- npm or yarn

## 🚀 Installation

### 1. Clone the Repository
```bash
cd tnp-system
```

### 2. Database Setup

#### Create Database User
```bash
mysql -u root -p < database/init_user.sql
```

#### Create Tables
```bash
mysql -u tnp_admin -p tnp_system < database/updated_schema.sql
```

### 3. Backend Setup

```bash
cd server
npm install
```

Create `.env` file in the `server` directory:
```env
PORT=5000
DB_HOST=localhost
DB_USER=tnp_admin
DB_PASSWORD=tnp_pass_123
DB_NAME=tnp_system
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
NODE_ENV=development
```

Start the server:
```bash
npm run dev
```

### 4. Frontend Setup

```bash
cd ../client
npm install
```

Create `.env` file in the `client` directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the client:
```bash
npm start
```

## 🔑 Creating Test Users

You'll need to create users with hashed passwords. Here's how:

### Method 1: Using Node.js Script

Create a file `create-users.js` in the `server` directory:

```javascript
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createUsers() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    // TPO User
    const tpoPassword = await bcrypt.hash('tpo123', 10);
    await connection.query(
        'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
        ['tpo_admin', 'tpo@example.com', tpoPassword, 'TPO']
    );
    console.log('TPO user created - Email: tpo@example.com, Password: tpo123');

    // Regular User
    const userPassword = await bcrypt.hash('user123', 10);
    await connection.query(
        'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
        ['student_user', 'user@example.com', userPassword, 'User']
    );
    console.log('User created - Email: user@example.com, Password: user123');

    await connection.end();
}

createUsers();
```

Run it:
```bash
node create-users.js
```

### Method 2: Using Registration API

Use Postman or curl to register users:

```bash
# Register TPO
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "tpo_admin",
    "email": "tpo@example.com",
    "password": "tpo123",
    "role": "TPO"
  }'

# Register User
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student_user",
    "email": "user@example.com",
    "password": "user123",
    "role": "User"
  }'
```

## 📖 Usage Guide

### For TPO

1. **Login** with TPO credentials
2. **Dashboard**: See all available modules
3. **Add Company**: Click "Add Company" card → Fill form → Submit
4. **View/Edit Companies**: 
   - Click "View Companies" card
   - Double-click any cell to edit
   - Changes save automatically
   - Use filters to find specific companies
5. **Schedule Visits**:
   - Click "Visit Schedule" card
   - Click "+ Add Schedule"
   - Select upcoming company
   - Set date and add notes
   - View countdown cards

### For Users

1. **Login** with User credentials
2. **Dashboard**: See available modules (no "Add Company")
3. **View Companies**: 
   - Browse master table (read-only)
   - Use filters to search
   - Cannot edit any data
4. **View Visit Schedules**:
   - See all upcoming visits
   - View countdown and details
   - Cannot add or edit schedules

## 🎨 Master Company Table Columns

| Column | Type | Editable | Description |
|--------|------|----------|-------------|
| Company Name | Text | ✅ | Colored based on status |
| Company Type | Dropdown | ✅ | Core / MNC / Startup |
| City | Text | ✅ | Company location |
| Area | Text | ✅ | Specific area |
| Branch | Text | ✅ | CSE, IT, ECE, MECH, CIVIL |
| Package | Number | ✅ | Salary package (LPA) |
| Bond | Dropdown | ✅ | Yes / No |
| HR Name | Text | ✅ | HR contact person |
| HR Contact | Text | ✅ | Comma-separated numbers |
| HR Email | Text | ✅ | Comma-separated emails |
| Skills | Textarea | ✅ | Required skills |
| Remarks | Textarea | ✅ | Additional notes |
| Visit Year | Number | ✅ | Year of visit |
| Visit Date | Date | ✅ | Scheduled visit date |
| Industrial Visit | Dropdown | ✅ | Yes / No |
| Scope | Dropdown | ✅ | Placement / Internship / Both |
| Company Website | Text | ✅ | Company URL |
| Company Status | Dropdown | ✅ | Already Visited / Upcoming / Pending |
| Status Color | Dropdown | ✅ | Red / Green / Yellow / None |

## 🔒 Security Features

1. **Authentication**: JWT tokens with 7-day expiry
2. **Authorization**: Role-based middleware on all protected routes
3. **Password Security**: Bcrypt hashing with salt
4. **Audit Logging**: All TPO actions logged with timestamp
5. **Frontend Protection**: Role-based UI rendering
6. **Backend Protection**: Middleware enforces permissions
7. **Input Validation**: Server-side validation on all inputs

## 🗄️ Database Schema

### Tables
- `users` - User accounts with roles
- `master_companies` - Main company data (single source of truth)
- `visit_schedules` - Scheduled company visits
- `audit_logs` - Complete audit trail
- `branches` - Predefined branch reference

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Master Companies
- `GET /api/master-companies` - Get all (with filters)
- `GET /api/master-companies/:id` - Get one
- `POST /api/master-companies` - Add (TPO only)
- `PATCH /api/master-companies/:id/field` - Inline edit (TPO only)
- `PUT /api/master-companies/:id` - Full update (TPO only)
- `DELETE /api/master-companies/:id` - Delete (TPO only)
- `GET /api/master-companies/filter-options` - Get filter values

### Visit Schedules
- `GET /api/visit-schedules` - Get all upcoming
- `GET /api/visit-schedules/:id` - Get one
- `POST /api/visit-schedules` - Add (TPO only)
- `PATCH /api/visit-schedules/:id/note` - Edit note (TPO only)
- `PATCH /api/visit-schedules/:id/status` - Update status (TPO only)
- `DELETE /api/visit-schedules/:id` - Delete (TPO only)
- `GET /api/visit-schedules/companies/upcoming` - Get upcoming companies list

## 🎯 Key Design Decisions

1. **Single Master Table**: All company data in one table (like Excel)
2. **Inline Editing**: No separate edit pages, edit directly in table
3. **Auto-save**: Changes save on blur/Enter key
4. **Role Enforcement**: Both frontend and backend
5. **Audit Logging**: Complete tracking of all changes
6. **Color Coding**: Visual status indicators
7. **Countdown Cards**: Clear upcoming visit display

## 🐛 Troubleshooting

### Database Connection Error
- Verify MySQL is running
- Check credentials in `.env`
- Ensure database `tnp_system` exists

### Login Not Working
- Check if users table has data
- Verify JWT_SECRET in `.env`
- Check browser console for errors

### Inline Editing Not Working
- Verify you're logged in as TPO
- Check network tab for API errors
- Ensure backend is running

### Visit Schedule Not Showing Companies
- Companies must have status "Upcoming"
- Edit company status to "Upcoming" in master table

## 📝 License

This project is created for educational purposes.

## 👥 Support

For issues or questions, please contact your system administrator.

---

**Built with ❤️ for Training & Placement Offices**
=======
# TNP_SYSTEM
Training and Placement Management System Project
>>>>>>> 3dc132c578b44b36f0db72ef657662a3a065717f
