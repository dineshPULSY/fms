import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
} from '@mui/material';
import {
  Agriculture,
  Analytics as AnalyticsIcon,
  Map,
  Task,
  Inventory
} from '@mui/icons-material';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Agriculture fontSize="large" color="primary" />,
      title: 'Farm Management',
      description: 'Efficiently manage your farms and fields with detailed tracking and monitoring capabilities.'
    },
    {
      icon: <Map fontSize="large" color="primary" />,
      title: 'Field Mapping',
      description: 'Interactive maps to visualize and manage your field boundaries and crop locations.'
    },
    {
      icon: <Task fontSize="large" color="primary" />,
      title: 'Task Management',
      description: 'Organize and track farming tasks, schedules, and resource allocation.'
    },
    {
      icon: <AnalyticsIcon fontSize="large" color="primary" />,
      title: 'Analytics',
      description: 'Gain insights from comprehensive analytics and reports on farm performance.'
    },
    {
      icon: <Inventory fontSize="large" color="primary" />,
      title: 'Inventory Control',
      description: 'Track and manage your farming inventory, equipment, and resources efficiently.'
    }
  ];

  return (
    <Box>
      <AppBar position="static"  elevation={0}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            PULSYpaddy
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/login')}
          >
            Sign In
          </Button>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{ py: 8, bgcolor: '#f5faff' }}
      >
        <Container maxWidth="lg">
          <Typography
            component="h2"
            variant="h3"
            align="center"
            color="text.primary"
            gutterBottom
            sx={{ fontWeight: 700, mb: 3 }}
          >
            PULSYpaddy
          </Typography>
          <Typography variant="h5" align="center" color="text.secondary" sx={{ fontWeight: 300}} paragraph>
            Harness the power of satellite imagery, weather data, and AI to optimize your
            rice field yields. Make data-driven decisions that boost productivity and
            profitability.
          </Typography>
          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/login')}
            >
              Start Analyzing
            </Button>
            
          </Box>
        </Container>
      </Box>

      {/* Why Choose Us Section */}
      <Box sx={{ py: 8, bgcolor: '#ffffff' }}>
        <Container maxWidth="lg">
          <Typography
            component="h2"
            variant="h3"
            align="center"
            color="text.primary"
            gutterBottom
            sx={{ fontWeight: 700, mb: 3 }}
          >
            Why Choose PULSYpaddy?
          </Typography>
          <Typography
            variant="h6"
            align="center"
            color="text.secondary"
            paragraph
            sx={{ fontWeight: 300,mb: 6 }}
          >
            Advanced precision agriculture technology designed specifically for rice farming optimization
          </Typography>

            <Grid container spacing={4} justifyContent="center">
            {features.map((feature, index) => (
              <Grid item key={index} xs={12} sm={6} md={4}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: '0.3s',
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: 3,
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, textAlign: 'center' }}>
                    {feature.icon}
                    <Typography gutterBottom variant="h5" component="h2" sx={{ mt: 2 }}>
                      {feature.title}
                    </Typography>
                    <Typography color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
         
        </Container>
      </Box>

      {/* How It Works Section */}
      <Box sx={{ py: 8, bgcolor: '#f5faff' }}>
        <Container maxWidth="lg">
          <Typography
            component="h2"
            variant="h3"
            align="center"
            color="text.primary"
            gutterBottom
            sx={{ fontWeight: 700, mb: 3 }}
          >
            How It Works
          </Typography>
          <Typography
            variant="h6"
            align="center"
            color="text.secondary"
            paragraph
            sx={{ fontWeight: 300,mb: 6 }}
          >
            Simple 4-step process to get actionable insights for your rice fields
          </Typography>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Box sx={{ bgcolor: 'rgba(0, 150, 136, 0.1)', borderRadius: '50%', width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', mb: 2 }}>
                  <Typography variant="h4" color="primary">01</Typography>
                </Box>
                <Typography variant="h6" gutterBottom>Select Your Field</Typography>
                <Typography variant="body1">Choose from saved field locations or select a new area on the interactive map</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Box sx={{ bgcolor: 'rgba(0, 150, 136, 0.1)', borderRadius: '50%', width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', mb: 2 }}>
                  <Typography variant="h4" color="primary">02</Typography>
                </Box>
                <Typography variant="h6" gutterBottom>Analyze Data</Typography>
                <Typography variant="body1">Our system processes satellite imagery, weather data, and soil conditions</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Box sx={{ bgcolor: 'rgba(0, 150, 136, 0.1)', borderRadius: '50%', width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', mb: 2 }}>
                  <Typography variant="h4" color="primary">03</Typography>
                </Box>
                <Typography variant="h6" gutterBottom>Get Predictions</Typography>
                <Typography variant="body1">Receive accurate yield forecasts and actionable farming insights</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Box sx={{ bgcolor: 'rgba(0, 150, 136, 0.1)', borderRadius: '50%', width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', mb: 2 }}>
                  <Typography variant="h4" color="primary">04</Typography>
                </Box>
                <Typography variant="h6" gutterBottom>Optimize Yields</Typography>
                <Typography variant="body1">Apply data-driven strategies to improve crop productivity and profitability</Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Satellite Paddy Yield Prediction Section */}
      <Box sx={{ py: 8, bgcolor: '#e3f2fd' }}>
        <Container maxWidth="lg">
          <Typography
            component="h2"
            variant="h3"
            align="center"
            color="text.primary"
            gutterBottom
            sx={{ fontWeight: 700, mb: 3 }}
          >
            Satellite Paddy Yield Prediction
          </Typography>
          <Typography
            variant="h6"
            align="center"
            color="text.secondary"
            paragraph
            sx={{ fontWeight: 300, mb: 4 }}
          >
            Unlock the future of rice farming with advanced satellite-based yield prediction. Our platform leverages real-time satellite imagery, weather data, and AI-driven analytics to provide highly accurate forecasts for your paddy fields.
          </Typography>
          <Grid container spacing={4} justifyContent="center">
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
                <AnalyticsIcon color="primary" sx={{ fontSize: 48, mb: 2 }} />
                <Typography variant="h6" gutterBottom>Satellite Imagery Analysis</Typography>
                <Typography color="text.secondary" align="center">
                  Utilizes NDVI and other vegetation indices from Sentinel and Copernicus satellites to monitor crop health and growth stages.
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
                <Agriculture color="primary" sx={{ fontSize: 48, mb: 2 }} />
                <Typography variant="h6" gutterBottom>AI-Powered Yield Forecasting</Typography>
                <Typography color="text.secondary" align="center">
                  Machine learning models process multi-source data to deliver reliable yield predictions tailored to your specific fields.
                </Typography>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
                <Map color="primary" sx={{ fontSize: 48, mb: 2 }} />
                <Typography variant="h6" gutterBottom>Actionable Insights</Typography>
                <Typography color="text.secondary" align="center">
                  Receive timely recommendations to optimize irrigation, fertilization, and harvest planning for maximum productivity.
                </Typography>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
      {/* Features Section */}
      <Box sx={{ py: 8, bgcolor: '#ffffff' }}>
        <Container maxWidth="lg">
          <Typography
            component="h2"
            variant="h3"
            align="center"
            color="text.primary"
            gutterBottom
            sx={{ fontWeight: 700, mb: 3 }}
          >
            Comprehensive Feature Set
          </Typography>
          <Typography
            variant="h5"
            align="center"
            color="text.secondary"
            paragraph
            sx={{ fontWeight:300,mb: 6 }}
          >
            Everything you need to make informed decisions about your rice fields,
            powered by cutting-edge agricultural technology.
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <AnalyticsIcon color="primary" />
                  <Typography variant="body1">NDVI satellite imagery analysis</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Map color="primary" />
                  <Typography variant="body1">Multi-field management</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Task color="primary" />
                  <Typography variant="body1">Historical data tracking</Typography>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Agriculture color="primary" />
                  <Typography variant="body1">Weather data integration</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <AnalyticsIcon color="primary" />
                  <Typography variant="body1">Yield prediction algorithms</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Task color="primary" />
                  <Typography variant="body1">Mobile-responsive design</Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
 
        
        </Container>
      </Box>

      <Box
        component="footer"
        sx={{
          py: 3,
          px: 2,
          mt: 'auto',
          bgcolor: 'background.paper'
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="body1" color="text.secondary" align="center">
            © {new Date().getFullYear()} – All rights reserved. • PULSY Technology
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default Landing;