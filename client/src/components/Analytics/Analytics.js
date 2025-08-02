import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
  CircularProgress,
  TextField
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Agriculture,
  AttachMoney,
  Assessment,
  Download,
  DateRange,
  BarChart,
  PieChart as PieChartIcon
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import axios from 'axios';
import { useNotification } from '../../contexts/NotificationContext';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function Analytics() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1), // Start of year
    endDate: new Date()
  });
  const [selectedFarm, setSelectedFarm] = useState('all');
  const [farms, setFarms] = useState([]);
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchFarms();
    fetchAnalyticsData();
  }, []);

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange, selectedFarm]);

  const fetchFarms = async () => {
    try {
      const response = await axios.get('/api/farms');
      setFarms(response.data);
    } catch (error) {
      console.error('Failed to load farms');
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      const params = {
        startDate: dateRange.startDate.toISOString(),
        endDate: dateRange.endDate.toISOString(),
        farmId: selectedFarm !== 'all' ? selectedFarm : undefined
      };

      const response = await axios.get('/api/analytics/comprehensive', { params });
      setAnalyticsData(response.data);
    } catch (error) {
      showNotification('Failed to load analytics data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async (format) => {
    try {
      const params = {
        startDate: dateRange.startDate.toISOString(),
        endDate: dateRange.endDate.toISOString(),
        farmId: selectedFarm !== 'all' ? selectedFarm : undefined,
        format
      };

      const response = await axios.get('/api/analytics/export', { 
        params,
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `farm-report-${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      showNotification(`Report exported as ${format.toUpperCase()}`, 'success');
    } catch (error) {
      showNotification('Failed to export report', 'error');
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const {
    summary,
    productionTrends,
    cropDistribution,
    financialData,
    yieldAnalysis,
    taskCompletion,
    weatherImpact,
    costAnalysis
  } = analyticsData || {};

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">
            Analytics & Reports
          </Typography>
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => exportReport('pdf')}
            >
              Export PDF
            </Button>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => exportReport('excel')}
            >
              Export Excel
            </Button>
          </Box>
        </Box>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Farm</InputLabel>
                  <Select
                    value={selectedFarm}
                    onChange={(e) => setSelectedFarm(e.target.value)}
                    label="Farm"
                  >
                    <MenuItem value="all">All Farms</MenuItem>
                    {farms.map((farm) => (
                      <MenuItem key={farm._id} value={farm._id}>
                        {farm.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <DatePicker
                  label="Start Date"
                  value={dateRange.startDate}
                  onChange={(date) => setDateRange({ ...dateRange, startDate: date })}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DatePicker
                  label="End Date"
                  value={dateRange.endDate}
                  onChange={(date) => setDateRange({ ...dateRange, endDate: date })}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={fetchAnalyticsData}
                  startIcon={<Assessment />}
                >
                  Generate Report
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Total Production
                    </Typography>
                    <Typography variant="h4">
                      {summary?.totalProduction || 0} tons
                    </Typography>
                    <Box display="flex" alignItems="center" mt={1}>
                      {summary?.productionChange >= 0 ? (
                        <TrendingUp color="success" />
                      ) : (
                        <TrendingDown color="error" />
                      )}
                      <Typography
                        variant="body2"
                        color={summary?.productionChange >= 0 ? 'success.main' : 'error.main'}
                        ml={1}
                      >
                        {Math.abs(summary?.productionChange || 0)}%
                      </Typography>
                    </Box>
                  </Box>
                  <Agriculture color="primary" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Total Revenue
                    </Typography>
                    <Typography variant="h4">
                      RM{(summary?.totalRevenue || 0).toLocaleString()}
                    </Typography>
                    <Box display="flex" alignItems="center" mt={1}>
                      {summary?.revenueChange >= 0 ? (
                        <TrendingUp color="success" />
                      ) : (
                        <TrendingDown color="error" />
                      )}
                      <Typography
                        variant="body2"
                        color={summary?.revenueChange >= 0 ? 'success.main' : 'error.main'}
                        ml={1}
                      >
                        {Math.abs(summary?.revenueChange || 0)}%
                      </Typography>
                    </Box>
                  </Box>
                  <AttachMoney color="success" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Average Yield
                    </Typography>
                    <Typography variant="h4">
                      {summary?.averageYield || 0} t/ha
                    </Typography>
                    <Box display="flex" alignItems="center" mt={1}>
                      {summary?.yieldChange >= 0 ? (
                        <TrendingUp color="success" />
                      ) : (
                        <TrendingDown color="error" />
                      )}
                      <Typography
                        variant="body2"
                        color={summary?.yieldChange >= 0 ? 'success.main' : 'error.main'}
                        ml={1}
                      >
                        {Math.abs(summary?.yieldChange || 0)}%
                      </Typography>
                    </Box>
                  </Box>
                  <BarChart color="info" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Profit Margin
                    </Typography>
                    <Typography variant="h4">
                      {summary?.profitMargin || 0}%
                    </Typography>
                    <Box display="flex" alignItems="center" mt={1}>
                      {summary?.marginChange >= 0 ? (
                        <TrendingUp color="success" />
                      ) : (
                        <TrendingDown color="error" />
                      )}
                      <Typography
                        variant="body2"
                        color={summary?.marginChange >= 0 ? 'success.main' : 'error.main'}
                        ml={1}
                      >
                        {Math.abs(summary?.marginChange || 0)}%
                      </Typography>
                    </Box>
                  </Box>
                  <Assessment color="warning" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs for Different Analytics Views */}
        <Card>
          <Tabs
            value={tabValue}
            onChange={(e, newValue) => setTabValue(newValue)}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab label="Production Trends" />
            <Tab label="Financial Analysis" />
            <Tab label="Yield Analysis" />
            <Tab label="Cost Breakdown" />
            <Tab label="Performance Metrics" />
          </Tabs>

          <CardContent>
            {/* Production Trends Tab */}
            {tabValue === 0 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Typography variant="h6" gutterBottom>
                    Production Over Time
                  </Typography>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={productionTrends || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="production"
                        stackId="1"
                        stroke="#8884d8"
                        fill="#8884d8"
                        name="Production (tons)"
                      />
                      <Area
                        type="monotone"
                        dataKey="target"
                        stackId="2"
                        stroke="#82ca9d"
                        fill="#82ca9d"
                        name="Target (tons)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="h6" gutterBottom>
                    Crop Distribution
                  </Typography>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={cropDistribution || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {(cropDistribution || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Grid>
              </Grid>
            )}

            {/* Financial Analysis Tab */}
            {tabValue === 1 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Revenue vs Expenses
                  </Typography>
                  <ResponsiveContainer width="100%" height={400}>
                    <RechartsBarChart data={financialData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="revenue" fill="#4caf50" name="Revenue" />
                      <Bar dataKey="expenses" fill="#f44336" name="Expenses" />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Profit Trend
                  </Typography>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={financialData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="profit" 
                        stroke="#2196f3" 
                        strokeWidth={3}
                        name="Profit"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Grid>
              </Grid>
            )}

            {/* Yield Analysis Tab */}
            {tabValue === 2 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Typography variant="h6" gutterBottom>
                    Yield Performance by Field
                  </Typography>
                  <ResponsiveContainer width="100%" height={400}>
                    <RechartsBarChart data={yieldAnalysis || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="fieldName" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="actualYield" fill="#4caf50" name="Actual Yield (t/ha)" />
                      <Bar dataKey="expectedYield" fill="#ff9800" name="Expected Yield (t/ha)" />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Typography variant="h6" gutterBottom>
                    Yield Statistics
                  </Typography>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="body2" color="textSecondary">
                        Average Yield: {summary?.averageYield || 0} t/ha
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Best Performing Field: {yieldAnalysis?.[0]?.fieldName || 'N/A'}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Yield Variance: {summary?.yieldVariance || 0}%
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* Cost Breakdown Tab */}
            {tabValue === 3 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Cost Distribution
                  </Typography>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={costAnalysis || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="amount"
                      >
                        {(costAnalysis || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Cost Details
                  </Typography>
                  <TableContainer component={Paper} variant="outlined">
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Category</TableCell>
                          <TableCell align="right">Amount</TableCell>
                          <TableCell align="right">Percentage</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {(costAnalysis || []).map((cost, index) => (
                          <TableRow key={index}>
                            <TableCell>{cost.name}</TableCell>
                            <TableCell align="right">RM{cost.amount.toLocaleString()}</TableCell>
                            <TableCell align="right">{cost.percentage}%</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            )}

            {/* Performance Metrics Tab */}
            {tabValue === 4 && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Task Completion Rate
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={taskCompletion || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {(taskCompletion || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Weather Impact Analysis
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={weatherImpact || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="rainfall" 
                        stroke="#2196f3" 
                        name="Rainfall (mm)"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="temperature" 
                        stroke="#ff5722" 
                        name="Avg Temperature (°C)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Key Performance Indicators
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="h6" color="primary">
                            {summary?.taskCompletionRate || 0}%
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            Task Completion Rate
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="h6" color="success.main">
                            {summary?.efficiencyScore || 0}%
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            Operational Efficiency
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="h6" color="warning.main">
                            {summary?.resourceUtilization || 0}%
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            Resource Utilization
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="h6" color="info.main">
                            {summary?.sustainabilityScore || 0}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            Sustainability Score
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>
      </Box>
    </LocalizationProvider>
  );
}