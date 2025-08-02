const express = require('express');
const Task = require('../models/Task');
const Farm = require('../models/Farm');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all tasks for user
router.get('/', auth, async (req, res) => {
  try {
    const userFarms = await Farm.find({ owner: req.userId }).select('_id');
    const farmIds = userFarms.map(farm => farm._id);
    
    const tasks = await Task.find({ farm: { $in: farmIds } })
      .populate('farm', 'name')
      .populate('field', 'name')
      .populate('assignedTo', 'firstName lastName')
      .sort({ dueDate: 1 });
    
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const farm = await Farm.findOne({ _id: req.body.farm, owner: req.userId });
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }

    const task = new Task(req.body);
    await task.save();
    
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update task
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('farm');
    
    if (!task || task.farm.owner.toString() !== req.userId) {
      return res.status(404).json({ message: 'Task not found' });
    }

    Object.assign(task, req.body);
    await task.save();

    res.json({ message: 'Task updated successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;