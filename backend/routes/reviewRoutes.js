const express = require('express');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// Get reviews for a listing
router.get('/:listingId', async (req, res) => {
  try {
    const reviews = await Review.find({ listing: req.params.listingId })
      .populate('student', 'name');
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add a review - student only
router.post('/', protect, authorize('student', 'admin'), async (req, res) => {
  try {
    const review = await Review.create({ ...req.body, student: req.user._id });
    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;