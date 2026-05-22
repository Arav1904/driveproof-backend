console.log("🚀 THIS IS THE REAL SERVER FILE 🚀");

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');   
const tripRoutes = require('./routes/trip');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);  
app.use('/api/trips', tripRoutes); 

app.get('/', (req, res) => {
  res.send('🔥🔥 THIS IS THE REAL ROOT 🔥🔥');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const authMiddleware = require('./middleware/authMiddleware');

app.get('/api/protected', authMiddleware, (req, res) => {
  res.json({
    message: "You accessed protected route",
    user: req.user
  });
});