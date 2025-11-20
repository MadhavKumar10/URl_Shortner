import mongoose from 'mongoose';

const urlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: true,
  },
  shortCode: {
    type: String,
    required: true,
    unique: true,
  },
  clicks: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  clickData: [{
    timestamp: {
      type: Date,
      default: Date.now,
    },
    ip: String,
    userAgent: String,
  }],
});

export default mongoose.model('Url', urlSchema);