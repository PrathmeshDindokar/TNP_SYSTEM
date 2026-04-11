const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from the correct path
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const http = require('http');
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic route for testing
app.get('/', (req, res) => {
    res.json({ message: 'TNP System API is running' });
});

const authRoutes = require('./routes/authRoutes');
const companyRoutes = require('./routes/companyRoutes');
const studentRoutes = require('./routes/studentRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const masterCompanyRoutes = require('./routes/masterCompanyRoutes');
const visitScheduleRoutes = require('./routes/visitScheduleRoutes');
const exportRoutes = require('./routes/exportRoutes');
const errorHandler = require('./middleware/errorHandler');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes); // Legacy routes
app.use('/api/students', studentRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/master-companies', masterCompanyRoutes); // New master company routes
app.use('/api/visit-schedules', visitScheduleRoutes); // New visit schedule routes
app.use('/api/export', exportRoutes); // Export routes

// Error Handler (must be last)
app.use(errorHandler);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
