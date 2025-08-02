const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  type: {
    type: String,
    enum: ['planting', 'fertilizing', 'irrigation', 'pest_control', 'harvesting', 'maintenance', 'monitoring', 'other'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  farm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm'
  },
  field: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Field'
  },
  crop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Crop'
  },
  dueDate: Date,
  completedDate: Date,
  estimatedDuration: Number, // hours
  actualDuration: Number,
  resources: [{
    name: String,
    quantity: Number,
    unit: String
  }],
  cost: Number,
  notes: String,
  attachments: [String]
}, {
  timestamps: true
});

module.exports = mongoose.model('Task', taskSchema);