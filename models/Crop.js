const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
  field: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Field',
    required: true
  },
  variety: {
    type: String,
    required: true
  },
  plantingDate: {
    type: Date,
    required: true
  },
  expectedHarvestDate: Date,
  actualHarvestDate: Date,
  growthStage: {
    type: String,
    enum: ['seedling', 'tillering', 'stem_elongation', 'panicle_initiation', 'heading', 'flowering', 'grain_filling', 'maturity', 'harvested'],
    default: 'seedling'
  },
  seedSource: String,
  seedQuantity: Number, // kg per hectare
  fertilizers: [{
    name: String,
    type: String,
    quantity: Number,
    unit: String,
    applicationDate: Date,
    cost: Number
  }],
  pesticides: [{
    name: String,
    type: String,
    quantity: Number,
    unit: String,
    applicationDate: Date,
    targetPest: String,
    cost: Number
  }],
  irrigation: [{
    date: Date,
    duration: Number, // hours
    waterAmount: Number, // liters
    method: String
  }],
  yieldData: {
    expectedYield: Number, // tons per hectare
    actualYield: Number,
    quality: {
      type: String,
      enum: ['premium', 'grade_a', 'grade_b', 'grade_c']
    },
    moistureContent: Number,
    brokenGrains: Number
  },
  expenses: {
    seeds: Number,
    fertilizers: Number,
    pesticides: Number,
    labor: Number,
    machinery: Number,
    irrigation: Number,
    other: Number
  },
  revenue: Number,
  notes: String
}, {
  timestamps: true
});

module.exports = mongoose.model('Crop', cropSchema);