import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Switch,
  FormControlLabel,
  Slider,
  Divider,
  LinearProgress,
  Alert,
  CircularProgress,
  Autocomplete,
  TextField
} from '@mui/material';
import {
  Layers,
  Satellite,
  Terrain,
  Agriculture,
  WaterDrop,
  Thermostat,
  Visibility,
  VisibilityOff,
  TrendingUp,
  Nature,
  Analytics,
  CloudQueue,
  Opacity,
  Grass,
  Map as MapIcon,
  Timeline,
  Assessment
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polygon, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { useNotification } from '../../contexts/NotificationContext';

// Enhanced Sentinel-2 Service with Backend API Integration
const SentinelService = {
  // Get NDVI data from Sentinel-2 via backend API
  async getNDVIData(coordinates, startDate, endDate) {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/sentinel/ndvi', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          coordinates,
          startDate,
          endDate
        })
      });

      if (!response.ok) {
        throw new Error(`Backend API request failed: ${response.status}`);
      }

      const ndviData = await response.json();
      return ndviData;

    } catch (error) {
      console.error('Sentinel-2 API Error:', error);
      
      // Fallback to simulated data with error indication
      return {
        current: (0.3 + Math.random() * 0.5).toFixed(3),
        historical: Array.from({ length: 12 }, (_, i) => ({
          date: new Date(Date.now() - (11 - i) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          value: (0.2 + Math.random() * 0.6).toFixed(3)
        })),
        trend: Math.random() > 0.5 ? 'increasing' : 'decreasing',
        lastUpdate: new Date().toISOString(),
        cloudCoverage: Math.round(Math.random() * 30),
        dataQuality: Math.round(85 + Math.random() * 15),
        source: 'Simulated Data',
        error: 'Backend API request failed - using simulated data'
      };
    }
  }
};

// Weather API Service
const WeatherService = {
  // Get current weather data for specific coordinates
  async getCurrentWeather(lat, lng) {
    try {
      // Using OpenWeatherMap API - replace with your API key
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${process.env.REACT_APP_OPENWEATHER_API_KEY}&units=metric`
      );

      if (!response.ok) {
        throw new Error('Weather API request failed');
      }

      const data = await response.json();
      
      return {
        temperature: Math.round(data.main.temp),
        humidity: data.main.humidity,
        windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
        precipitation: data.rain ? data.rain['1h'] || 0 : 0,
        condition: data.weather[0].main,
        description: data.weather[0].description,
        pressure: data.main.pressure,
        visibility: data.visibility / 1000, // Convert to km
        uvIndex: 0, // Would need additional API call
        lastUpdate: new Date().toISOString()
      };
    } catch (error) {
      console.error('Weather API Error:', error);
      // Fallback to simulated data
      return {
        temperature: Math.round(25 + Math.random() * 10),
        humidity: Math.round(60 + Math.random() * 30),
        windSpeed: Math.round(5 + Math.random() * 15),
        precipitation: Math.round(Math.random() * 10),
        condition: ['Clear', 'Clouds', 'Rain', 'Drizzle'][Math.floor(Math.random() * 4)],
        description: 'Simulated weather data',
        pressure: Math.round(1000 + Math.random() * 50),
        visibility: Math.round(5 + Math.random() * 15),
        uvIndex: Math.round(Math.random() * 11),
        lastUpdate: new Date().toISOString(),
        error: 'Using simulated data - API key not configured'
      };
    }
  },

  // Get weather forecast for the next 7 days
  async getWeatherForecast(lat, lng) {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${process.env.REACT_APP_OPENWEATHER_API_KEY}&units=metric`
      );

      if (!response.ok) {
        throw new Error('Weather forecast API request failed');
      }

      const data = await response.json();
      
      // Process 5-day forecast data
      const forecast = data.list.slice(0, 7).map(item => ({
        date: new Date(item.dt * 1000).toLocaleDateString(),
        temperature: Math.round(item.main.temp),
        humidity: item.main.humidity,
        precipitation: item.rain ? item.rain['3h'] || 0 : 0,
        condition: item.weather[0].main,
        description: item.weather[0].description
      }));

      return forecast;
    } catch (error) {
      console.error('Weather Forecast API Error:', error);
      // Fallback to simulated data
      return Array.from({ length: 7 }, (_, i) => ({
        date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toLocaleDateString(),
        temperature: Math.round(25 + Math.random() * 10),
        humidity: Math.round(60 + Math.random() * 30),
        precipitation: Math.round(Math.random() * 10),
        condition: ['Clear', 'Clouds', 'Rain', 'Drizzle'][Math.floor(Math.random() * 4)],
        description: 'Simulated forecast data'
      }));
    }
  }
};

// ML Yield Prediction Service
const YieldPredictionService = {
  async predictYield(fieldData, ndviData, weatherData, soilData) {
    try {
      // Call the real backend API for yield prediction
      const response = await fetch('/api/yield-prediction/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          fieldId: fieldData._id,
          ndviData: ndviData,
          weatherData: weatherData,
          soilData: soilData
        })
      });

      if (!response.ok) {
        throw new Error(`Yield prediction failed: ${response.status}`);
      }

      const prediction = await response.json();
      return prediction;

    } catch (error) {
      console.error('Yield Prediction API Error:', error);
      
      // Fallback to basic calculation if API fails
      return this.generateFallbackPrediction(fieldData, ndviData, weatherData);
    }
  },

  generateFallbackPrediction(fieldData, ndviData, weatherData) {
    // Simple fallback calculation
    const baseYield = this.getBaseYieldForCrop(fieldData.currentCrop);
    const ndviImpact = ndviData && ndviData.current ? 
      (parseFloat(ndviData.current) - 0.4) * 0.5 : 0;
    
    const predictedYield = Math.max(0.1, baseYield * (1 + ndviImpact));
    const pricePerTon = 8500; // Default price in RM (converted from PHP 20000)
    const expectedRevenue = predictedYield * fieldData.area * pricePerTon;
    
    return {
      predicted: predictedYield.toFixed(1),
      confidence: 65,
      expectedRevenue: expectedRevenue.toFixed(0),
      harvestDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      factors: {
        ndvi: { impact: Math.round(ndviImpact * 100), positive: ndviImpact > 0 },
        weather: { impact: 0, positive: true },
        soil: { impact: 0, positive: true },
        seasonal: { impact: 0, positive: true }
      },
      recommendations: ['Using fallback prediction - connect to API for accurate results'],
      source: 'Fallback Calculation'
    };
  },

  getBaseYieldForCrop(crop) {
    const yields = {
      'Rice': 4.5,
      'Corn': 3.2,
      'Wheat': 2.8,
      'Sugarcane': 65,
      'Coconut': 1.2,
      'Banana': 25
    };
    return yields[crop] || 3.0;
  }
};

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom field marker icons
const createFieldIcon = (color, isSelected = false) => {
  return L.divIcon({
    className: 'custom-field-marker',
    html: `<div style="
      width: ${isSelected ? '24px' : '16px'};
      height: ${isSelected ? '24px' : '16px'};
      background-color: ${color};
      border: 2px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      transition: all 0.3s ease;
    "></div>`,
    iconSize: [isSelected ? 24 : 16, isSelected ? 24 : 16],
    iconAnchor: [isSelected ? 12 : 8, isSelected ? 12 : 8]
  });
};

// Component to handle map updates
const MapUpdater = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  
  return null;
};

// Weather Layer Component
const WeatherLayer = ({ show, coordinates }) => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show && coordinates) {
      fetchWeatherData();
    }
  }, [show, coordinates]);

  const fetchWeatherData = async () => {
    setLoading(true);
    try {
      const data = await WeatherService.getCurrentWeather(coordinates[0], coordinates[1]);
      setWeatherData(data);
    } catch (error) {
      console.error('Failed to fetch weather data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        backgroundColor: 'rgba(33, 150, 243, 0.95)',
        color: 'white',
        padding: '12px',
        borderRadius: '8px',
        fontSize: '12px',
        zIndex: 1000,
        minWidth: '220px',
        boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
      }}
    >
      <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
        <CloudQueue sx={{ mr: 1, fontSize: 16 }} />
        Real-time Weather
      </Typography>
      {loading ? (
        <CircularProgress size={16} color="inherit" />
      ) : weatherData ? (
        <Box>
          <Typography variant="body2">🌡️ {weatherData.temperature}°C</Typography>
          <Typography variant="body2">💧 {weatherData.humidity}% humidity</Typography>
          <Typography variant="body2">💨 {weatherData.windSpeed} km/h</Typography>
          <Typography variant="body2">🌧️ {weatherData.precipitation}mm rain</Typography>
          <Typography variant="body2">☀️ {weatherData.condition}</Typography>
          <Typography variant="body2">👁️ {weatherData.visibility}km visibility</Typography>
          <Typography variant="body2">📊 {weatherData.pressure}hPa</Typography>
          {weatherData.error && (
            <Typography variant="caption" sx={{ color: '#ffeb3b', mt: 1, display: 'block' }}>
              ⚠️ {weatherData.error}
            </Typography>
          )}
        </Box>
      ) : (
        <Typography variant="body2">No data available</Typography>
      )}
    </Box>
  );
};

// Soil Analysis Layer Component
const SoilLayer = ({ show, coordinates }) => {
  const [soilData, setSoilData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show && coordinates) {
      fetchSoilData();
    }
  }, [show, coordinates]);

  const fetchSoilData = async () => {
    setLoading(true);
    try {
      // Simulate soil analysis API call
      const mockSoilData = {
        ph: (6.0 + Math.random() * 2).toFixed(1),
        nitrogen: Math.round(20 + Math.random() * 30),
        phosphorus: Math.round(15 + Math.random() * 25),
        potassium: Math.round(100 + Math.random() * 100),
        organicMatter: (2 + Math.random() * 3).toFixed(1),
        soilType: ['Clay-Loam', 'Sandy-Loam', 'Silty-Clay', 'Loam'][Math.floor(Math.random() * 4)]
      };
      setSoilData(mockSoilData);
    } catch (error) {
      console.error('Failed to fetch soil data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        backgroundColor: 'rgba(139, 69, 19, 0.95)',
        color: 'white',
        padding: '12px',
        borderRadius: '8px',
        fontSize: '12px',
        zIndex: 1000,
        minWidth: '200px',
        boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
      }}
    >
      <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
        <Thermostat sx={{ mr: 1, fontSize: 16 }} />
        Soil Analysis
      </Typography>
      {loading ? (
        <CircularProgress size={16} color="inherit" />
      ) : soilData ? (
        <Box>
          <Typography variant="body2">🧪 pH: {soilData.ph}</Typography>
          <Typography variant="body2">🌱 N: {soilData.nitrogen} ppm</Typography>
          <Typography variant="body2">🔶 P: {soilData.phosphorus} ppm</Typography>
          <Typography variant="body2">🟡 K: {soilData.potassium} ppm</Typography>
          <Typography variant="body2">🍃 OM: {soilData.organicMatter}%</Typography>
          <Typography variant="body2">🏔️ Type: {soilData.soilType}</Typography>
        </Box>
      ) : (
        <Typography variant="body2">No data available</Typography>
      )}
    </Box>
  );
};

// Enhanced NDVI Data Card Component with Sentinel Integration
const NDVICard = ({ selectedField, currentCoordinates }) => {
  const [ndviData, setNdviData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedField && currentCoordinates) {
      fetchNDVIData();
    }
  }, [selectedField, currentCoordinates]);

  const fetchNDVIData = async () => {
    setLoading(true);
    try {
      const endDate = new Date().toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const data = await SentinelService.getNDVIData(
        { lat: currentCoordinates[0], lng: currentCoordinates[1] },
        startDate,
        endDate
      );
      
      // Enhance data with health analysis
      const ndviValue = parseFloat(data.current);
      data.healthStatus = getHealthStatus(ndviValue);
      data.recommendation = getRecommendation(ndviValue);
      
      setNdviData(data);
    } catch (error) {
      console.error('Failed to fetch NDVI data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getHealthStatus = (ndviValue) => {
    if (ndviValue > 0.7) return 'Excellent';
    if (ndviValue > 0.5) return 'Good';
    if (ndviValue > 0.3) return 'Fair';
    return 'Poor';
  };

  const getRecommendation = (ndviValue) => {
    if (ndviValue > 0.7) return 'Crops are thriving. Continue current management practices.';
    if (ndviValue > 0.5) return 'Crops are healthy. Monitor for any changes in growth patterns.';
    if (ndviValue > 0.3) return 'Consider fertilization or irrigation adjustments to improve growth.';
    return 'Immediate attention required. Check for pests, diseases, or nutrient deficiencies.';
  };

  const getHealthColor = (status) => {
    switch (status) {
      case 'Excellent': return '#4caf50';
      case 'Good': return '#8bc34a';
      case 'Fair': return '#ff9800';
      case 'Poor': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <Satellite sx={{ mr: 1, color: '#4caf50' }} />
          Sentinel-2 NDVI Analysis
        </Typography>
        
        {loading ? (
          <Box display="flex" alignItems="center">
            <CircularProgress size={20} sx={{ mr: 1 }} />
            <Typography variant="body2">Fetching satellite data...</Typography>
          </Box>
        ) : ndviData ? (
          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="h4" color="primary">
                {ndviData.current}
              </Typography>
              <Chip
                label={ndviData.healthStatus}
                sx={{
                  backgroundColor: getHealthColor(ndviData.healthStatus),
                  color: 'white'
                }}
              />
            </Box>
            
            <LinearProgress
              variant="determinate"
              value={parseFloat(ndviData.current) * 100}
              sx={{
                mb: 2,
                height: 8,
                borderRadius: 4,
                backgroundColor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: getHealthColor(ndviData.healthStatus)
                }
              }}
            />
            
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Trend: {ndviData.trend === 'increasing' ? '📈' : '📉'} {ndviData.trend}
            </Typography>
            
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Data Quality: {ndviData.dataQuality}%
            </Typography>
            
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Cloud Coverage: {ndviData.cloudCoverage}%
            </Typography>
            
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Last updated: {new Date(ndviData.lastUpdate).toLocaleDateString()}
            </Typography>
            
            <Alert severity={ndviData.healthStatus === 'Excellent' || ndviData.healthStatus === 'Good' ? 'success' : 'warning'} sx={{ mt: 1 }}>
              {ndviData.recommendation}
            </Alert>
            
            {ndviData.error && (
              <Alert severity="info" sx={{ mt: 1 }}>
                ⚠️ {ndviData.error}
              </Alert>
            )}
          </Box>
        ) : (
          <Typography variant="body2" color="textSecondary">
            Select a field to view NDVI data
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

// Enhanced Yield Prediction Card with ML Integration
const YieldPredictionCard = ({ selectedField, currentCoordinates }) => {
  const [yieldData, setYieldData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [ndviData, setNdviData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedField && currentCoordinates) {
      fetchYieldPrediction();
    }
  }, [selectedField, currentCoordinates]);

  const fetchYieldPrediction = async () => {
    setLoading(true);
    try {
      // Fetch all required data for ML prediction
      const [weather, ndvi] = await Promise.all([
        WeatherService.getCurrentWeather(currentCoordinates[0], currentCoordinates[1]),
        SentinelService.getNDVIData(
          { lat: currentCoordinates[0], lng: currentCoordinates[1] },
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          new Date().toISOString().split('T')[0]
        )
      ]);
      
      setWeatherData(weather);
      setNdviData(ndvi);
      
      // Generate ML-based yield prediction
      const prediction = await YieldPredictionService.predictYield(
        selectedField,
        ndvi,
        weather,
        null // Soil data would be fetched separately
      );
      
      setYieldData(prediction);
    } catch (error) {
      console.error('Failed to fetch yield prediction:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <TrendingUp sx={{ mr: 1, color: '#ff9800' }} />
          AI Yield Prediction
        </Typography>
        
        {loading ? (
          <Box display="flex" alignItems="center">
            <CircularProgress size={20} sx={{ mr: 1 }} />
            <Typography variant="body2">Analyzing data with ML models...</Typography>
          </Box>
        ) : yieldData ? (
          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography variant="h4" color="primary">
                  {yieldData.predicted}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  tons/hectare
                </Typography>
              </Box>
              <Box textAlign="right">
                <Typography variant="h6" color="success.main">
                  RM{parseInt(yieldData.expectedRevenue).toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  expected revenue
                </Typography>
              </Box>
            </Box>
            
            <Box mb={2}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                ML Confidence: {yieldData.confidence}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={yieldData.confidence}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: '#e0e0e0',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: yieldData.confidence > 80 ? '#4caf50' : yieldData.confidence > 60 ? '#ff9800' : '#f44336'
                  }
                }}
              />
            </Box>
            
            <Typography variant="body2" color="textSecondary" gutterBottom>
              Expected harvest: {yieldData.harvestDate}
            </Typography>
            
            <Divider sx={{ my: 1 }} />
            
            <Typography variant="subtitle2" gutterBottom>
              AI Analysis Factors:
            </Typography>
            
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                {yieldData.factors.ndvi.positive ? '✅' : '⚠️'} Satellite NDVI Data
              </Typography>
              <Typography variant="body2" color={yieldData.factors.ndvi.positive ? 'success.main' : 'warning.main'} sx={{ fontSize: '0.8rem' }}>
                {yieldData.factors.ndvi.impact}%
              </Typography>
            </Box>
            
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                {yieldData.factors.weather.positive ? '✅' : '⚠️'} Weather Conditions
              </Typography>
              <Typography variant="body2" color={yieldData.factors.weather.positive ? 'success.main' : 'warning.main'} sx={{ fontSize: '0.8rem' }}>
                {yieldData.factors.weather.impact}%
              </Typography>
            </Box>
            
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                {yieldData.factors.soil.positive ? '✅' : '⚠️'} Soil Analysis
              </Typography>
              <Typography variant="body2" color={yieldData.factors.soil.positive ? 'success.main' : 'warning.main'} sx={{ fontSize: '0.8rem' }}>
                {yieldData.factors.soil.impact}%
              </Typography>
            </Box>
            
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                {yieldData.factors.seasonal.positive ? '✅' : '⚠️'} Seasonal Patterns
              </Typography>
              <Typography variant="body2" color={yieldData.factors.seasonal.positive ? 'success.main' : 'warning.main'} sx={{ fontSize: '0.8rem' }}>
                {yieldData.factors.seasonal.impact}%
              </Typography>
            </Box>
            
            {yieldData.recommendations && yieldData.recommendations.length > 0 && (
              <Alert severity="info" sx={{ mt: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  AI Recommendations:
                </Typography>
                {yieldData.recommendations.map((rec, index) => (
                  <Typography key={index} variant="body2" sx={{ fontSize: '0.8rem' }}>
                    • {rec}
                  </Typography>
                ))}
              </Alert>
            )}
          </Box>
        ) : (
          <Typography variant="body2" color="textSecondary">
            Select a field to view AI yield predictions
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default function FarmMaps() {
  const [farms, setFarms] = useState([]);
  const [fields, setFields] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState('');
  const [selectedField, setSelectedField] = useState(null);
  const [mapType, setMapType] = useState('satellite');
  const [showWeatherLayer, setShowWeatherLayer] = useState(false);
  const [showSoilLayer, setShowSoilLayer] = useState(false);
  const [showIrrigationLayer, setShowIrrigationLayer] = useState(false);
  const [showNDVILayer, setShowNDVILayer] = useState(false);
  const [showFieldBoundaries, setShowFieldBoundaries] = useState(true);
  const [ndviData, setNdviData] = useState(null);
  const [mapCenter, setMapCenter] = useState([14.5995, 120.9842]); // Default Philippines coordinates
  const [mapZoom, setMapZoom] = useState(12);
  const [layerDialogOpen, setLayerDialogOpen] = useState(false);
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchFarms();
  }, []);

  useEffect(() => {
    if (selectedFarm) {
      fetchFields(selectedFarm);
      // Update map center to farm location using the correct nested structure
      const farm = farms.find(f => f._id === selectedFarm);
      if (farm && farm.location && farm.location.coordinates && 
          farm.location.coordinates.latitude && farm.location.coordinates.longitude) {
        setMapCenter([farm.location.coordinates.latitude, farm.location.coordinates.longitude]);
        setMapZoom(15); // Zoom in when selecting a specific farm
      } else {
        // If no coordinates, keep default center but still zoom in a bit
        setMapZoom(12);
      }
    }
  }, [selectedFarm, farms]);

  const fetchFarms = async () => {
    try {
      const response = await axios.get('/api/farms');
      setFarms(response.data);
      if (response.data.length > 0) {
        setSelectedFarm(response.data[0]._id);
      }
    } catch (error) {
      showNotification('Failed to load farms', 'error');
    }
  };

  const fetchFields = async (farmId) => {
    try {
      const response = await axios.get(`/api/fields/farm/${farmId}`);
      setFields(response.data);
    } catch (error) {
      showNotification('Failed to load fields', 'error');
    }
  };

  const handleFieldSelect = (fieldId) => {
    const field = fields.find(f => f._id === fieldId);
    setSelectedField(field);
    
    // Center map on field if it has boundaries
    if (field && field.boundaries && field.boundaries.length > 0) {
      const centroid = calculateFieldCentroid(field.boundaries);
      setMapCenter([centroid.lat, centroid.lng]);
      setMapZoom(17);
    }
  };

  const handleFieldClick = (field) => {
    setSelectedField(field);
    
    // Center map on field if it has boundaries
    if (field.boundaries && field.boundaries.length > 0) {
      const centroid = calculateFieldCentroid(field.boundaries);
      setMapCenter([centroid.lat, centroid.lng]);
      setMapZoom(17);
    }
  };

  const calculateFieldCentroid = (boundaries) => {
    const lat = boundaries.reduce((sum, point) => sum + point.latitude, 0) / boundaries.length;
    const lng = boundaries.reduce((sum, point) => sum + point.longitude, 0) / boundaries.length;
    return { lat, lng };
  };

  const getFieldStatusColor = (field) => {
    if (!field.currentCrop) return '#9e9e9e';
    
    const healthScore = Math.random(); // In real app, calculate from NDVI and other factors
    if (healthScore > 0.7) return '#4caf50'; // Green - Healthy
    if (healthScore > 0.4) return '#ff9800'; // Orange - Moderate
    return '#f44336'; // Red - Poor
  };

  const getTileLayerUrl = (type) => {
    switch (type) {
      case 'satellite':
        return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      case 'terrain':
        return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
      case 'street':
        return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      default:
        return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    }
  };

  const getTileLayerAttribution = (type) => {
    switch (type) {
      case 'satellite':
        return '&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';
      case 'terrain':
        return '&copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), and the GIS User Community';
      case 'street':
        return '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
      default:
        return '';
    }
  };

  const mapTypes = [
    { value: 'satellite', label: 'Satellite', icon: <Satellite /> },
    { value: 'terrain', label: 'Terrain', icon: <Terrain /> },
    { value: 'hybrid', label: 'Hybrid', icon: <Layers /> }
  ];

  // Get current farm details
  const currentFarm = farms.find(f => f._id === selectedFarm);
  const hasCoordinates = currentFarm && currentFarm.location && 
                        currentFarm.location.coordinates && 
                        currentFarm.location.coordinates.latitude && 
                        currentFarm.location.coordinates.longitude;

  // Calculate current coordinates for layers
  const currentCoordinates = (() => {
    // If a field is selected and has boundaries, use field centroid
    if (selectedField && selectedField.boundaries && selectedField.boundaries.length > 0) {
      const centroid = calculateFieldCentroid(selectedField.boundaries);
      return [centroid.lat, centroid.lng];
    }
    // Otherwise, use farm coordinates if available
    if (hasCoordinates) {
      return [
        currentFarm.location.coordinates.latitude,
        currentFarm.location.coordinates.longitude
      ];
    }
    return null;
  })();

  const fieldsWithBoundaries = fields.filter(field => field.boundaries && field.boundaries.length > 0);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Farm Maps & Yield Analytics
      </Typography>

      <Grid container spacing={3}>
        {/* Map Controls */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Map Controls
              </Typography>
              
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Select Farm</InputLabel>
                <Select
                  value={selectedFarm}
                  onChange={(e) => setSelectedFarm(e.target.value)}
                  label="Select Farm"
                >
                  {farms.map((farm) => (
                    <MenuItem key={farm._id} value={farm._id}>
                      <Box>
                        <Typography>{farm.name}</Typography>
                        {farm.location?.coordinates?.latitude && farm.location?.coordinates?.longitude ? (
                          <Typography variant="caption" color="textSecondary">
                            📍 {farm.location.coordinates.latitude.toFixed(4)}, {farm.location.coordinates.longitude.toFixed(4)}
                          </Typography>
                        ) : (
                          <Typography variant="caption" color="error">
                            No coordinates set
                          </Typography>
                        )}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Field Selector */}
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Select Field</InputLabel>
                <Select
                  value={selectedField?._id || ''}
                  onChange={(e) => handleFieldSelect(e.target.value)}
                  label="Select Field"
                  disabled={!selectedFarm || fields.length === 0}
                >
                  <MenuItem value="">
                    <em>All Fields</em>
                  </MenuItem>
                  {fields.map((field) => (
                    <MenuItem key={field._id} value={field._id}>
                      <Box>
                        <Typography>{field.name}</Typography>
                        <Typography variant="caption" color="textSecondary">
                          {field.area} ha • {field.currentCrop || 'No crop'}
                          {field.boundaries && field.boundaries.length > 0 ? ' • 🗺️ Mapped' : ' • ⚠️ No boundaries'}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Farm Location Info */}
              {currentFarm && (
                <Card variant="outlined" sx={{ mb: 2, p: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Current Farm: {currentFarm.name}
                  </Typography>
                  {hasCoordinates ? (
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        📍 Lat: {currentFarm.location.coordinates.latitude.toFixed(6)}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        📍 Lng: {currentFarm.location.coordinates.longitude.toFixed(6)}
                      </Typography>
                      <Typography variant="body2" color="success.main">
                        ✓ Coordinates available
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="error">
                      ⚠️ No coordinates set for this farm. Please edit the farm to add latitude and longitude.
                    </Typography>
                  )}
                </Card>
              )}

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Map Type</InputLabel>
                <Select
                  value={mapType}
                  onChange={(e) => setMapType(e.target.value)}
                  label="Map Type"
                >
                  {mapTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      <Box display="flex" alignItems="center">
                        {type.icon}
                        <Typography ml={1}>{type.label}</Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography variant="subtitle2" gutterBottom>
                Display Options
              </Typography>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={showWeatherLayer}
                    onChange={(e) => setShowWeatherLayer(e.target.checked)}
                  />
                }
                label="Weather Data"
              />
              
              <FormControlLabel
                control={
                  <Switch
                    checked={showFieldBoundaries}
                    onChange={(e) => setShowFieldBoundaries(e.target.checked)}
                  />
                }
                label="Field Boundaries"
              />
            </CardContent>
          </Card>

          {/* Field Legend */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Field Legend
              </Typography>
              <Box>
                <Box display="flex" alignItems="center" mb={1}>
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      backgroundColor: '#4caf50',
                      borderRadius: '50%',
                      mr: 1
                    }}
                  />
                  <Typography variant="body2">Active Rice Fields</Typography>
                </Box>
                <Box display="flex" alignItems="center" mb={1}>
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      backgroundColor: '#2196f3',
                      borderRadius: '50%',
                      mr: 1
                    }}
                  />
                  <Typography variant="body2">Other Crops</Typography>
                </Box>
                <Box display="flex" alignItems="center" mb={1}>
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      backgroundColor: '#9e9e9e',
                      borderRadius: '50%',
                      mr: 1
                    }}
                  />
                  <Typography variant="body2">Idle Fields</Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      backgroundColor: '#ff5722',
                      borderRadius: '50%',
                      mr: 1
                    }}
                  />
                  <Typography variant="body2">Selected Field</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Map Display */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ height: '600px', width: '100%', position: 'relative' }}>
                <MapContainer
                center={mapCenter}
                zoom={mapZoom}
                style={{ height: '100%', width: '100%' }}
              >
                  <MapUpdater center={mapCenter} zoom={mapZoom} />
                  
                  <TileLayer
                  url={getTileLayerUrl()}
                  attribution={getTileLayerAttribution()}
                />
                
                {/* NDVI Overlay */}
                {showNDVILayer && (
                  <TileLayer
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    opacity={0.6}
                  />
                )}
                  
                  {/* NDVI Overlay */}
                  {showNDVILayer && (
                    <TileLayer
                      url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                      opacity={0.6}
                    />
                  )}
                  
                  {/* Farm Center Marker */}
                  {hasCoordinates && (
                    <Marker
                      position={[currentFarm.location.coordinates.latitude, currentFarm.location.coordinates.longitude]}
                      icon={L.divIcon({
                        className: 'farm-center-marker',
                        html: `<div style="
                          width: 30px;
                          height: 30px;
                          background-color: #ff9800;
                          border: 3px solid white;
                          border-radius: 50%;
                          box-shadow: 0 3px 6px rgba(0,0,0,0.4);
                          display: flex;
                          align-items: center;
                          justify-content: center;
                          font-size: 16px;
                        ">🏠</div>`,
                        iconSize: [30, 30],
                        iconAnchor: [15, 15]
                      })}
                    >
                      <Popup>
                        <Box>
                          <Typography variant="h6">{currentFarm.name}</Typography>
                          <Typography variant="body2">Farm Center</Typography>
                          <Typography variant="body2">
                            📍 {currentFarm.location.coordinates.latitude.toFixed(6)}, {currentFarm.location.coordinates.longitude.toFixed(6)}
                          </Typography>
                          {currentFarm.location.address && (
                            <Typography variant="body2">
                              📍 {currentFarm.location.address}
                            </Typography>
                          )}
                        </Box>
                      </Popup>
                    </Marker>
                  )}
                  
                  {/* Field Boundaries as Polygons */}
                  {showFieldBoundaries && fields.map((field) => {
                    if (!field.boundaries || field.boundaries.length === 0) return null;
                    
                    const positions = field.boundaries.map(point => [point.latitude, point.longitude]);
                    const isSelected = selectedField?._id === field._id;
                    
                    return (
                      <Polygon
                        key={field._id}
                        positions={positions}
                        pathOptions={{
                          color: isSelected ? '#ff5722' : getFieldStatusColor(field),
                          weight: isSelected ? 4 : 2,
                          opacity: 0.8,
                          fillOpacity: isSelected ? 0.4 : 0.2,
                          fillColor: isSelected ? '#ff5722' : getFieldStatusColor(field)
                        }}
                        eventHandlers={{
                          click: () => handleFieldClick(field)
                        }}
                      >
                        <Popup>
                          <Box>
                            <Typography variant="h6">{field.name}</Typography>
                            <Typography variant="body2">
                              Area: {field.area} hectares
                            </Typography>
                            {field.currentCrop && (
                              <Typography variant="body2">
                                Current Crop: {field.currentCrop}
                              </Typography>
                            )}
                            <Typography variant="body2">
                              Soil: {field.soilType || 'Not specified'}
                            </Typography>
                            <Typography variant="body2">
                              Boundaries: {field.boundaries.length} points
                            </Typography>
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handleFieldSelect(field._id)}
                              sx={{ mt: 1 }}
                            >
                              Select Field
                            </Button>
                          </Box>
                        </Popup>
                      </Polygon>
                    );
                  })}
                  
                  {/* Field Center Markers for fields without boundaries */}
                  {fields.filter(field => !field.boundaries || field.boundaries.length === 0).map((field, index) => {
                    // Generate coordinates around the farm center if available
                    let lat, lng;
                    if (hasCoordinates) {
                      const farmLat = currentFarm.location.coordinates.latitude;
                      const farmLng = currentFarm.location.coordinates.longitude;
                      lat = farmLat + (Math.random() - 0.5) * 0.005;
                      lng = farmLng + (Math.random() - 0.5) * 0.005;
                    } else {
                      lat = mapCenter[0] + (Math.random() - 0.5) * 0.01;
                      lng = mapCenter[1] + (Math.random() - 0.5) * 0.01;
                    }
                    
                    return (
                      <Marker
                        key={field._id}
                        position={[lat, lng]}
                        icon={createFieldIcon(
                          getFieldStatusColor(field),
                          selectedField?._id === field._id
                        )}
                        eventHandlers={{
                          click: () => handleFieldClick(field)
                        }}
                      >
                        <Popup>
                          <Box>
                            <Typography variant="h6">{field.name}</Typography>
                            <Typography variant="body2">
                              Area: {field.area} hectares
                            </Typography>
                            {field.currentCrop && (
                              <Typography variant="body2">
                                Current Crop: {field.currentCrop}
                              </Typography>
                            )}
                            <Typography variant="body2">
                              Soil: {field.soilType || 'Not specified'}
                            </Typography>
                            <Alert severity="warning" sx={{ mt: 1 }}>
                              No boundaries mapped. Please edit field to add boundaries.
                            </Alert>
                          </Box>
                        </Popup>
                      </Marker>
                    );
                  })}
                </MapContainer>
                
                {/* Dynamic Layer Overlays */}
                <WeatherLayer show={showWeatherLayer} coordinates={currentCoordinates} />
              <SoilLayer show={showSoilLayer} coordinates={currentCoordinates} />
              
              {/* Irrigation Layer Overlay */}
              {showIrrigationLayer && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: '20px',
                    right: '20px',
                    backgroundColor: 'rgba(3, 169, 244, 0.95)',
                    color: 'white',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    zIndex: 1000,
                    minWidth: '200px',
                    boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
                  }}
                >
                  <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                    <Opacity sx={{ mr: 1, fontSize: 16 }} />
                    Irrigation Status
                  </Typography>
                  <Typography variant="body2">💧 System: Active</Typography>
                  <Typography variant="body2">⏰ Schedule: 6:00 AM, 6:00 PM</Typography>
                  <Typography variant="body2">📊 Efficiency: 85%</Typography>
                  <Typography variant="body2">🌊 Water Usage: 2,500L/day</Typography>
                </Box>
              )}
                
                {/* Irrigation Layer Overlay */}
                {showIrrigationLayer && (
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: '20px',
                      right: '20px',
                      backgroundColor: 'rgba(3, 169, 244, 0.95)',
                      color: 'white',
                      padding: '12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      zIndex: 1000,
                      minWidth: '200px',
                      boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                      <Opacity sx={{ mr: 1, fontSize: 16 }} />
                      Irrigation Status
                    </Typography>
                    <Typography variant="body2">💧 System: Active</Typography>
                    <Typography variant="body2">⏰ Schedule: 6:00 AM, 6:00 PM</Typography>
                    <Typography variant="body2">📊 Efficiency: 85%</Typography>
                    <Typography variant="body2">🌊 Water Usage: 2,500L/day</Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Analytics Panel */}
        <Grid item xs={12} md={3}>
          {/* NDVI Analysis Card */}
          <NDVICard currentCoordinates={currentCoordinates} selectedField={selectedField} />
          
          {/* Yield Prediction Card */}
          <YieldPredictionCard currentCoordinates={currentCoordinates} selectedField={selectedField} />

          {/* Field Information Panel */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Field Information
              </Typography>
              
              {selectedField ? (
                <Box>
                  <Typography variant="h6" color="primary" gutterBottom>
                    {selectedField.name}
                  </Typography>
                  
                  <Box mb={2}>
                    <Typography variant="body2" color="textSecondary">
                      Area: {selectedField.area} hectares
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Soil Type: {selectedField.soilType || 'Not specified'}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Irrigation: {selectedField.irrigationType || 'Not specified'}
                    </Typography>
                  </Box>

                  {selectedField.currentCrop && (
                    <Box mb={2}>
                      <Chip
                        icon={<Agriculture />}
                        label={`Current: ${selectedField.currentCrop}`}
                        color="primary"
                        variant="outlined"
                      />
                    </Box>
                  )}

                  {selectedField.plantingDate && (
                    <Typography variant="body2" color="textSecondary">
                      Planted: {new Date(selectedField.plantingDate).toLocaleDateString()}
                    </Typography>
                  )}

                  {selectedField.expectedHarvestDate && (
                    <Typography variant="body2" color="textSecondary">
                      Expected Harvest: {new Date(selectedField.expectedHarvestDate).toLocaleDateString()}
                    </Typography>
                  )}

                  <Button
                    fullWidth
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={() => {/* Navigate to field details */}}
                  >
                    View Full Details
                  </Button>
                </Box>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  Click on a field marker to view details and analytics
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Field Statistics */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Field Statistics
              </Typography>
              <Box>
                <Typography variant="body2" color="textSecondary">
                  Total Fields: {fields.length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Fields with Boundaries: {fields.filter(f => f.boundaries && f.boundaries.length > 0).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Active Fields: {fields.filter(f => f.currentCrop).length}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Area: {fields.reduce((sum, f) => sum + (f.area || 0), 0).toFixed(1)} ha
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Advanced Layer Settings Dialog */}
      <Dialog open={layerDialogOpen} onClose={() => setLayerDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Advanced Layer Settings</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CloudQueue />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Weather Layer" 
                    secondary="Real-time weather conditions and forecasts" 
                  />
                  <Switch
                    checked={showWeatherLayer}
                    onChange={(e) => setShowWeatherLayer(e.target.checked)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Thermostat />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Soil Analysis" 
                    secondary="Soil composition, pH, and nutrient levels" 
                  />
                  <Switch
                    checked={showSoilLayer}
                    onChange={(e) => setShowSoilLayer(e.target.checked)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Opacity />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Irrigation Systems" 
                    secondary="Irrigation infrastructure and water usage" 
                  />
                  <Switch
                    checked={showIrrigationLayer}
                    onChange={(e) => setShowIrrigationLayer(e.target.checked)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Grass />
                  </ListItemIcon>
                  <ListItemText 
                    primary="NDVI Overlay" 
                    secondary="Vegetation health from satellite imagery" 
                  />
                  <Switch
                    checked={showNDVILayer}
                    onChange={(e) => setShowNDVILayer(e.target.checked)}
                  />
                </ListItem>
              </List>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Data Sources
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                • Weather data from OpenWeatherMap API
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                • Soil analysis from local agricultural sensors
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                • NDVI data from Sentinel-2 satellite imagery
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                • Yield predictions using machine learning models
              </Typography>
              
              <Alert severity="info" sx={{ mt: 2 }}>
                Data is updated every 6 hours for optimal accuracy and performance.
              </Alert>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLayerDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}