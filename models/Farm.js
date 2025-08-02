const mongoose = require('mongoose');

const farmSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    region: String,
    climate: String
  },
  totalArea: {
    type: Number,
    required: true // in hectares
  },
  soilType: {
    type: String,
    enum: ['clay', 'loam', 'sandy', 'silt', 'peat', 'chalk']
  },
  waterSource: {
    type: String,
    enum: ['river', 'well', 'irrigation', 'rainwater', 'mixed']
  },
  establishedDate: Date,
  description: String,
  images: [String],
  certifications: [{
    name: String,
    issuedBy: String,
    issuedDate: Date,
    expiryDate: Date,
    certificateNumber: String
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Farm', farmSchema);