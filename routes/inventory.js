const express = require('express');
const Inventory = require('../models/Inventory');
const Farm = require('../models/Farm');
const auth = require('../middleware/auth');

const router = express.Router();

// Get inventory for user's farms
router.get('/', auth, async (req, res) => {
  try {
    const userFarms = await Farm.find({ owner: req.userId }).select('_id');
    const farmIds = userFarms.map(farm => farm._id);
    
    const inventory = await Inventory.find({ farm: { $in: farmIds } })
      .populate('farm', 'name');
    
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get low stock alerts
router.get('/low-stock', auth, async (req, res) => {
  try {
    const userFarms = await Farm.find({ owner: req.userId }).select('_id');
    const farmIds = userFarms.map(farm => farm._id);
    
    const lowStockItems = await Inventory.find({ 
      farm: { $in: farmIds },
      $expr: { $lte: ['$currentStock', '$minimumStock'] }
    }).populate('farm', 'name');
    
    res.json(lowStockItems);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create inventory item
router.post('/', auth, async (req, res) => {
  try {
    const farm = await Farm.findOne({ _id: req.body.farm, owner: req.userId });
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    const item = new Inventory(req.body);
    await item.save();
    
    res.status(201).json({ message: 'Inventory item created successfully', item });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update inventory
router.put('/:id', auth, async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id).populate('farm');
    
    if (!item || item.farm.owner.toString() !== req.userId) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    Object.assign(item, req.body);
    await item.save();

    res.json({ message: 'Inventory updated successfully', item });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete inventory item
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id).populate('farm');
    
    if (!item || item.farm.owner.toString() !== req.userId) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    await Inventory.findByIdAndDelete(req.params.id);
    res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;