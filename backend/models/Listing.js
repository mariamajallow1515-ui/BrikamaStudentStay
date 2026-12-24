const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  location: { type: String, required: true },
  area: { type: String, required: true },
  price: { type: Number, required: true },
  type: { type: String, enum: ['single','shared','self-contained','apartment'], default: 'single' },
  rooms: { type: Number, default: 1 },
  description: { type: String },
  contact: { type: String },
  image: { type: String },
  available: { type: Boolean, default: true },
  landlord: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Listing', listingSchema);