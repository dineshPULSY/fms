# PULSYPaddy Frontend

This is the React frontend for PULSYPaddy Farm Management System.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Backend server running on port 5001

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   
   Create a `.env` file in the client directory:
   ```env
   REACT_APP_SENTINEL_CLIENT_ID=your_sentinel_client_id
   REACT_APP_SENTINEL_CLIENT_SECRET=your_sentinel_client_secret
   REACT_APP_OPENWEATHER_API_KEY=your_openweather_api_key
   ```

### Development

```bash
npm start
```

Runs the app in development mode at [http://localhost:3000](http://localhost:3000).

The page will reload when you make changes and you may see lint errors in the console.

### Building for Production

```bash
npm run build
```

Builds the app for production to the `build` folder. The build is minified and optimized for best performance.

### Testing

```bash
npm test
```

Launches the test runner in interactive watch mode.

## 📱 Features

### Dashboard
- Overview of farm operations
- Weather widget with current conditions
- Recent tasks and activities
- Quick stats and alerts
- Crop distribution charts
- Yield trend analysis

### Farm Management
- Create and edit farms
- View farm locations on maps
- Manage farm details and settings

### Field Management
- Add fields to farms
- Interactive field mapping
- Field-specific crop tracking
- Soil and irrigation management

### Crop Management
- Crop variety management
- Planting and harvest scheduling
- Growth stage tracking
- Crop health monitoring

### Task Management
- Create and assign tasks
- Task scheduling and reminders
- Progress tracking
- Task categorization

### Inventory Management
- Stock level monitoring
- Usage tracking
- Reorder alerts
- Supplier management

### Analytics
- Comprehensive reporting
- Yield predictions
- Performance metrics
- Data visualization

### Maps Integration
- Interactive farm and field maps
- Satellite imagery overlay
- GPS coordinate management
- Field boundary drawing

## 🛠️ Technology Stack

- **React 18** - UI framework
- **Material-UI v5** - Component library
- **React Router v6** - Navigation
- **Axios** - API communication
- **Recharts** - Charts and data visualization
- **React Leaflet** - Interactive maps
- **Date-fns** - Date manipulation

## 📁 Component Structure
