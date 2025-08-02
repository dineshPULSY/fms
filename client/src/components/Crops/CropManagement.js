import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Agriculture,
  Schedule,
  TrendingUp
} from '@mui/icons-material';
import axios from 'axios';
import { useNotification } from '../../contexts/NotificationContext';

export default function CropManagement() {
  const [crops, setCrops] = useState([]);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    variety: '',
    plantingDate: '',
    expectedHarvestDate: '',
    field: '', // Changed from fieldId to field
    growthStage: 'seedling',
    notes: ''
  });

  useEffect(() => {
    fetchCrops();
    fetchFields();
  }, []);

  const fetchCrops = async () => {
    try {
      const response = await axios.get('/api/crops');
      setCrops(response.data);
    } catch (error) {
      showNotification('Failed to load crops', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchFields = async () => {
    try {
      const response = await axios.get('/api/fields');
      setFields(response.data);
    } catch (error) {
      showNotification('Failed to load fields', 'error');
    }
  };

  const handleSave = async () => {
    try {
      // Validate required fields
      if (!formData.variety || !formData.plantingDate || !formData.field) {
        showNotification('Please fill in all required fields (Variety, Planting Date, Field)', 'error');
        return;
      }

      const cropData = {
        variety: formData.variety,
        plantingDate: formData.plantingDate,
        expectedHarvestDate: formData.expectedHarvestDate || undefined,
        field: formData.field, // This should be the field ObjectId
        growthStage: formData.growthStage,
        notes: formData.notes
      };

      if (selectedCrop) {
        await axios.put(`/api/crops/${selectedCrop._id}`, cropData);
        showNotification('Crop updated successfully', 'success');
      } else {
        await axios.post('/api/crops', cropData);
        showNotification('Crop created successfully', 'success');
      }
      setDialogOpen(false);
      fetchCrops();
      resetForm();
    } catch (error) {
      console.error('Error saving crop:', error.response?.data || error.message);
      showNotification(`Failed to save crop: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this crop?')) {
      try {
        await axios.delete(`/api/crops/${id}`);
        showNotification('Crop deleted successfully', 'success');
        fetchCrops();
      } catch (error) {
        showNotification('Failed to delete crop', 'error');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      variety: '',
      plantingDate: '',
      expectedHarvestDate: '',
      field: '',
      growthStage: 'seedling',
      notes: ''
    });
    setSelectedCrop(null);
  };

  const openDialog = (crop = null) => {
    if (crop) {
      setSelectedCrop(crop);
      setFormData({
        variety: crop.variety,
        plantingDate: crop.plantingDate?.split('T')[0] || '',
        expectedHarvestDate: crop.expectedHarvestDate?.split('T')[0] || '',
        field: crop.field?._id || '',
        growthStage: crop.growthStage || 'seedling',
        notes: crop.notes || ''
      });
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'seedling': return 'primary';
      case 'tillering': return 'info';
      case 'flowering': return 'warning';
      case 'harvested': return 'success';
      case 'maturity': return 'success';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Crop Management</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => openDialog()}
        >
          Add New Crop
        </Button>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <Agriculture color="primary" />
                <Box>
                  <Typography variant="h6">{crops.length}</Typography>
                  <Typography color="textSecondary">Total Crops</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <Schedule color="warning" />
                <Box>
                  <Typography variant="h6">
                    {crops.filter(c => ['tillering', 'stem_elongation', 'panicle_initiation'].includes(c.growthStage)).length}
                  </Typography>
                  <Typography color="textSecondary">Growing</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2}>
                <TrendingUp color="success" />
                <Box>
                  <Typography variant="h6">
                    {crops.filter(c => c.growthStage === 'harvested').length}
                  </Typography>
                  <Typography color="textSecondary">Harvested</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Crops Table */}
      <Card>
        <CardContent>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Variety</TableCell>
                  <TableCell>Field</TableCell>
                  <TableCell>Planting Date</TableCell>
                  <TableCell>Expected Harvest</TableCell>
                  <TableCell>Growth Stage</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {crops.map((crop) => (
                  <TableRow key={crop._id}>
                    <TableCell>{crop.variety}</TableCell>
                    <TableCell>{crop.field?.name || 'Unknown Field'}</TableCell>
                    <TableCell>
                      {crop.plantingDate ? new Date(crop.plantingDate).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>
                      {crop.expectedHarvestDate ? new Date(crop.expectedHarvestDate).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={crop.growthStage}
                        color={getStatusColor(crop.growthStage)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton onClick={() => openDialog(crop)} size="small">
                        <Edit />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(crop._id)} size="small">
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {crops.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No crops found. Add your first crop to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedCrop ? 'Edit Crop' : 'Add New Crop'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Variety *"
                value={formData.variety}
                onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Field *</InputLabel>
                <Select
                  value={formData.field}
                  onChange={(e) => setFormData({ ...formData, field: e.target.value })}
                  label="Field *"
                >
                  {fields.map((field) => (
                    <MenuItem key={field._id} value={field._id}>
                      {field.name} ({field.farmName})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Planting Date *"
                type="date"
                value={formData.plantingDate}
                onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Expected Harvest Date"
                type="date"
                value={formData.expectedHarvestDate}
                onChange={(e) => setFormData({ ...formData, expectedHarvestDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Growth Stage</InputLabel>
                <Select
                  value={formData.growthStage}
                  onChange={(e) => setFormData({ ...formData, growthStage: e.target.value })}
                  label="Growth Stage"
                >
                  <MenuItem value="seedling">Seedling</MenuItem>
                  <MenuItem value="tillering">Tillering</MenuItem>
                  <MenuItem value="stem_elongation">Stem Elongation</MenuItem>
                  <MenuItem value="panicle_initiation">Panicle Initiation</MenuItem>
                  <MenuItem value="heading">Heading</MenuItem>
                  <MenuItem value="flowering">Flowering</MenuItem>
                  <MenuItem value="grain_filling">Grain Filling</MenuItem>
                  <MenuItem value="maturity">Maturity</MenuItem>
                  <MenuItem value="harvested">Harvested</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {selectedCrop ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}