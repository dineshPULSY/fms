const express = require('express');
const auth = require('../middleware/auth');
const Field = require('../models/Field');
const Crop = require('../models/Crop');

const router = express.Router();

// AI Yield Prediction endpoint
router.post('/predict', auth, async (req, res) => {
  try {
    const { fieldId, ndviData, weatherData, soilData } = req.body;

    // Get field information from database
    const field = await Field.findById(fieldId).populate('currentCrop');
    if (!field) {
      return res.status(404).json({ message: 'Field not found' });
    }

    // Get historical yield data for this field
    const historicalYields = await Crop.find({
      field: fieldId,
      'yieldData.actualYield': { $exists: true }
    }).sort({ actualHarvestDate: -1 }).limit(5);

    // Calculate yield prediction using multiple factors
    const prediction = await calculateYieldPrediction(field, ndviData, weatherData, soilData, historicalYields);

    res.json(prediction);

  } catch (error) {
    console.error('Yield prediction error:', error);
    res.status(500).json({ message: 'Failed to generate yield prediction' });
  }
});

async function calculateYieldPrediction(field, ndviData, weatherData, soilData, historicalYields) {
  // Base yield for crop type
  const baseYields = {
    'Rice': 4.5,
    'Corn': 3.2,
    'Wheat': 2.8,
    'Sugarcane': 65,
    'Coconut': 1.2,
    'Banana': 25,
    'Vegetables': 15
  };

  const cropType = field.currentCrop || 'Rice';
  let baseYield = baseYields[cropType] || 3.0;

  // Historical yield adjustment
  if (historicalYields.length > 0) {
    const avgHistoricalYield = historicalYields.reduce((sum, crop) => 
      sum + (crop.yieldData.actualYield || 0), 0) / historicalYields.length;
    baseYield = (baseYield + avgHistoricalYield) / 2; // Blend with historical data
  }

  // NDVI Impact Analysis
  let ndviImpact = 0;
  let ndviConfidence = 50;
  
  if (ndviData && ndviData.current) {
    const currentNDVI = parseFloat(ndviData.current);
    
    if (ndviData.landUseType === 'Urban/Built-up') {
      ndviImpact = -0.9; // Severe negative impact for urban areas
      ndviConfidence = 95;
    } else if (currentNDVI > 0.6) {
      ndviImpact = 0.2; // 20% increase for excellent vegetation
      ndviConfidence = 90;
    } else if (currentNDVI > 0.4) {
      ndviImpact = 0.1; // 10% increase for good vegetation
      ndviConfidence = 85;
    } else if (currentNDVI > 0.2) {
      ndviImpact = -0.1; // 10% decrease for poor vegetation
      ndviConfidence = 80;
    } else {
      ndviImpact = -0.4; // 40% decrease for very poor vegetation
      ndviConfidence = 85;
    }

    // Trend analysis
    if (ndviData.trend === 'increasing') {
      ndviImpact += 0.05;
    } else if (ndviData.trend === 'decreasing') {
      ndviImpact -= 0.05;
    }
  }

  // Weather Impact Analysis
  let weatherImpact = 0;
  let weatherConfidence = 50;
  
  if (weatherData && !weatherData.error) {
    const temp = weatherData.temperature || 25;
    const humidity = weatherData.humidity || 60;
    const rainfall = weatherData.rainfall || 0;
    
    // Temperature impact (optimal range varies by crop)
    const optimalTemp = getOptimalTemperature(cropType);
    const tempDeviation = Math.abs(temp - optimalTemp);
    
    if (tempDeviation < 3) {
      weatherImpact += 0.1; // Good temperature
    } else if (tempDeviation > 8) {
      weatherImpact -= 0.15; // Poor temperature
    }
    
    // Humidity impact
    if (humidity >= 50 && humidity <= 80) {
      weatherImpact += 0.05; // Good humidity
    } else if (humidity < 30 || humidity > 90) {
      weatherImpact -= 0.1; // Poor humidity
    }
    
    // Rainfall impact (simplified)
    if (rainfall > 0 && rainfall < 50) {
      weatherImpact += 0.05; // Good rainfall
    } else if (rainfall > 100) {
      weatherImpact -= 0.1; // Too much rain
    }
    
    weatherConfidence = 75;
  }

  // Soil Impact (simplified - would use actual soil data in production)
  let soilImpact = 0;
  let soilConfidence = 60;
  
  if (soilData) {
    soilImpact = 0.05; // Assume good soil if data available
    soilConfidence = 80;
  } else {
    // Use field area as proxy for soil quality (larger fields often better managed)
    if (field.area > 5) {
      soilImpact = 0.02;
    } else if (field.area < 1) {
      soilImpact = -0.02;
    }
  }

  // Seasonal Impact
  const seasonalImpact = calculateSeasonalImpact(cropType, new Date());

  // Calculate final prediction
  const totalImpact = ndviImpact + weatherImpact + soilImpact + seasonalImpact;
  const predictedYield = Math.max(0.1, baseYield * (1 + totalImpact));

  // Calculate confidence
  const overallConfidence = Math.round(
    (ndviConfidence * 0.4 + weatherConfidence * 0.3 + soilConfidence * 0.2 + 70 * 0.1)
  );

  // Calculate expected revenue (simplified pricing)
  const pricePerTon = getCropPrice(cropType);
  const expectedRevenue = predictedYield * field.area * pricePerTon;

  // Generate harvest date prediction
  const harvestDate = calculateHarvestDate(cropType, field.plantingDate);

  // Generate recommendations
  const recommendations = generateYieldRecommendations(
    ndviImpact, weatherImpact, soilImpact, ndviData, weatherData
  );

  return {
    predicted: predictedYield.toFixed(1),
    confidence: overallConfidence,
    expectedRevenue: expectedRevenue.toFixed(0),
    harvestDate: harvestDate,
    factors: {
      ndvi: {
        impact: Math.round(ndviImpact * 100),
        positive: ndviImpact > 0,
        confidence: ndviConfidence
      },
      weather: {
        impact: Math.round(weatherImpact * 100),
        positive: weatherImpact > 0,
        confidence: weatherConfidence
      },
      soil: {
        impact: Math.round(soilImpact * 100),
        positive: soilImpact > 0,
        confidence: soilConfidence
      },
      seasonal: {
        impact: Math.round(seasonalImpact * 100),
        positive: seasonalImpact > 0,
        confidence: 80
      }
    },
    recommendations: recommendations,
    fieldId: field._id,
    cropType: cropType,
    fieldArea: field.area,
    baseYield: baseYield.toFixed(1),
    historicalAverage: historicalYields.length > 0 ? 
      (historicalYields.reduce((sum, crop) => sum + (crop.yieldData.actualYield || 0), 0) / historicalYields.length).toFixed(1) : 
      'No data'
  };
}

function getOptimalTemperature(cropType) {
  const optimalTemps = {
    'Rice': 28,
    'Corn': 25,
    'Wheat': 20,
    'Sugarcane': 30,
    'Coconut': 27,
    'Banana': 26,
    'Vegetables': 22
  };
  return optimalTemps[cropType] || 25;
}

function getCropPrice(cropType) {
  // Simplified pricing in RM per ton (converted from PHP using 1 PHP ≈ 0.085 RM)
  const prices = {
    'Rice': 8500,      // Converted from PHP 20000 to RM
    'Corn': 6400,      // Converted from PHP 15000 to RM  
    'Wheat': 7650,     // Converted from PHP 18000 to RM
    'Sugarcane': 1060, // Converted from PHP 2500 to RM
    'Coconut': 10600,  // Converted from PHP 25000 to RM
    'Banana': 5100,    // Converted from PHP 12000 to RM
    'Vegetables': 12750 // Converted from PHP 30000 to RM
  };
  return prices[cropType] || 8500;
}

function calculateSeasonalImpact(cropType, currentDate) {
  const month = currentDate.getMonth() + 1;
  
  // Simplified seasonal impacts for Philippines
  const seasonalPatterns = {
    'Rice': {
      peak: [6, 7, 8, 9], // Wet season
      low: [1, 2, 3, 12] // Dry season
    },
    'Corn': {
      peak: [5, 6, 7, 8],
      low: [11, 12, 1, 2]
    }
  };
  
  const pattern = seasonalPatterns[cropType] || seasonalPatterns['Rice'];
  
  if (pattern.peak.includes(month)) {
    return 0.1; // 10% boost during peak season
  } else if (pattern.low.includes(month)) {
    return -0.05; // 5% reduction during low season
  }
  
  return 0; // Neutral impact
}

function calculateHarvestDate(cropType, plantingDate) {
  const growthPeriods = {
    'Rice': 120, // days
    'Corn': 90,
    'Wheat': 100,
    'Sugarcane': 365,
    'Coconut': 365,
    'Banana': 270,
    'Vegetables': 60
  };
  
  const growthDays = growthPeriods[cropType] || 120;
  const planting = plantingDate ? new Date(plantingDate) : new Date();
  const harvest = new Date(planting.getTime() + growthDays * 24 * 60 * 60 * 1000);
  
  return harvest.toISOString().split('T')[0];
}

function generateYieldRecommendations(ndviImpact, weatherImpact, soilImpact, ndviData, weatherData) {
  const recommendations = [];
  
  if (ndviData && ndviData.landUseType === 'Urban/Built-up') {
    recommendations.push("⚠️ Urban area detected - not suitable for traditional agriculture");
    recommendations.push("🏢 Consider alternative farming methods like hydroponics");
    return recommendations;
  }
  
  if (ndviImpact < -0.2) {
    recommendations.push("🚨 Poor vegetation health severely impacting yield");
    recommendations.push("💧 Immediate irrigation and nutrient management required");
    recommendations.push("🧪 Conduct comprehensive soil and plant tissue analysis");
  } else if (ndviImpact < 0) {
    recommendations.push("⚠️ Vegetation health below optimal - yield impact expected");
    recommendations.push("🌱 Consider fertilizer application and pest management");
  }
  
  if (weatherImpact < 0) {
    recommendations.push("🌤️ Weather conditions not optimal for crop growth");
    recommendations.push("💧 Adjust irrigation schedule based on weather patterns");
  }
  
  if (soilImpact < 0) {
    recommendations.push("🌱 Soil conditions may be limiting yield potential");
    recommendations.push("🧪 Recommend soil testing and amendment");
  }
  
  if (ndviImpact > 0.1 && weatherImpact > 0) {
    recommendations.push("✅ Excellent growing conditions - maximize inputs for optimal yield");
    recommendations.push("📈 Consider premium crop varieties for higher returns");
  }
  
  return recommendations;
}

module.exports = router;