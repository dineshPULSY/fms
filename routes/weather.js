const express = require('express');
const auth = require('../middleware/auth');

const router = express.Router();

// Mock weather data - in production, integrate with a real weather API
router.get('/:lat/:lon', auth, async (req, res) => {
  try {
    const { lat, lon } = req.params;
    
    // Mock weather data
    const weatherData = {
      current: {
        temperature: 28,
        humidity: 75,
        windSpeed: 12,
        condition: 'Partly Cloudy',
        icon: 'partly-cloudy',
        pressure: 1013,
        visibility: 10,
        uvIndex: 6
      },
      forecast: [
        { date: '2024-01-15', high: 30, low: 22, condition: 'Sunny', precipitation: 0 },
        { date: '2024-01-16', high: 29, low: 21, condition: 'Partly Cloudy', precipitation: 10 },
        { date: '2024-01-17', high: 27, low: 20, condition: 'Rainy', precipitation: 80 },
        { date: '2024-01-18', high: 26, low: 19, condition: 'Cloudy', precipitation: 30 },
        { date: '2024-01-19', high: 28, low: 21, condition: 'Sunny', precipitation: 0 }
      ],
      alerts: [
        {
          type: 'Heavy Rain Warning',
          severity: 'moderate',
          description: 'Heavy rainfall expected in the next 24 hours',
          startTime: '2024-01-17T06:00:00Z',
          endTime: '2024-01-17T18:00:00Z'
        }
      ]
    };
    
    res.json(weatherData);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;