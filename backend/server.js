require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const noteRoutes = require('./routes/noteRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 8001;

const allowedOrigins = [
  process.env.APP_URL,
  'http://localhost:3000'
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.some(o => origin.startsWith(o.replace(/\/$/, '')))) {
      callback(null, true);
    } else {
      callback(null, true);
    }
  },
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

const MONGO_URI = `${process.env.MONGO_URL}/${process.env.DB_NAME}`;

mongoose.connect(MONGO_URI)
.then(() => {
  console.log('Connected to MongoDB');
  seedAdmin();
})
.catch(err => {
  console.error('MongoDB connection error:', err);
});

const seedAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@studyplanner.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
    
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin'
      });
      console.log('Admin user created');
    }
    
    const fs = require('fs');
    const path = require('path');
    const credentialsPath = path.join('/app/memory/test_credentials.md');
    const credentialsContent = `# Test Credentials\n\n## Admin Account\n- Email: ${adminEmail}\n- Password: ${adminPassword}\n- Role: admin\n\n## Auth Endpoints\n- POST /api/auth/register\n- POST /api/auth/login\n- POST /api/auth/logout\n- GET /api/auth/me\n\n## Task Endpoints\n- GET /api/tasks\n- POST /api/tasks\n- PUT /api/tasks/:id\n- DELETE /api/tasks/:id\n\n## Note Endpoints\n- GET /api/notes\n- POST /api/notes\n- PUT /api/notes/:id\n- DELETE /api/notes/:id\n\n## User Endpoints\n- GET /api/user/profile\n- PUT /api/user/profile\n`;
    
    fs.mkdirSync('/app/memory', { recursive: true });
    fs.writeFileSync(credentialsPath, credentialsContent);
  } catch (error) {
    console.error('Seed admin error:', error);
  }
};

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/user', userRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});