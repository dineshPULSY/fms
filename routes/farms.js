const express = require('express');
const Farm = require('../models/Farm');
const Field = require('../models/Field');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all farms for user with field statistics
router.get('/', auth, async (req, res) => {
  try {
    const farms = await Farm.find({ owner: req.userId }).populate('owner', 'firstName lastName email');
    
    // Enrich farms with field statistics
    const farmsWithStats = await Promise.all(farms.map(async (farm) => {
      const fields = await Field.find({ farm: farm._id });
      
      const fieldsCount = fields.length;
      const activeCrops = fields.filter(field => field.currentCrop && field.currentCrop.trim() !== '').length;
      const totalFieldArea = fields.reduce((sum, field) => sum + (field.area || 0), 0);
      
      return {
        ...farm.toObject(),
        fieldsCount,
        activeCrops,
        totalFieldArea,
        fields: fields.length > 0 ? fields : undefined // Include fields if any exist
      };
    }));
    
    res.json(farmsWithStats);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single farm
router.get('/:id', auth, async (req, res) => {
  try {
    const farm = await Farm.findOne({ _id: req.params.id, owner: req.userId })
      .populate('owner', 'firstName lastName email');
    
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    // Get fields for this farm with statistics
    const fields = await Field.find({ farm: farm._id });
    const fieldsCount = fields.length;
    const activeCrops = fields.filter(field => field.currentCrop && field.currentCrop.trim() !== '').length;
    const totalFieldArea = fields.reduce((sum, field) => sum + (field.area || 0), 0);
    
    res.json({ 
      ...farm.toObject(), 
      fields,
      fieldsCount,
      activeCrops,
      totalFieldArea
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create farm
router.post('/', auth, async (req, res) => {
  try {
    const farmData = {
      ...req.body,
      owner: req.userId
    };

    const farm = new Farm(farmData);
    await farm.save();
    
    res.status(201).json({ message: 'Farm created successfully', farm });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update farm
router.put('/:id', auth, async (req, res) => {
  try {
    const farm = await Farm.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    res.json({ message: 'Farm updated successfully', farm });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete farm
router.delete('/:id', auth, async (req, res) => {
  try {
    const farm = await Farm.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    // Also delete associated fields
    await Field.deleteMany({ farm: req.params.id });

    res.json({ message: 'Farm deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;