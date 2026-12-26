const express = require('express');
const Listing = require('../models/Listing');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// Get all listings - with filters
router.get('/', async (req, res) => {
  try {
    const { location, area, minPrice, maxPrice, type } = req.query;
    let filter = { available: true };
    if (location) filter.location = new RegExp(location, 'i');
    if (area) filter.area = new RegExp(area, 'i');
    if (type) filter.type = type;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    const listings = await Listing.find(filter).populate('landlord', 'name phone');
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get one listing
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('landlord', 'name phone');
    if (!listing) return res.status(404).json({ message: 'Not found' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, authorize('landlord', 'admin'), async (req, res) => {

  try {
const listing = await Listing.create({ ...req.body, landlord: req.user?._id });
    res.status(201).json(listing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Update listing
router.put('/:id', async (req, res)=> {
  try {
    const listing = await Listing.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete listing
router.delete('/:id', async (req, res) => {
  try {
    await Listing.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;