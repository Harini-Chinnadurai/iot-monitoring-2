import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useTheme } from '../context/ThemeContext';

function createCustomIcon(status) {
  let color = '#10b981'; // Green
  if (status === 'Critical') color = '#ef4444'; // Red (Temp)
  else if (status === 'Warning_Pressure') color = '#eab308'; // Yellow
  else if (status === 'Warning_Humidity') color = '#3b82f6'; // Blue

  return L.divIcon({
    className: 'custom-map-marker-container',
    html: `<div class="custom-map-marker" style="background-color: ${color}; box-shadow: 0 0 10px ${color}"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });
}

function MapUpdater({ activeLocation }) {
  const map = useMap();
  useEffect(() => {
    if (activeLocation) {
      map.flyTo([activeLocation.lat, activeLocation.lng], 5, { duration: 1.5 });
    } else {
      map.flyTo([20, 0], 2, { duration: 2 });
    }
  }, [activeLocation, map]);
  return null;
}

export default function SensorMap({ locations, activeLocationId, onMarkerClick }) {
  const activeLoc = locations.find(l => l.id === activeLocationId);
  const { isDark } = useTheme();

  return (
    <div className="panel-card" style={{ height: '100%', flex: 1 }}>
      <div className="panel-header">
        <MapIcon /> Geospatial Overview
      </div>
      <div className="panel-body" style={{ padding: 0 }}>
        <div className="map-container">
          <MapContainer 
            center={[20, 0]} 
            zoom={2} 
            maxZoom={10} 
            minZoom={2} 
            style={{ height: '100%', width: '100%', background: 'var(--bg-color)' }}
            zoomControl={false}
          >
            <TileLayer
              url={isDark 
                  ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              }
              attribution='&copy; CARTO'
            />
            {locations.map(loc => (
              <Marker 
                key={loc.id} 
                position={[loc.lat, loc.lng]} 
                icon={createCustomIcon(loc.status)}
                eventHandlers={{ click: () => onMarkerClick && onMarkerClick(loc.id) }}
              >
                <Popup>
                  <div className="popup-content">
                    <h3>{loc.name}</h3>
                    <div className="popup-row">
                      <span className="label">Status:</span>
                      <strong>{loc.status.replace('_', ' ')}</strong>
                    </div>
                    <div className="popup-row">
                      <span className="label">Temperature:</span>
                      <strong>{loc.temp.toFixed(1)} °C</strong>
                    </div>
                    <div className="popup-row">
                      <span className="label">Pressure:</span>
                      <strong>{loc.press.toFixed(1)} kPa</strong>
                    </div>
                    <div className="popup-row">
                      <span className="label">Humidity:</span>
                      <strong>{loc.hum.toFixed(1)} %</strong>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
            <MapUpdater activeLocation={activeLoc} />
          </MapContainer>
        </div>
      </div>
    </div>
  );
}

function MapIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line></svg>;
}
