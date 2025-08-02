const express = require('express');
const Field = require('../models/Field');
const Farm = require('../models/Farm');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all fields for user's farms
router.get('/', auth, async (req, res) => {
  try {
    const userFarms = await Farm.find({ owner: req.userId }).select('_id');
    const farmIds = userFarms.map(farm => farm._id);
    
    const fields = await Field.find({ farm: { $in: farmIds } })
      .populate('farm', 'name');
    
    // Add farmName to each field for easier display
    const fieldsWithFarmName = fields.map(field => ({
      ...field.toObject(),
      farmName: field.farm ? field.farm.name : 'Unknown Farm'
    }));
    
    res.json(fieldsWithFarmName);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get fields by farm
router.get('/farm/:farmId', auth, async (req, res) => {
  try {
    // Verify farm ownership
    const farm = await Farm.findOne({ _id: req.params.farmId, owner: req.userId });
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    const fields = await Field.find({ farm: req.params.farmId });
    
    res.json(fields);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create field
router.post('/', auth, async (req, res) => {
  try {
    // Verify farm ownership
    const farm = await Farm.findOne({ _id: req.body.farm, owner: req.userId });
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    const field = new Field(req.body);
    await field.save();
    
    // Populate the farm name for response
    await field.populate('farm', 'name');
    
    res.status(201).json({ 
      message: 'Field created successfully', 
      field: {
        ...field.toObject(),
        farmName: field.farm ? field.farm.name : 'Unknown Farm'
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update field
router.put('/:id', auth, async (req, res) => {
  try {
    const field = await Field.findById(req.params.id).populate('farm');
    
    if (!field || field.farm.owner.toString() !== req.userId) {
      return res.status(404).json({ message: 'Field not found' });
    }

    Object.assign(field, req.body);
    await field.save();
    
    // Populate the farm name for response
    await field.populate('farm', 'name');

    res.json({ 
      message: 'Field updated successfully', 
      field: {
        ...field.toObject(),
        farmName: field.farm ? field.farm.name : 'Unknown Farm'
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete field
router.delete('/:id', auth, async (req, res) => {
  try {
    const field = await Field.findById(req.params.id).populate('farm');
    
    if (!field || field.farm.owner.toString() !== req.userId) {
      return res.status(404).json({ message: 'Field not found' });
    }

    await Field.findByIdAndDelete(req.params.id);
    res.json({ message: 'Field deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;