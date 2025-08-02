import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';
import {
  Add,
  LocationOn,
  Landscape,
  MoreVert,
  Edit,
  Delete,
  Search
} from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import axios from 'axios';
import { useNotification } from '../../contexts/NotificationContext';

export default function FarmManagement() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    name: '',
    location: {
      address: '',
      coordinates: {
        latitude: '',
        longitude: ''
      }
    },
    totalArea: '',
    description: ''
  });

  useEffect(() => {
    fetchFarms();
  }, []);

  const fetchFarms = async () => {
    try {
      const response = await axios.get('/api/farms');
      setFarms(response.data);
    } catch (error) {
      showNotification('Failed to load farms', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Prepare data with proper structure
      const submitData = {
        name: formData.name,
        location: {
          address: formData.location.address,
          coordinates: {
            latitude: parseFloat(formData.location.coordinates.latitude) || null,
            longitude: parseFloat(formData.location.coordinates.longitude) || null
          }
        },
        totalArea: parseFloat(formData.totalArea),
        description: formData.description
      };

      if (editingFarm) {
        await axios.put(`/api/farms/${editingFarm._id}`, submitData);
        showNotification('Farm updated successfully', 'success');
      } else {
        await axios.post('/api/farms', submitData);
        showNotification('Farm created successfully', 'success');
      }
      fetchFarms();
      handleCloseDialog();
    } catch (error) {
      showNotification('Failed to save farm', 'error');
      console.error('Save error:', error);
    }
  };

  const handleDelete = async (farmId) => {
    if (window.confirm('Are you sure you want to delete this farm?')) {
      try {
        await axios.delete(`/api/farms/${farmId}`);
        showNotification('Farm deleted successfully', 'success');
        fetchFarms();
      } catch (error) {
        showNotification('Failed to delete farm', 'error');
      }
    }
    setAnchorEl(null);
  };

  const handleOpenDialog = (farm = null) => {
    if (farm) {
      setEditingFarm(farm);
      setFormData({
        name: farm.name || '',
        location: {
          address: farm.location?.address || '',
          coordinates: {
            latitude: farm.location?.coordinates?.latitude || '',
            longitude: farm.location?.coordinates?.longitude || ''
          }
        },
        totalArea: farm.totalArea || '',
        description: farm.description || ''
      });
    } else {
      setEditingFarm(null);
      setFormData({
        name: '',
        location: {
          address: '',
          coordinates: {
            latitude: '',
            longitude: ''
          }
        },
        totalArea: '',
        description: ''
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingFarm(null);
  };

  const handleMenuClick = (event, farm) => {
    setAnchorEl(event.currentTarget);
    setSelectedFarm(farm);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedFarm(null);
  };

  const [viewMode, setViewMode] = useState('cards');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFarms = farms.filter(farm => {
    const searchLower = searchQuery.toLowerCase();
    return (
      farm.name.toLowerCase().includes(searchLower) ||
      (farm.location?.address || '').toLowerCase().includes(searchLower) ||
      farm.totalArea.toString().includes(searchQuery)
    );
  });

  const renderTableView = () => (
    <Box>
      <Box mb={3}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search farms by name, location, or area..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
      </Box>
      <TableContainer component={Paper}>
        <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Location</TableCell>
            <TableCell>Total Area</TableCell>
            <TableCell>Fields Count</TableCell>
            <TableCell>Active Crops</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredFarms.map((farm) => (
            <TableRow key={farm._id}>
              <TableCell>{farm.name}</TableCell>
              <TableCell>
                <Box>
                  <Typography variant="body2">{farm.location?.address || 'No address specified'}</Typography>
                  {farm.location?.coordinates?.latitude && farm.location?.coordinates?.longitude && (
                    <Typography variant="body2" color="textSecondary" fontSize="0.75rem">
                      📍 {farm.location.coordinates.latitude.toFixed(4)}, {farm.location.coordinates.longitude.toFixed(4)}
                    </Typography>
                  )}
                </Box>
              </TableCell>
              <TableCell>{farm.totalArea} hectares</TableCell>
              <TableCell>{farm.fieldsCount || 0}</TableCell>
              <TableCell>
                <Chip
                  label={`${farm.activeCrops || 0} Active Crops`}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </TableCell>
              <TableCell>
                <IconButton
                  onClick={(e) => handleMenuClick(e, farm)}
                  size="small"
                >
                  <MoreVert />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </TableContainer>
    </Box>
  );

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Farm Management</Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
          >
            {viewMode === 'cards' ? 'Table View' : 'Card View'}
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
          >
            Add Farm
          </Button>
        </Box>
      </Box>

      {viewMode === 'cards' ? (
        <Box>
          <Box mb={3}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search farms by name, location, or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          <Grid container spacing={3}>
            {filteredFarms.map((farm) => (
              <Grid item xs={12} md={6} lg={4} key={farm._id}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                      <Box>
                        <Typography variant="h6" gutterBottom>
                          {farm.name}
                        </Typography>
                        <Box display="flex" alignItems="center" mb={1}>
                          <LocationOn fontSize="small" color="action" />
                          <Typography variant="body2" color="textSecondary" ml={0.5}>
                            {farm.location?.address || 'No address specified'}
                          </Typography>
                        </Box>
                        {farm.location?.coordinates?.latitude && farm.location?.coordinates?.longitude && (
                          <Box display="flex" alignItems="center" mb={1}>
                            <Typography variant="body2" color="textSecondary" fontSize="0.75rem">
                              📍 {farm.location.coordinates.latitude.toFixed(4)}, {farm.location.coordinates.longitude.toFixed(4)}
                            </Typography>
                          </Box>
                        )}
                        <Box display="flex" alignItems="center" mb={1}>
                          <Landscape fontSize="small" color="action" />
                          <Typography variant="body2" color="textSecondary" ml={0.5}>
                            {farm.totalArea} hectares
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="textSecondary">
                          {farm.fieldsCount || 0} fields
                        </Typography>
                      </Box>
                      <IconButton
                        onClick={(e) => handleMenuClick(e, farm)}
                        size="small"
                      >
                        <MoreVert />
                      </IconButton>
                    </Box>
                    
                    {farm.description && (
                      <Typography variant="body2" mt={2}>
                        {farm.description}
                      </Typography>
                    )}

                    <Box mt={2}>
                      <Chip
                        label={`${farm.activeCrops || 0} Active Crops`}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </Box>
                  </CardContent>
                  <CardActions>
                    <Button size="small" onClick={() => handleOpenDialog(farm)}>
                      Edit
                    </Button>
                    <Button size="small" color="primary">
                      View Details
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      ) : (
        renderTableView()
      )}

      {/* Add/Edit Farm Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingFarm ? 'Edit Farm' : 'Add New Farm'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Farm Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    name: e.target.value 
                  })}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Address/Location"
                  value={formData.location.address}
                  onChange={(e) => setFormData({
                    ...formData,
                    location: { 
                      ...formData.location, 
                      address: e.target.value 
                    }
                  })}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Total Area (hectares)"
                  type="number"
                  value={formData.totalArea}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    totalArea: e.target.value 
                  })}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Latitude"
                  type="number"
                  inputProps={{ step: "any" }}
                  value={formData.location.coordinates.latitude}
                  onChange={(e) => setFormData({
                    ...formData,
                    location: {
                      ...formData.location,
                      coordinates: { 
                        ...formData.location.coordinates, 
                        latitude: e.target.value 
                      }
                    }
                  })}
                  helperText="e.g., 14.5995"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Longitude"
                  type="number"
                  inputProps={{ step: "any" }}
                  value={formData.location.coordinates.longitude}
                  onChange={(e) => setFormData({
                    ...formData,
                    location: {
                      ...formData.location,
                      coordinates: { 
                        ...formData.location.coordinates, 
                        longitude: e.target.value 
                      }
                    }
                  })}
                  helperText="e.g., 120.9842"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    description: e.target.value 
                  })}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingFarm ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          handleOpenDialog(selectedFarm);
          handleMenuClose();
        }}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={() => handleDelete(selectedFarm?._id)}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
}