const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema({
  report: { type: mongoose.Schema.Types.ObjectId, ref: 'WasteReport', required: true },
  collector: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  collectedAt: { type: Date, default: Date.now },
  notes: String
}, { timestamps: true });

module.exports = mongoose.model('Collection', collectionSchema);
