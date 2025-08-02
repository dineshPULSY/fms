# PULSYPaddy - Farm Management System

![PULSYPaddy Logo](./client/public/pulsy-logo.png)

PULSYPaddy is a comprehensive farm management system specifically designed for rice paddy operations. It provides farmers with tools to manage farms, fields, crops, tasks, inventory, and analytics to optimize their agricultural operations.

## 🌾 Features

- **Farm Management**: Create and manage multiple farms with detailed information
- **Field Management**: Track field locations, sizes, and crop rotations
- **Crop Management**: Monitor crop varieties, planting schedules, and growth stages
- **Task Management**: Schedule and track farming activities and operations
- **Inventory Management**: Keep track of seeds, fertilizers, pesticides, and equipment
- **Analytics Dashboard**: View comprehensive analytics and insights
- **Weather Integration**: Real-time weather data and forecasts
- **Satellite Imagery**: Integration with Sentinel Hub for field monitoring
- **Yield Prediction**: AI-powered yield forecasting
- **Interactive Maps**: Visualize farms and fields on interactive maps

## 🚀 Quick Start

### Prerequisites

Before running PULSYPaddy, make sure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MongoDB Atlas Account** - [Sign up here](https://www.mongodb.com/atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd fms
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

### Configuration

1. **Create environment file**
   
   Create a `.env` file in the root directory with the following variables:
   ```env
   NODE_ENV=development
   PORT=5001
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/rice_paddy_management?retryWrites=true&w=majority
   JWT_SECRET=your_jwt_secret_here
   WEATHER_API_KEY=your_openweather_api_key
   GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   
   # Sentinel Hub OAuth2 Credentials
   SENTINEL_CLIENT_ID=your_sentinel_client_id
   SENTINEL_CLIENT_SECRET=your_sentinel_client_secret
   OPENWEATHER_API_KEY=your_openweather_api_key
   
   # React App Environment Variables
   REACT_APP_SENTINEL_CLIENT_ID=your_sentinel_client_id
   REACT_APP_SENTINEL_CLIENT_SECRET=your_sentinel_client_secret
   REACT_APP_OPENWEATHER_API_KEY=your_openweather_api_key
   ```

2. **Set up MongoDB Atlas**
   - Create a MongoDB Atlas account
   - Create a new cluster
   - Create a database user
   - Get your connection string
   - Replace the `MONGODB_URI` in your `.env` file

3. **Get API Keys**
   - **OpenWeather API**: Sign up at [OpenWeatherMap](https://openweathermap.org/api)
   - **Google Maps API**: Get key from [Google Cloud Console](https://console.cloud.google.com/)
   - **Sentinel Hub**: Register at [Sentinel Hub](https://www.sentinel-hub.com/)

### Running the Application

#### Development Mode

1. **Start the backend server**
   ```bash
   npm run dev
   ```
   The backend will run on `http://localhost:5001`

2. **Start the frontend (in a new terminal)**
   ```bash
   cd client
   npm start
   ```
   The frontend will run on `http://localhost:3000`

#### Production Mode

1. **Build the frontend**
   ```bash
   cd client
   npm run build
   cd ..
   ```

2. **Start the production server**
   ```bash
   npm start
   ```
   The application will be available on `http://localhost:5001`

### Seeding Demo Data (Optional)

To populate your database with sample data for testing:

```bash
node seedDemo.js
```

This will create sample farms, fields, crops, tasks, and inventory items.

## 📱 Usage

### First Time Setup

1. **Register an Account**
   - Navigate to `http://localhost:3000`
   - Click "Sign Up" to create a new account
   - Fill in your details and register

2. **Login**
   - Use your credentials to log into the system
   - You'll be redirected to the dashboard

3. **Set Up Your Farm**
   - Go to "Farms" section
   - Create your first farm with location and details
   - Add fields to your farm
   - Start managing your crops and tasks

### Key Workflows

#### Managing Farms and Fields
1. Navigate to **Farms** → Create new farm
2. Add **Fields** to your farm with GPS coordinates
3. Set field properties (size, soil type, etc.)

#### Crop Management
1. Go to **Crops** → Add new crop variety
2. Plant crops in specific fields
3. Track growth stages and health

#### Task Scheduling
1. Navigate to **Tasks** → Create new task
2. Assign tasks to specific fields or crops
3. Set due dates and priorities
4. Mark tasks as complete when done

#### Inventory Tracking
1. Go to **Inventory** → Add inventory items
2. Track seeds, fertilizers, pesticides, equipment
3. Monitor stock levels and usage

#### Analytics and Insights
1. Visit **Dashboard** for overview
2. Check **Analytics** for detailed reports
3. View yield predictions and trends

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Axios** - HTTP client

### Frontend
- **React** - UI framework
- **Material-UI** - Component library
- **React Router** - Navigation
- **Axios** - API communication
- **Recharts** - Data visualization
- **Leaflet** - Interactive maps

### External APIs
- **OpenWeather API** - Weather data
- **Google Maps API** - Mapping services
- **Sentinel Hub** - Satellite imagery

## 📁 Project Structure