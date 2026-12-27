const express = require('express');
const Rider = require('../models/Rider');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// Get all riders - with filters
router.get('/', async (req, res) => {
  try {
    const { area, maxPrice } = req.query;
    let filter = { available: true };
    if (area) filter.area = new RegExp(area, 'i');
    if (maxPrice) filter.price = { $lte: Number(maxPrice) };
    const riders = await Rider.find(filter).populate('owner', 'name phone');
    res.json(riders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get one rider
router.get('/:id', async (req, res) => {
  try {
    const rider = await Rider.findById(req.params.id).populate('owner', 'name phone');
    if (!rider) return res.status(404).json({ message: 'Not found' });
    res.json(rider);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create rider - rider / landlord / admin
router.post('/', protect, authorize('rider', 'landlord', 'admin'), async (req, res) => {
  try {
    const rider = await Rider.create({ ...req.body, owner: req.user.id });
    res.status(201).json(rider);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update rider - owner or admin
router.put('/:id', protect, authorize('rider', 'landlord', 'admin'), async (req, res) => {
  try {
    const rider = await Rider.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!rider) return res.status(404).json({ message: 'Not found' });
    res.json(rider);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete rider - owner or admin
router.delete('/:id', protect, authorize('rider', 'landlord', 'admin'), async (req, res) => {
  try {
    const rider = await Rider.findByIdAndDelete(req.params.id);
    if (!rider) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Rider deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;