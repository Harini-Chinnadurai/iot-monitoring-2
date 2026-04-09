# Real-Time IoT Dashboard Monitor

An advanced, real-time IoT (Internet of Things) monitoring dashboard built with React and Vite. This application simulates live network sensors, detects anomalous thresholds, plots real-time trends, and tracks data geospatially on a map.

## 🚀 Key Features

- **Live Data Simulation**: Real-time generation of Temperature, Pressure, and Humidity across 5 major geographical regions via customized random-walk simulators.
- **Smart Anomaly Detection**:
  - 🔴 **High Temperature**: > 70°C triggers a Critical alert.
  - 🟡 **High Pressure**: > 100 kPa triggers a Warning alert.
  - 🔵 **Low Humidity**: < 50% triggers a low-level Warning alert.
- **Interactive Map Visualization**: Built with Leaflet, highlighting exact global coordinates of sensors. Location markers dynamically change color based on current anomaly severities.
- **System Trends Chart**: A live-updating Recharts graph plotting the latest 50 historical data points of average metrics.
- **Simulated SMS Alerts**: Capability to mock-send live active alerts via localized "SMS Toasts" to a configured phone number.
- **Stream Controls**: Pause, play, or manually refresh the data stream.

## 💻 Tech Stack Used

- **Frontend Framework**: [React 18](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Routing**: [React Router DOM](https://reactrouter.com/) (For decoupling Dashboard and Interactive Map views)
- **Data Visualization**: [Recharts](https://recharts.org/) (For fluid metric trend lines)
- **Geospatial Mapping**: [React-Leaflet](https://react-leaflet.js.org/) & Leaflet with CartoDB's dark tile layer
- **Icons**: [Lucide-React](https://lucide.dev/)
- **Styling**: Pure CSS / Variables (Modern UI, Glassmorphism, dynamic glowing boundaries)

## 🛠️ Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. Open `http://localhost:5173` (or the respective port provided by Vite in the terminal) in your browser.

## 📁 Directory Architecture

- `/src/components` - Reusable UI widgets (`SensorMap`, `DashboardMetrics`, `Sidebar`).
- `/src/hooks` - Contains `useIoTData.js` managing the background real-time data flow, timestamps, and SMS ping logic.
- `/src/constants.js` - Configuration file defining geographical map nodes and anomaly alert thresholds.
- `/src/index.css` - Custom baseline CSS styling utilizing standardized CSS variables for the dark aesthetic.
