const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String },
  status: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  visitDate: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);