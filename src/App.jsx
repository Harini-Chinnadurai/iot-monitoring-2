import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useIoTData } from './hooks/useIoTData';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';
import Sidebar from './components/Sidebar';
import DashboardMetrics from './components/DashboardMetrics';
import SensorMap from './components/SensorMap';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { Server, Clock, Pause, Play, RefreshCw, Bell, Smartphone, Mail, Moon, Sun, Users, Trash2 } from 'lucide-react';

function DashboardLayout() {
  const { locations, history, totalAnomalies, systemStatus, lastUpdated, isAutoUpdating, setIsAutoUpdating, performUpdate } = useIoTData();
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const isAdmin = user?.role === 'admin';

  const [activeLocationId, setActiveLocationId] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [isAlertSetupOpen, setIsAlertSetupOpen] = useState(false);
  const [isManageUsersOpen, setIsManageUsersOpen] = useState(false);
  const [userDB, setUserDB] = useState([]);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [toasts, setToasts] = useState([]);
  
  // To keep track of historical alerts in an explicit log array (Last 10 alerts mapping)
  const [alertHistory, setAlertHistory] = useState([]);
  const [knownAlerts, setKnownAlerts] = useState(new Set());

  useEffect(() => {
    const handleOpenManageUsers = () => {
        setUserDB(JSON.parse(localStorage.getItem('iot_users_db') || '[]'));
        setIsManageUsersOpen(true);
    };
    window.addEventListener('open-manage-users', handleOpenManageUsers);
    
    locations.forEach(loc => {
      loc.alerts.forEach(alert => {
        const alertId = `${loc.id}-${alert.msg}-${lastUpdated.getTime()}`; // unique by time
        const dedupeId = `${loc.id}-${alert.msg}`;
        
        if (!knownAlerts.has(dedupeId)) {
          setKnownAlerts(prev => new Set(prev).add(dedupeId));
          
          // Append to historical audit log (Keep max 10)
          const newAlertLogEntry = {
              id: alertId,
              time: lastUpdated.toLocaleTimeString(),
              location: loc.name,
              message: alert.msg,
              color: alert.color
          };
          setAlertHistory(prev => [newAlertLogEntry, ...prev].slice(0, 10));
          
          // Dispatch simulated Alerts (Admins Only)
          if (isAdmin && alertsEnabled) {
              const newToastId = Date.now() + Math.random();
              
              if (phoneNumber) {
                  setToasts(prev => [...prev, {
                    id: newToastId,
                    type: 'sms',
                    message: `SMS Sent to ${phoneNumber}: ${alert.msg}`,
                    color: alert.color
                  }]);
              }
              if (emailAddress) {
                  setToasts(prev => [...prev, {
                    id: newToastId + 1,
                    type: 'email',
                    message: `Email Sent to ${emailAddress}: [PRIORITY] ${alert.msg}`,
                    color: alert.color
                  }]);
              }
              
              setTimeout(() => setToasts(prev => prev.filter(t => t.id !== newToastId && t.id !== (newToastId + 1))), 5000);
          }
        }
      });
    });

    setKnownAlerts(prev => {
      const copy = new Set(prev);
      copy.forEach(dedupeId => {
        const [locId, msg] = dedupeId.split('-');
        const stillActive = locations.find(l => l.id === locId)?.alerts.some(a => a.msg === msg);
        if (!stillActive) copy.delete(dedupeId);
      });
      return copy;
    });

    return () => {
        window.removeEventListener('open-manage-users', handleOpenManageUsers);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locations, alertsEnabled]);

  const activeLocData = activeLocationId 
    ? locations.find(l => l.id === activeLocationId) 
    : locations;

  return (
    <div className="app-container">
      <Sidebar 
        locations={locations} 
        activeLocationId={activeLocationId} 
        onSelectLocation={(id) => setActiveLocationId(activeLocationId === id ? null : id)} 
        alertsEnabled={alertsEnabled}
        setAlertsEnabled={setAlertsEnabled}
      />
      
      <main className="main-content">
        <header className="top-bar">
          <div className="top-bar-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
              {activeLocationId ? `Viewing: ${activeLocData?.name}` : 'Global Overview'}
            </h2>
            {activeLocationId && (
              <button 
                onClick={() => setActiveLocationId(null)}
                style={{ 
                  background: 'rgba(255,255,255,0.1)', border: 'none', color: 'var(--text-primary)', 
                  padding: '4px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' 
                }}
              >
                Clear Filter
              </button>
            )}
            
            <div style={{ display: 'flex', gap: '8px', marginLeft: '20px' }}>
              <button 
                onClick={() => setIsAutoUpdating(!isAutoUpdating)} 
                title={isAutoUpdating ? 'Pause Data Stream' : 'Resume Data Stream'}
                style={{ background: 'transparent', border: '1px solid var(--panel-border)', borderRadius: '4px', padding: '6px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                {isAutoUpdating ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button 
                onClick={performUpdate} 
                title="Manual Refresh"
                style={{ background: 'transparent', border: '1px solid var(--panel-border)', borderRadius: '4px', padding: '6px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <RefreshCw size={16} />
              </button>

              {isAdmin && (
                  <button
                    onClick={() => setIsAlertSetupOpen(true)}
                    title="Configure Notifications"
                    style={{ background: (phoneNumber || emailAddress) ? 'rgba(59,130,246,0.2)' : 'transparent', border: '1px solid var(--panel-border)', borderRadius: '4px', padding: '6px', color: (phoneNumber || emailAddress) ? 'var(--accent-blue)' : 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '12px' }}
                  >
                    <Bell size={16} />
                    {(phoneNumber || emailAddress) && <span style={{ fontSize: '0.8rem' }}>Alerts Configured</span>}
                  </button>
              )}
            </div>
          </div>
          
          <div className="top-bar-right" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <button 
                onClick={toggleTheme} 
                style={{ background: 'transparent', border: '1px solid var(--panel-border)', borderRadius: '4px', padding: '6px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div className="time-stamp" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={14} />
              {lastUpdated.toLocaleTimeString()}
            </div>
            <div className={`system-status ${systemStatus}`}>
              <Server size={16} />
              System: {systemStatus.replace('_', ' ')}
            </div>
          </div>
        </header>

        <div className="dashboard-scroll">
          <Routes>
            <Route path="/" element={
              <>
                <DashboardMetrics 
                  data={activeLocData} 
                  history={history} 
                  totalAnomalies={totalAnomalies} 
                />
                <div className="charts-map-grid" style={{ marginTop: '24px' }}>
                  <SensorMap 
                    locations={locations} 
                    activeLocationId={activeLocationId} 
                    onMarkerClick={(id) => setActiveLocationId(id)}
                  />
                  <div className="panel-card">
                    <div className="panel-header">Historical Audit Log (Last 10)</div>
                    <div className="panel-body" style={{ overflowY: 'auto' }}>
                      {alertHistory.length === 0 ? (
                        <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                          No anomalies recorded yet!
                        </div>
                      ) : (
                        alertHistory.map(entry => (
                          <div key={entry.id} style={{ 
                            padding: '12px', borderLeft: `4px solid ${entry.color}`, background: 'var(--bg-color)', 
                            borderBottom: '1px solid var(--panel-border)', marginBottom: '8px' 
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                                <span>{entry.time}</span>
                                <strong>{entry.location}</strong>
                            </div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                              {entry.message}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </>
            } />
            <Route path="/map" element={
              <div style={{ height: 'calc(100vh - 120px)', width: '100%' }}>
                <SensorMap 
                  locations={locations} 
                  activeLocationId={activeLocationId} 
                  onMarkerClick={(id) => setActiveLocationId(id)}
                />
              </div>
            } />
          </Routes>
        </div>
      </main>

      {/* Admin Alert Configuration Modal */}
      {isAdmin && isAlertSetupOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: 'var(--panel-bg)', padding: '24px', borderRadius: '12px', border: '1px solid var(--panel-border)', width: '400px', boxShadow: '0 10px 40px rgba(0,0,0,0.5)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Bell size={20} /> Configure Push Alerts
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
              Simulate dispatching external emails or SMS texts to your administrative devices when anomalies happen.
            </p>
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>SMS Phone Number</label>
                <input 
                  type="tel" 
                  placeholder="e.g. +1 555-0100" 
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--panel-border)', background: 'var(--bg-color)', color: 'var(--text-primary)', fontSize: '1rem' }}
                />
            </div>
            <div style={{ marginBottom: '24px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Email Address</label>
                <input 
                  type="email" 
                  placeholder="admin@enterprise.com" 
                  value={emailAddress}
                  onChange={e => setEmailAddress(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--panel-border)', background: 'var(--bg-color)', color: 'var(--text-primary)', fontSize: '1rem' }}
                />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button 
                onClick={() => { setPhoneNumber(''); setEmailAddress(''); setIsAlertSetupOpen(false); }}
                style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid var(--panel-border)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer' }}
              >
                Clear All
              </button>
              <button 
                onClick={() => setIsAlertSetupOpen(false)}
                style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', background: 'var(--accent-blue)', color: '#fff', cursor: 'pointer', fontWeight: 600 }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Manage Users Modal */}
      {isAdmin && isManageUsersOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: 'var(--panel-bg)', padding: '24px', borderRadius: '12px', border: '1px solid var(--panel-border)', width: '500px', boxShadow: '0 10px 40px rgba(0,0,0,0.5)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Users size={20} /> Manage User Access
            </h2>
            <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid var(--panel-border)', borderRadius: '8px', padding: '12px', marginBottom: '20px' }}>
                {userDB.map((u, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: i === userDB.length - 1 ? 'none' : '1px solid var(--panel-border)', paddingBottom: i === userDB.length - 1 ? '0' : '12px', marginBottom: i === userDB.length - 1 ? '0' : '12px' }}>
                        <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.username}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>Role: {u.role}</div>
                        </div>
                        {u.username !== user.username && (
                            <button 
                                onClick={() => {
                                    const updated = userDB.filter(usr => usr.username !== u.username);
                                    localStorage.setItem('iot_users_db', JSON.stringify(updated));
                                    setUserDB(updated);
                                }}
                                style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'flex', gap: '6px', alignItems: 'center', fontSize: '0.85rem' }}
                            >
                                <Trash2 size={14} /> Remove
                            </button>
                        )}
                    </div>
                ))}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setIsManageUsersOpen(false)}
                style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', background: 'var(--accent-blue)', color: '#fff', cursor: 'pointer', fontWeight: 600 }}
              >
                Close Manager
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toasts Container */}
      <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9000, display: 'flex', flexDirection: 'column', gap: '10px', pointerEvents: 'none' }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            background: 'var(--panel-bg)', border: `1px solid ${t.color || 'var(--panel-border)'}`,
            padding: '12px 16px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            display: 'flex', alignItems: 'center', gap: '12px',
            animation: 'slideIn 0.3s ease-out forwards', color: 'var(--text-primary)', maxWidth: '350px'
          }}>
            {t.type === 'sms' ? <Smartphone size={18} color={t.color} /> : <Mail size={18} color={t.color} />}
            <span style={{ fontSize: '0.9rem' }}>{t.message}</span>
          </div>
        ))}
      </div>
      
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/*" element={
                <ProtectedRoute>
                    <DashboardLayout />
                </ProtectedRoute>
            } />
        </Routes>
    );
}

export default App;
