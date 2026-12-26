const express = require('express');
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// Student creates a booking request
router.post('/', protect, authorize('student', 'admin'), async (req, res) => {
  try {
    const booking = await Booking.create({
      ...req.body, student: req.user._id
    });
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Landlord sees bookings for their listings / Student sees own
router.get('/my', protect, async (req, res) => {
  try {
    let bookings;
    if (req.user.role === 'student') {
      bookings = await Booking.find({ student: req.user._id })
        .populate('listing').populate('student', 'name phone');
    } else {
      bookings = await Booking.find()
        .populate({ path: 'listing', match: { landlord: req.user._id } })
        .populate('student', 'name phone');
      bookings = bookings.filter(b => b.listing);
    }
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update booking status - landlord / admin
router.put('/:id/status', protect, authorize('landlord', 'admin'), async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id, { status: req.body.status }, { new: true }
    );
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;