import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Agriculture,
  Landscape,
  Grass, // Changed from Eco to Grass
  Assignment,
  TrendingUp,
  Warning,
  CheckCircle,
  Schedule
} from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import axios from 'axios';
import { useNotification } from '../../contexts/NotificationContext';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState(null);
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchDashboardData();
    fetchWeatherData();
  }, []);

  const fetchDashboardData = async () => {
   
    try {
      const response = await axios.get('/api/analytics/dashboard');
      setDashboardData(response.data);
    } catch (error) {
      showNotification('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherData = async () => {
    try {
      // Using default coordinates - in production, get from user's farm location
      const response = await axios.get('/api/weather/14.5995/120.9842');
      setWeather(response.data);
    } catch (error) {
      console.error('Failed to load weather data');
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const summaryCards = [
    {
      title: 'Total Farms',
      value: dashboardData?.summary?.totalFarms || 0,
      icon: <Agriculture />,
      color: '#2e7d32'
    },
    {
      title: 'Total Fields',
      value: dashboardData?.summary?.totalFields || 0,
      icon: <Landscape />,
      color: '#1976d2'
    },
    {
      title: 'Total Area',
      value: `${dashboardData?.summary?.totalArea || 0} ha`,
      icon: <TrendingUp />,
      color: '#ed6c02'
    },
    {
      title: 'Active Crops',
      value: dashboardData?.summary?.activeCrops || 0,
      icon: <Grass />, // Changed from Eco to Grass
      color: '#2e7d32'
    },
    {
      title: 'Pending Tasks',
      value: dashboardData?.summary?.pendingTasks || 0,
      icon: <Assignment />,
      color: '#d32f2f'
    }
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Summary
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {summaryCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={2.4} key={index}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="body2">
                      {card.title}
                    </Typography>
                    <Typography variant="h5" component="div">
                      {card.value}
                    </Typography>
                  </Box>
                  <Box sx={{ color: card.color }}>
                    {card.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Weather Widget */}
        {weather && (
          <Grid item xs={12} md={4}>
            <Card sx={{ height: 140 }}>
              <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h6" gutterBottom>
                  Current Weather
                </Typography>
                <Box display="flex" alignItems="center" gap={2} sx={{ flexGrow: 1 }}>
                  <Typography variant="h3">
                    {weather.current.temperature}°C
                  </Typography>
                  <Box>
                    <Typography variant="body1">
                      {weather.current.condition}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Humidity: {weather.current.humidity}%
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Wind: {weather.current.windSpeed} km/h
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Recent Tasks */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: 140 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', pb: 1 }}>
              <Typography variant="h6" gutterBottom>
                Recent Tasks
              </Typography>
              <Box sx={{ 
                flexGrow: 1, 
                overflow: 'auto',
                '&::-webkit-scrollbar': {
                  width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#f1f1f1',
                  borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#c1c1c1',
                  borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  background: '#a8a8a8',
                },
              }}>
                <List dense sx={{ py: 0 }}>
                  {dashboardData?.recentTasks?.map((task, index) => (
                    <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: '36px' }}>
                        {task.status === 'completed' ? (
                          <CheckCircle color="success" />
                        ) : task.priority === 'high' ? (
                          <Warning color="error" />
                        ) : (
                          <Schedule color="primary" />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={task.title}
                        secondary={`${task.fieldName} - ${task.dueDate}`}
                        primaryTypographyProps={{ variant: 'body2' }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                      <Chip
                        label={task.status}
                        size="small"
                        color={task.status === 'completed' ? 'success' : 'default'}
                        sx={{ ml: 1 }}
                      />
                    </ListItem>
                  )) || (
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText primary="No recent tasks" />
                    </ListItem>
                  )}
                </List>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Alerts */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: 140 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" gutterBottom>
                Alerts & Notifications
              </Typography>
              <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
                {dashboardData?.alerts?.map((alert, index) => (
                  <Alert 
                    key={index} 
                    severity={alert.severity} 
                    sx={{ mb: 1 }}
                  >
                    {alert.message}
                  </Alert>
                )) || (
                  <Alert severity="info">No active alerts</Alert>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Crop Distribution Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Crop Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dashboardData?.cropDistribution || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {(dashboardData?.cropDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Yield Trends */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Yield Trends (Last 6 Months)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboardData?.yieldTrends || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="yield" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    name="Yield (tons/ha)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}