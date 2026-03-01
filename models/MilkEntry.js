const mongoose = require('mongoose');

const farmerMilkEntrySchema = new mongoose.Schema({
  resellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmerName: { type: String, required: true },
  quantityLiters: { type: Number, required: true },
  fatPercentage: { type: Number, required: true },
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('FarmerMilkEntry', farmerMilkEntrySchema);
