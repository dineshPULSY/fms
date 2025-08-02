const express = require('express');
const Crop = require('../models/Crop');
const Field = require('../models/Field');
const Farm = require('../models/Farm');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all crops for user
router.get('/', auth, async (req, res) => {
  try {
    const userFarms = await Farm.find({ owner: req.userId }).select('_id');
    const farmIds = userFarms.map(farm => farm._id);
    
    const fields = await Field.find({ farm: { $in: farmIds } }).select('_id');
    const fieldIds = fields.map(field => field._id);
    
    const crops = await Crop.find({ field: { $in: fieldIds } })
      .populate('field', 'name area')
      .populate({
        path: 'field',
        populate: {
          path: 'farm',
          select: 'name'
        }
      });
    
    res.json(crops);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create crop
router.post('/', auth, async (req, res) => {
  try {
    const field = await Field.findById(req.body.field).populate('farm');
    
    if (!field || field.farm.owner.toString() !== req.userId) {
      return res.status(404).json({ message: 'Field not found' });
    }

    const crop = new Crop(req.body);
    await crop.save();
    
    // Update field's current crop
    field.currentCrop = crop._id;
    await field.save();
    
    res.status(201).json({ message: 'Crop created successfully', crop });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update crop
router.put('/:id', auth, async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id).populate({
      path: 'field',
      populate: { path: 'farm' }
    });
    
    if (!crop || crop.field.farm.owner.toString() !== req.userId) {
      return res.status(404).json({ message: 'Crop not found' });
    }

    Object.assign(crop, req.body);
    await crop.save();

    res.json({ message: 'Crop updated successfully', crop });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;