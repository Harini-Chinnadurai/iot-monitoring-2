import { useState, useEffect, useCallback } from 'react';
import { LOCATIONS, THRESHOLDS } from '../constants';

const HISTORY_LENGTH = 50;

function generateRandomWalk(current, min, max, maxChange) {
    let change = (Math.random() - 0.5) * maxChange;
    let next = current + change;
    if (next > max) next = max - Math.random() * maxChange;
    if (next < min) next = min + Math.random() * maxChange;
    return Number(next.toFixed(1));
}

export function useIoTData() {
    const [locations, setLocations] = useState(() => 
        LOCATIONS.map(loc => ({
            ...loc,
            temp: 45 + Math.random() * 20,
            press: 70 + Math.random() * 20,
            hum: 65 + Math.random() * 10,
            status: 'Normal',
            alerts: []
        }))
    );

    const [history, setHistory] = useState([]);
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [isAutoUpdating, setIsAutoUpdating] = useState(true);

    const performUpdate = useCallback(() => {
        const now = new Date();
        setLastUpdated(now);
        
        setLocations(prevLocations => {
            const updatedLocations = prevLocations.map(loc => {
                const temp = generateRandomWalk(loc.temp, 20, 100, 5);
                const press = generateRandomWalk(loc.press, 30, 120, 5);
                const hum = generateRandomWalk(loc.hum, 40, 90, 5);
                
                const alerts = [];
                let status = 'Normal';

                if (temp > THRESHOLDS.temp.high) {
                    alerts.push({ msg: 'High Temperature', color: 'var(--accent-red)' });
                    status = 'Critical';
                }
                if (press > THRESHOLDS.press.high) {
                    alerts.push({ msg: 'High Pressure', color: 'var(--accent-yellow)' });
                    if (status !== 'Critical') status = 'Warning_Pressure';
                }
                if (hum < THRESHOLDS.hum.low) {
                    alerts.push({ msg: 'Low Humidity', color: 'var(--accent-blue)' });
                    if (status !== 'Critical' && status !== 'Warning_Pressure') status = 'Warning_Humidity';
                }
                
                return { ...loc, temp, press, hum, status, alerts };
            });
            
            const avgTemp = Number((updatedLocations.reduce((s, l) => s + l.temp, 0) / updatedLocations.length).toFixed(1));
            const avgPress = Number((updatedLocations.reduce((s, l) => s + l.press, 0) / updatedLocations.length).toFixed(1));
            const avgHum = Number((updatedLocations.reduce((s, l) => s + l.hum, 0) / updatedLocations.length).toFixed(1));
            
            const timeLabel = now.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' });

            setHistory(prev => {
                const newEntry = { time: timeLabel, avgTemp, avgPress, avgHum };
                const newHistory = [...prev, newEntry];
                if (newHistory.length > HISTORY_LENGTH) newHistory.shift();
                return newHistory;
            });
            
            return updatedLocations;
        });
    }, []);

    useEffect(() => {
        if (!isAutoUpdating) return;
        const interval = setInterval(performUpdate, 1000);
        return () => clearInterval(interval);
    }, [isAutoUpdating, performUpdate]);

    const totalAnomalies = locations.reduce((sum, loc) => sum + loc.alerts.length, 0);
    
    let systemStatus = 'Normal';
    if (locations.some(l => l.status === 'Critical')) systemStatus = 'Critical';
    else if (locations.some(l => l.status.startsWith('Warning'))) systemStatus = 'Warning';

    return { 
        locations, history, totalAnomalies, systemStatus, lastUpdated, 
        isAutoUpdating, setIsAutoUpdating, performUpdate 
    };
}
