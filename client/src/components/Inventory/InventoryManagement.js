import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Alert,
  Tabs,
  Tab,
  LinearProgress,
  Fab
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Inventory,
  Warning,
  CheckCircle,
  TrendingDown,
  Search,
  FilterList,
  Download,
  Upload,
  QrCode,
  Notifications
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import axios from 'axios';
import { useNotification } from '../../contexts/NotificationContext';

export default function InventoryManagement() {
  const [inventory, setInventory] = useState([]);
  const [filteredInventory, setFilteredInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [lowStockAlerts, setLowStockAlerts] = useState([]);
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: '',
    unit: '',
    unitPrice: '',
    supplier: '',
    description: '',
    minimumStock: '',
    maximumStock: '',
    location: '',
    expiryDate: null,
    batchNumber: '',
    qrCode: ''
  });

  const categories = [
    'seeds',
    'fertilizers',
    'pesticides',
    'tools',
    'machinery',
    'fuel',
    'other'
  ];

  const units = [
    'kg',
    'tons',
    'liters',
    'pieces',
    'bags',
    'bottles',
    'boxes'
  ];

  useEffect(() => {
    fetchInventory();
    checkLowStockAlerts();
  }, []);

  useEffect(() => {
    filterInventory();
  }, [inventory, searchTerm, categoryFilter]);

  const fetchInventory = async () => {
    try {
      const response = await axios.get('/api/inventory');
      setInventory(response.data);
    } catch (error) {
      showNotification('Failed to load inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  const checkLowStockAlerts = async () => {
    try {
      const response = await axios.get('/api/inventory/low-stock');
      setLowStockAlerts(response.data);
    } catch (error) {
      console.error('Failed to check low stock alerts');
    }
  };

  const filterInventory = () => {
    let filtered = inventory;

    if (searchTerm) {
      filtered = filtered.filter(item => {
        const name = item.name || '';
        const supplier = (item.supplier && item.supplier.name) || item.supplier || '';
        return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
               supplier.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(item => item.category === categoryFilter);
    }

    setFilteredInventory(filtered);
  };

  const handleSave = async () => {
    try {
      const dataToSend = {
        ...formData,
        currentStock: formData.quantity,
        unitCost: formData.unitPrice
      };
      
      if (editingItem) {
        await axios.put(`/api/inventory/${editingItem._id}`, dataToSend);
        showNotification('Item updated successfully', 'success');
      } else {
        await axios.post('/api/inventory', dataToSend);
        showNotification('Item added successfully', 'success');
      }
      
      setDialogOpen(false);
      setEditingItem(null);
      setFormData({
        name: '',
        category: '',
        quantity: '',
        unit: '',
        unitPrice: '',
        supplier: '',
        description: '',
        minimumStock: '',
        maximumStock: '',
        location: '',
        expiryDate: null,
        batchNumber: '',
        qrCode: ''
      });
      fetchInventory();
      checkLowStockAlerts();
    } catch (error) {
      showNotification('Failed to save item', 'error');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      category: item.category || '',
      quantity: item.currentStock || item.quantity || '',
      unit: item.unit || '',
      unitPrice: item.unitCost || item.unitPrice || '',
      supplier: (item.supplier && item.supplier.name) || item.supplier || '',
      description: item.description || '',
      minimumStock: item.minimumStock || '',
      maximumStock: item.maximumStock || '',
      location: item.location || '',
      expiryDate: item.expiryDate ? new Date(item.expiryDate) : null,
      batchNumber: item.batchNumber || '',
      qrCode: item.qrCode || ''
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axios.delete(`/api/inventory/${id}`);
        showNotification('Item deleted successfully', 'success');
        fetchInventory();
      } catch (error) {
        showNotification('Failed to delete item', 'error');
      }
    }
  };

  const getStockStatus = (item) => {
    const quantity = item.currentStock || item.quantity || 0;
    const maxStock = item.maximumStock || 100;
    const stockLevel = (quantity / maxStock) * 100;
    if (stockLevel <= 20) return { status: 'critical', color: 'error' };
    if (stockLevel <= 40) return { status: 'low', color: 'warning' };
    return { status: 'good', color: 'success' };
  };

  const exportInventory = async () => {
    try {
      const response = await axios.get('/api/inventory/export', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `inventory-${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      showNotification('Inventory exported successfully', 'success');
    } catch (error) {
      showNotification('Failed to export inventory', 'error');
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">
            Inventory Management
          </Typography>
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={exportInventory}
            >
              Export
            </Button>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setDialogOpen(true)}
            >
              Add Item
            </Button>
          </Box>
        </Box>

        {/* Low Stock Alerts */}
        {lowStockAlerts.length > 0 && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Low Stock Alerts ({lowStockAlerts.length} items)
            </Typography>
            {lowStockAlerts.slice(0, 3).map((item, index) => (
              <Typography key={index} variant="body2">
                • {item.name}: {item.currentStock || item.quantity || 0} {item.unit} remaining
              </Typography>
            ))}
            {lowStockAlerts.length > 3 && (
              <Typography variant="body2">
                ... and {lowStockAlerts.length - 3} more items
              </Typography>
            )}
          </Alert>
        )}

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      Total Items
                    </Typography>
                    <Typography variant="h4">
                      {inventory.length}
                    </Typography>
                  </Box>
                  <Inventory color="primary" sx={{ fontSize: 40 }} />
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
                      Low Stock Items
                    </Typography>
                    <Typography variant="h4" color="warning.main">
                      {lowStockAlerts.length}
                    </Typography>
                  </Box>
                  <Warning color="warning" sx={{ fontSize: 40 }} />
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
                      Total Value
                    </Typography>
                    <Typography variant="h4">
                      RM{inventory.reduce((sum, item) => {
                        const quantity = item.currentStock || item.quantity || 0;
                        const unitPrice = item.unitCost || item.unitPrice || 0;
                        return sum + (quantity * unitPrice);
                      }, 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <TrendingDown color="success" sx={{ fontSize: 40 }} />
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
                      Categories
                    </Typography>
                    <Typography variant="h4">
                      {new Set(inventory.map(item => item.category)).size}
                    </Typography>
                  </Box>
                  <FilterList color="info" sx={{ fontSize: 40 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Search items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: <Search />
                  }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    label="Category"
                  >
                    <MenuItem value="all">All Categories</MenuItem>
                    {categories.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Inventory Table */}
        <Card>
          <CardContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Quantity</TableCell>
                    <TableCell>Unit Price</TableCell>
                    <TableCell>Total Value</TableCell>
                    <TableCell>Stock Status</TableCell>
                    <TableCell>Supplier</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredInventory.map((item) => {
                    const stockStatus = getStockStatus(item);
                    const quantity = item.currentStock || item.quantity || 0;
                    const unitPrice = item.unitCost || item.unitPrice || 0;
                    const supplier = (item.supplier && item.supplier.name) || item.supplier || 'N/A';
                    
                    return (
                      <TableRow key={item._id}>
                        <TableCell>
                          <Box>
                            <Typography variant="body1">{item.name}</Typography>
                            {item.batchNumber && (
                              <Typography variant="caption" color="textSecondary">
                                Batch: {item.batchNumber}
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={item.category} size="small" />
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body1">
                              {quantity} {item.unit || ''}
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={(quantity / (item.maximumStock || 100)) * 100}
                              color={stockStatus.color}
                              sx={{ mt: 1, height: 4 }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell>RM{unitPrice.toLocaleString()}</TableCell>
                        <TableCell>RM{(quantity * unitPrice).toLocaleString()}</TableCell>
                        <TableCell>
                          <Chip
                            label={stockStatus.status}
                            color={stockStatus.color}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{supplier}</TableCell>
                        <TableCell>
                          <IconButton onClick={() => handleEdit(item)} size="small">
                            <Edit />
                          </IconButton>
                          <IconButton onClick={() => handleDelete(item._id)} size="small">
                            <Delete />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            {editingItem ? 'Edit Item' : 'Add New Item'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Item Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    label="Category"
                  >
                    {categories.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Unit</InputLabel>
                  <Select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    label="Unit"
                  >
                    {units.map((unit) => (
                      <MenuItem key={unit} value={unit}>
                        {unit}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Unit Price"
                  type="number"
                  value={formData.unitPrice}
                  onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Minimum Stock"
                  type="number"
                  value={formData.minimumStock}
                  onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Maximum Stock"
                  type="number"
                  value={formData.maximumStock}
                  onChange={(e) => setFormData({ ...formData, maximumStock: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Supplier"
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Batch Number"
                  value={formData.batchNumber}
                  onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DatePicker
                  label="Expiry Date"
                  value={formData.expiryDate}
                  onChange={(date) => setFormData({ ...formData, expiryDate: date })}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editingItem ? 'Update' : 'Add'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}