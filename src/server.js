const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
const app = express();

// Database Connection
connectDB();

// Middlewares
app.use(cors({
  origin: 'http://localhost:5173', // Allow your Vite frontend
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/user'));
app.use('/api/assessments', require('./routes/assessment'));
app.use('/api/diary', require('./routes/diary'));
app.use('/api/sessions', require('./routes/session'));
app.use('/api/admin', require('./routes/admin'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});