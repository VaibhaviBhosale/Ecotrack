const mongoose = require('mongoose');

const pointSchema = new mongoose.Schema({
  type: { type: String, enum: ['Point'], default: 'Point' },
  coordinates: { type: [Number], required: true } // [lng, lat]
}, { _id: false });

const wasteReportSchema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  imageUrl: String,
  location: pointSchema, // { type: "Point", coordinates: [lng, lat] }
  description: String,
  status: { type: String, enum: ['pending', 'verified', 'collected'], default: 'pending' },
  wasteType: String,
  collection: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', default: null }
}, { timestamps: true });

wasteReportSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('WasteReport', wasteReportSchema);



// import mongoose from "mongoose";

// const wasteReportSchema = new mongoose.Schema({
//   user: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "User",
//     required: true
//   },
//   description: { type: String, required: true },
//   location: { type: String, required: true },
//   imageUrl: { type: String }, // uploaded image url
//   status: {
//     type: String,
//     enum: ["pending", "verified", "collected"],
//     default: "pending"
//   },
//   points: { type: Number, default: 0 },
//   createdAt: { type: Date, default: Date.now }
// });

// export default mongoose.model("WasteReport", wasteReportSchema);
