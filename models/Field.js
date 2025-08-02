const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  farm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true
  },
  area: {
    type: Number,
    required: true // in hectares
  },
  boundaries: [{
    latitude: Number,
    longitude: Number
  }],
  soilCondition: {
    pH: Number,
    nitrogen: Number,
    phosphorus: Number,
    potassium: Number,
    organicMatter: Number,
    lastTested: Date
  },
  drainageSystem: {
    type: String,
    enum: ['good', 'moderate', 'poor']
  },
  currentCrop: {
    type: String, // Changed from ObjectId to String
    trim: true
  },
  soilType: {
    type: String,
    trim: true
  },
  irrigationType: {
    type: String,
    trim: true
  },
  plantingDate: Date,
  expectedHarvestDate: Date,
  status: {
    type: String,
    enum: ['active', 'fallow', 'preparation', 'harvested'],
    default: 'active'
  },
  notes: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Field', fieldSchema);