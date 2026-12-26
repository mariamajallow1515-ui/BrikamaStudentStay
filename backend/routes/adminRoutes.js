const express = require('express');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// Dashboard stats - admin only
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.countDocuments();
    const listings = await Listing.countDocuments();
    const bookings = await Booking.countDocuments();
    const pending = await Booking.countDocuments({ status: 'pending' });
    res.json({ users, listings, bookings, pending });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all users - admin only
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete a user - admin only
router.delete('/users/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/bookings', protect, authorize('admin'), async (req, res) => {
  try {
    const bookings = await Booking.find().populate('listing', 'title').populate('student', 'name email').sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});
module.exports = router;