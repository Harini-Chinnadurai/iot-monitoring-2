import React from 'react';
import { Thermometer, Gauge, Droplets, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { THRESHOLDS } from '../constants';

function MetricCard({ title, value, unit, icon: Icon, isHigh, isLow, type }) {
  let indicatorClass = '';
  if (type === 'temp' && isHigh) indicatorClass = 'temp-high';
  if (type === 'pres' && isHigh) indicatorClass = 'pres-high';
  if (type === 'hum' && isLow) indicatorClass = 'hum-low';

  return (
    <div className={`metric-card ${indicatorClass}`}>
      <div className="metric-title">
        {title}
        <Icon size={18} />
      </div>
      <div className="metric-value">
        {value} <span className="metric-unit">{unit}</span>
      </div>
      <div className="metric-status-line"></div>
    </div>
  );
}

export default function DashboardMetrics({ data, history, totalAnomalies }) {
  const isAvg = Array.isArray(data);
  
  // Calculate display values
  const avgTemp = isAvg 
    ? (data.reduce((s, l) => s + l.temp, 0) / data.length).toFixed(1)
    : data.temp.toFixed(1);
    
  const avgPress = isAvg 
    ? (data.reduce((s, l) => s + l.press, 0) / data.length).toFixed(1)
    : data.press.toFixed(1);
    
  const avgHum = isAvg 
    ? (data.reduce((s, l) => s + l.hum, 0) / data.length).toFixed(1)
    : data.hum.toFixed(1);

  // Determine alert states
  const tHigh = Number(avgTemp) > THRESHOLDS.temp.high;
  const pHigh = Number(avgPress) > THRESHOLDS.press.high;
  const hLow = Number(avgHum) < THRESHOLDS.hum.low;

  return (
    <div>
      <div className="metrics-grid">
        <MetricCard 
          title="Temperature" 
          value={avgTemp} 
          unit="°C" 
          icon={Thermometer} 
          isHigh={tHigh} 
          type="temp" 
        />
        <MetricCard 
          title="Pressure" 
          value={avgPress} 
          unit="kPa" 
          icon={Gauge} 
          isHigh={pHigh} 
          type="pres" 
        />
        <MetricCard 
          title="Humidity" 
          value={avgHum} 
          unit="%" 
          icon={Droplets} 
          isLow={hLow} 
          type="hum" 
        />
        <div className="metric-card" style={{ borderColor: totalAnomalies > 0 ? 'rgba(239, 68, 68, 0.3)' : 'var(--panel-border)' }}>
          <div className="metric-title">
            Active Anomalies
            <AlertTriangle size={18} color={totalAnomalies > 0 ? 'var(--accent-red)' : 'var(--text-secondary)'} />
          </div>
          <div className="metric-value" style={{ color: totalAnomalies > 0 ? 'var(--accent-red)' : 'var(--text-primary)' }}>
            {totalAnomalies}
          </div>
          <div className="metric-status-line" style={{ backgroundColor: totalAnomalies > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}></div>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-header">
          <ActivityChartIcon /> System Trends (Real-time averages)
        </div>
        <div className="panel-body">
          <div style={{ width: '100%', height: 350 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--panel-border)" vertical={false} />
              <XAxis dataKey="time" stroke="var(--text-secondary)" tick={{fontSize: 12}} tickMargin={10} minTickGap={30} />
              <YAxis yAxisId="left" stroke="var(--text-secondary)" tick={{fontSize: 12}} />
              <YAxis yAxisId="right" orientation="right" stroke="var(--text-secondary)" tick={{fontSize: 12}} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--panel-bg)', borderColor: 'var(--panel-border)', borderRadius: '8px' }}
                itemStyle={{ color: 'var(--text-primary)' }}
              />
              <Legend verticalAlign="top" height={36} />
              
              <Line yAxisId="left" type="monotone" dataKey="avgTemp" name="Temp (°C)" stroke="var(--accent-red)" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line yAxisId="left" type="monotone" dataKey="avgPress" name="Pressure (kPa)" stroke="var(--accent-yellow)" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line yAxisId="right" type="monotone" dataKey="avgHum" name="Humidity (%)" stroke="var(--accent-blue)" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActivityChartIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>;
}
