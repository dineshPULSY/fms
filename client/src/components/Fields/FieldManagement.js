import React, { useState, useEffect, useRef } from 'react';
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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  IconButton,
  Menu,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tab,
  Tabs,
  Alert
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  MoreVert,
  Landscape,
  Agriculture,
  WaterDrop,
  Thermostat,
  Grass,
  Map as MapIcon,
  Info,
  Search
} from '@mui/icons-material';
import { MapContainer, TileLayer, Polygon, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import 'leaflet-draw';
import axios from 'axios';
import { useNotification } from '../../contexts/NotificationContext';

// Fix for default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Map Drawing Component
function MapDrawing({ boundaries, setBoundaries, farmCoordinates }) {
  const mapRef = useRef();
  const drawnItemsRef = useRef(new L.FeatureGroup());
  
  const MapController = () => {
    const map = useMap();
    mapRef.current = map;
    
    useEffect(() => {
      if (!map) return;

      const drawnItems = drawnItemsRef.current;
      map.addLayer(drawnItems);

      // Initialize the draw control
      const drawControl = new L.Control.Draw({
        edit: {
          featureGroup: drawnItems,
          remove: true
        },
        draw: {
          polygon: {
            allowIntersection: false,
            drawError: {
              color: '#e1e100',
              message: '<strong>Error:</strong> Shape edges cannot cross!'
            },
            shapeOptions: {
              color: '#2196f3',
              fillColor: '#2196f3',
              fillOpacity: 0.3
            }
          },
          rectangle: {
            shapeOptions: {
              color: '#2196f3',
              fillColor: '#2196f3',
              fillOpacity: 0.3
            }
          },
          circle: false,
          circlemarker: false,
          marker: false,
          polyline: false
        }
      });

      map.addControl(drawControl);

      // Handle drawing events
      const onCreated = (event) => {
        const layer = event.layer;
        drawnItems.addLayer(layer);
        
        // Extract coordinates
        const coordinates = layer.getLatLngs()[0].map(latlng => ({
          latitude: latlng.lat,
          longitude: latlng.lng
        }));
        
        setBoundaries(coordinates);
      };

      const onEdited = (event) => {
        const layers = event.layers;
        layers.eachLayer((layer) => {
          const coordinates = layer.getLatLngs()[0].map(latlng => ({
            latitude: latlng.lat,
            longitude: latlng.lng
          }));
          setBoundaries(coordinates);
        });
      };

      const onDeleted = () => {
        setBoundaries([]);
      };

      map.on(L.Draw.Event.CREATED, onCreated);
      map.on(L.Draw.Event.EDITED, onEdited);
      map.on(L.Draw.Event.DELETED, onDeleted);

      // Load existing boundaries if any
      if (boundaries && boundaries.length > 0) {
        const polygon = L.polygon(boundaries.map(coord => [coord.latitude, coord.longitude]), {
          color: '#2196f3',
          fillColor: '#2196f3',
          fillOpacity: 0.3
        });
        drawnItems.addLayer(polygon);
      }

      // Set map center to farm coordinates if available
      if (farmCoordinates && farmCoordinates.latitude && farmCoordinates.longitude) {
        map.setView([farmCoordinates.latitude, farmCoordinates.longitude], 16);
      }

      return () => {
        map.off(L.Draw.Event.CREATED, onCreated);
        map.off(L.Draw.Event.EDITED, onEdited);
        map.off(L.Draw.Event.DELETED, onDeleted);
        map.removeControl(drawControl);
        map.removeLayer(drawnItems);
      };
    }, [map, boundaries, setBoundaries, farmCoordinates]);

    return null;
  };

  return <MapController />;
}

export default function FieldManagement() {
  const [fields, setFields] = useState([]);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedField, setSelectedField] = useState(null);
  const [viewMode, setViewMode] = useState('cards');
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredFields = fields.filter(field => {
    const searchLower = searchQuery.toLowerCase();
    return (
      field.name.toLowerCase().includes(searchLower) ||
      (field.soilType && field.soilType.toLowerCase().includes(searchLower)) ||
      (field.currentCrop && field.currentCrop.toLowerCase().includes(searchLower)) ||
      String(field.area).includes(searchLower)
    );
  });
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    name: '',
    farmId: '',
    area: '',
    soilType: '',
    irrigationType: '',
    currentCrop: '',
    plantingDate: '',
    expectedHarvestDate: '',
    notes: '',
    boundaries: []
  });

  const soilTypes = [
    'Clay',
    'Sandy',
    'Loamy',
    'Silty',
    'Peaty',
    'Chalky'
  ];

  const irrigationTypes = [
    'Flood Irrigation',
    'Drip Irrigation',
    'Sprinkler',
    'Furrow',
    'Manual Watering'
  ];

  useEffect(() => {
    fetchFields();
    fetchFarms();
  }, []);

  const fetchFields = async () => {
    try {
      const response = await axios.get('/api/fields');
      setFields(response.data);
    } catch (error) {
      showNotification('Failed to load fields', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchFarms = async () => {
    try {
      const response = await axios.get('/api/farms');
      setFarms(response.data);
    } catch (error) {
      console.error('Failed to load farms');
    }
  };

  const calculateAreaFromBoundaries = (boundaries) => {
    if (!boundaries || boundaries.length < 3) return 0;
    
    // Simple polygon area calculation using shoelace formula
    let area = 0;
    const n = boundaries.length;
    
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      area += boundaries[i].latitude * boundaries[j].longitude;
      area -= boundaries[j].latitude * boundaries[i].longitude;
    }
    
    area = Math.abs(area) / 2;
    
    // Convert to approximate hectares (very rough approximation)
    // This is a simplified calculation - for production use a proper geodesic calculation
    return area * 111000 * 111000 / 10000; // Convert to hectares
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Calculate area from boundaries if available
      let calculatedArea = formData.area;
      if (formData.boundaries && formData.boundaries.length > 0) {
        calculatedArea = calculateAreaFromBoundaries(formData.boundaries);
      }

      const fieldData = {
        name: formData.name,
        farm: formData.farmId,
        area: parseFloat(calculatedArea),
        soilType: formData.soilType,
        irrigationType: formData.irrigationType,
        currentCrop: formData.currentCrop,
        plantingDate: formData.plantingDate || undefined,
        expectedHarvestDate: formData.expectedHarvestDate || undefined,
        notes: formData.notes,
        boundaries: formData.boundaries
      };

      if (editingField) {
        await axios.put(`/api/fields/${editingField._id}`, fieldData);
        showNotification('Field updated successfully', 'success');
      } else {
        await axios.post('/api/fields', fieldData);
        showNotification('Field created successfully', 'success');
      }
      
      fetchFields();
      fetchFarms();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving field:', error.response?.data || error.message);
      showNotification(`Failed to save field: ${error.response?.data?.message || error.message}`, 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/fields/${selectedField._id}`);
      showNotification('Field deleted successfully', 'success');
      fetchFields();
      fetchFarms();
      handleMenuClose();
    } catch (error) {
      showNotification('Failed to delete field', 'error');
    }
  };

  const handleOpenDialog = (field = null) => {
    if (field) {
      setEditingField(field);
      setFormData({
        name: field.name,
        farmId: field.farm?._id || field.farm,
        area: field.area,
        soilType: field.soilType || '',
        irrigationType: field.irrigationType || '',
        currentCrop: field.currentCrop || '',
        plantingDate: field.plantingDate ? field.plantingDate.split('T')[0] : '',
        expectedHarvestDate: field.expectedHarvestDate ? field.expectedHarvestDate.split('T')[0] : '',
        notes: field.notes || '',
        boundaries: field.boundaries || []
      });
    } else {
      setEditingField(null);
      setFormData({
        name: '',
        farmId: '',
        area: '',
        soilType: '',
        irrigationType: '',
        currentCrop: '',
        plantingDate: '',
        expectedHarvestDate: '',
        notes: '',
        boundaries: []
      });
    }
    setTabValue(0);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingField(null);
    setTabValue(0);
  };

  const handleMenuClick = (event, field) => {
    setAnchorEl(event.currentTarget);
    setSelectedField(field);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedField(null);
  };

  const getSelectedFarm = () => {
    return farms.find(farm => farm._id === formData.farmId);
  };

  const getFarmCoordinates = () => {
    const selectedFarm = getSelectedFarm();
    return selectedFarm?.location?.coordinates ? {
      latitude: selectedFarm.location.coordinates.latitude,
      longitude: selectedFarm.location.coordinates.longitude
    } : null;
  };

  const renderCardView = () => (
    <Box>
      <Box mb={2}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search fields by name, soil type, crop, or area..."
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
        {filteredFields.map((field) => (
        <Grid item xs={12} md={6} lg={4} key={field._id}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="h6" gutterBottom>
                    {field.name}
                  </Typography>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Landscape fontSize="small" color="action" />
                    <Typography variant="body2" color="textSecondary" ml={0.5}>
                      {field.farmName}
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Agriculture fontSize="small" color="action" />
                    <Typography variant="body2" color="textSecondary" ml={0.5}>
                      {field.area} hectares
                    </Typography>
                  </Box>
                  {field.boundaries && field.boundaries.length > 0 && (
                    <Box display="flex" alignItems="center" mb={1}>
                      <MapIcon fontSize="small" color="primary" />
                      <Typography variant="body2" color="primary" ml={0.5}>
                        Mapped boundaries ({field.boundaries.length} points)
                      </Typography>
                    </Box>
                  )}
                  {field.soilType && (
                    <Box display="flex" alignItems="center" mb={1}>
                      <Thermostat fontSize="small" color="action" />
                      <Typography variant="body2" color="textSecondary" ml={0.5}>
                        {field.soilType}
                      </Typography>
                    </Box>
                  )}
                  {field.irrigationType && (
                    <Box display="flex" alignItems="center" mb={1}>
                      <WaterDrop fontSize="small" color="action" />
                      <Typography variant="body2" color="textSecondary" ml={0.5}>
                        {field.irrigationType}
                      </Typography>
                    </Box>
                  )}
                </Box>
                <IconButton
                  onClick={(e) => handleMenuClick(e, field)}
                  size="small"
                >
                  <MoreVert />
                </IconButton>
              </Box>

              <Box mt={2}>
                <Chip
                  icon={<Grass fontSize="small" color="primary" />}
                  label={field.currentCrop ? `Current: ${field.currentCrop}` : 'No crop planted'}
                  size="small"
                  color={field.currentCrop ? 'success' : 'default'}
                  variant="outlined"
                />
              </Box>
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => handleOpenDialog(field)}>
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
  );

  const renderTableView = () => (
    <Box>
      <Box mb={2}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search fields by name, soil type, crop, or area..."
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
              <TableCell>Field Name</TableCell>
              <TableCell>Farm</TableCell>
              <TableCell>Area (ha)</TableCell>
              <TableCell>Soil Type</TableCell>
              <TableCell>Current Crop</TableCell>
              <TableCell>Boundaries</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredFields.map((field) => (
            <TableRow key={field._id}>
              <TableCell>{field.name}</TableCell>
              <TableCell>{field.farmName}</TableCell>
              <TableCell>{field.area}</TableCell>
              <TableCell>{field.soilType || '-'}</TableCell>
              <TableCell>{field.currentCrop || '-'}</TableCell>
              <TableCell>
                {field.boundaries && field.boundaries.length > 0 ? (
                  <Chip
                    icon={<MapIcon />}
                    label={`${field.boundaries.length} points`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                ) : (
                  <Chip
                    label="Not mapped"
                    size="small"
                    color="default"
                    variant="outlined"
                  />
                )}
              </TableCell>
              <TableCell>
                <IconButton
                  onClick={(e) => handleMenuClick(e, field)}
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
        <Typography variant="h4">Field Management</Typography>
        <Box>
          <Button
            variant="outlined"
            onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
            sx={{ mr: 2 }}
          >
            {viewMode === 'cards' ? 'Table View' : 'Card View'}
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
          >
            Add Field
          </Button>
        </Box>
      </Box>

      {viewMode === 'cards' ? renderCardView() : renderTableView()}

      {/* Add/Edit Field Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="lg" fullWidth>
        <DialogTitle>
          {editingField ? 'Edit Field' : 'Add New Field'}
        </DialogTitle>
        <DialogContent>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 2 }}>
            <Tab label="Basic Information" />
            <Tab label="Map Boundaries" />
          </Tabs>

          {tabValue === 0 && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Field Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Farm</InputLabel>
                  <Select
                    value={formData.farmId}
                    onChange={(e) => setFormData({ ...formData, farmId: e.target.value })}
                    label="Farm"
                  >
                    {farms.map((farm) => (
                      <MenuItem key={farm._id} value={farm._id}>
                        {farm.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Area (hectares)"
                  type="number"
                  value={formData.boundaries.length > 0 ? calculateAreaFromBoundaries(formData.boundaries).toFixed(2) : formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  disabled={formData.boundaries.length > 0}
                  helperText={formData.boundaries.length > 0 ? "Area calculated from map boundaries" : "Enter manually or draw on map"}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Soil Type</InputLabel>
                  <Select
                    value={formData.soilType}
                    onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
                    label="Soil Type"
                  >
                    {soilTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Irrigation Type</InputLabel>
                  <Select
                    value={formData.irrigationType}
                    onChange={(e) => setFormData({ ...formData, irrigationType: e.target.value })}
                    label="Irrigation Type"
                  >
                    {irrigationTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Current Crop"
                  value={formData.currentCrop}
                  onChange={(e) => setFormData({ ...formData, currentCrop: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Planting Date"
                  type="date"
                  value={formData.plantingDate}
                  onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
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
          )}

          {tabValue === 1 && (
            <Box>
              {formData.boundaries.length === 0 && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  <Typography variant="body2">
                    <Info fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Use the drawing tools to mark your field boundaries. You can draw polygons or rectangles. 
                    The area will be automatically calculated from your drawing.
                  </Typography>
                </Alert>
              )}
              
              {!formData.farmId && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Please select a farm first to center the map on the farm location.
                </Alert>
              )}

              <Box sx={{ height: 500, border: '1px solid #ddd', borderRadius: 1 }}>
                <MapContainer
                  center={getFarmCoordinates() ? [getFarmCoordinates().latitude, getFarmCoordinates().longitude] : [14.5995, 120.9842]}
                  zoom={16}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  
                  <MapDrawing 
                    boundaries={formData.boundaries}
                    setBoundaries={(boundaries) => setFormData({ ...formData, boundaries })}
                    farmCoordinates={getFarmCoordinates()}
                  />
                  
                  {/* Show existing boundaries */}
                  {formData.boundaries && formData.boundaries.length > 0 && (
                    <Polygon
                      positions={formData.boundaries.map(coord => [coord.latitude, coord.longitude])}
                      pathOptions={{
                        color: '#2196f3',
                        fillColor: '#2196f3',
                        fillOpacity: 0.3
                      }}
                    />
                  )}
                </MapContainer>
              </Box>

              {formData.boundaries.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Boundary points: {formData.boundaries.length} | 
                    Calculated area: {calculateAreaFromBoundaries(formData.boundaries).toFixed(2)} hectares
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingField ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => { handleOpenDialog(selectedField); handleMenuClose(); }}>
          <Edit fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <Delete fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
}