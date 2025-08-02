import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';

// Components
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Landing from './components/Landing/Landing';
import Dashboard from './components/Dashboard/Dashboard';
import Layout from './components/Layout/Layout';
import FarmManagement from './components/Farms/FarmManagement';
import FieldManagement from './components/Fields/FieldManagement';
import CropManagement from './components/Crops/CropManagement';
import TaskManagement from './components/Tasks/TaskManagement';
import InventoryManagement from './components/Inventory/InventoryManagement';
import Analytics from './components/Analytics/Analytics';
import Settings from './components/Settings/Settings';
import Maps from './components/Maps/Maps';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1e3a8a', // PULSY blue
      light: '#3b82f6',
      dark: '#1e40af',
    },
    secondary: {
      main: '#f97316', // PULSY orange
      light: '#fb923c',
      dark: '#ea580c',
    },
    background: {
      default: '#f8fafc',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          borderRadius: 12,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
  },
});

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return user ? children : <Navigate to="/main" />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return user ? <Navigate to="/dashboard" /> : children;
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <NotificationProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Landing />} />

              <Route path="/main" element={
                <PublicRoute>
                  <Landing />
                </PublicRoute>
              } />
           
              <Route path="/login" element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } />
              <Route path="/register" element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              } />
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/dashboard" />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="farms" element={<FarmManagement />} />
                <Route path="fields" element={<FieldManagement />} />
                <Route path="crops" element={<CropManagement />} />
                <Route path="tasks" element={<TaskManagement />} />
                <Route path="inventory" element={<InventoryManagement />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="maps" element={<Maps />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Routes>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
