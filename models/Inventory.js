const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  farm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true
  },
  category: {
    type: String,
    enum: ['seeds', 'fertilizers', 'pesticides', 'tools', 'machinery', 'fuel', 'other'],
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  currentStock: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    required: true
  },
  minimumStock: {
    type: Number,
    default: 0
  },
  maximumStock: Number,
  unitCost: Number,
  supplier: {
    name: String,
    contact: String,
    email: String
  },
  location: String,
  expiryDate: Date,
  batchNumber: String,
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  transactions: [{
    type: {
      type: String,
      enum: ['purchase', 'usage', 'adjustment', 'waste']
    },
    quantity: Number,
    date: Date,
    reference: String,
    notes: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Inventory', inventorySchema);