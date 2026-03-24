const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB (FIXED - removed deprecated options)
mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log('✅ MongoDB Connected');
}).catch(err => {
  console.log('❌ MongoDB Error:', err.message);
});

// User Schema
const userSchema = new mongoose.Schema({
  fullname: String,
  email: { type: String, unique: true },
  username: { type: String, unique: true },
  password: String,
  platform: String,
  gamingid: String,
  experience: String,
  bio: String,
  interests: [String],
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Contact Schema
const contactSchema = new mongoose.Schema({
  name: String,
  email: String,
  subject: String,
  message: String,
  priority: String,
  createdAt: { type: Date, default: Date.now }
});

const Contact = mongoose.model('Contact', contactSchema);

// Game Rating Schema
const gameRatingSchema = new mongoose.Schema({
  userId: String,
  gameTitle: String,
  rating: Number,
  review: String,
  createdAt: { type: Date, default: Date.now }
});

const GameRating = mongoose.model('GameRating', gameRatingSchema);

// ============= ROUTES =============

// Test Route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!' });
});

// Register User
app.post('/api/register', async (req, res) => {
  try {
    const { fullname, email, username, password, platform, gamingid, experience, bio, interests } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Create new user
    const newUser = new User({
      fullname,
      email,
      username,
      password,
      platform,
      gamingid,
      experience,
      bio,
      interests
    });

    await newUser.save();
    res.json({ success: true, message: 'User registered successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login User
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'User not found' });
    }

    // Check password
    if (user.password !== password) {
      return res.status(400).json({ error: 'Wrong password' });
    }

    res.json({ success: true, message: 'Login successful!', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit Contact Form
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message, priority } = req.body;

    const newContact = new Contact({
      name,
      email,
      subject,
      message,
      priority
    });

    await newContact.save();
    res.json({ success: true, message: 'Message sent successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all contact messages
app.get('/api/contact', async (req, res) => {
  try {
    const messages = await Contact.find();
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rate a game
app.post('/api/rate-game', async (req, res) => {
  try {
    const { userId, gameTitle, rating, review } = req.body;

    const newRating = new GameRating({
      userId,
      gameTitle,
      rating,
      review
    });

    await newRating.save();
    res.json({ success: true, message: 'Game rated successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get game ratings
app.get('/api/game-ratings', async (req, res) => {
  try {
    const ratings = await GameRating.find();
    res.json(ratings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get ratings for specific game
app.get('/api/game-ratings/:gameTitle', async (req, res) => {
  try {
    const ratings = await GameRating.find({ gameTitle: req.params.gameTitle });
    res.json(ratings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🎮 Game Nation Backend running on http://localhost:${PORT}`);
});