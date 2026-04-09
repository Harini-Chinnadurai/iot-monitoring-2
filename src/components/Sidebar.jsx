import React from 'react';
import { Activity, MapPin, Map, LayoutDashboard, LogOut, ShieldAlert, User as UserIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ locations, activeLocationId, onSelectLocation, alertsEnabled, setAlertsEnabled }) {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <aside className="sidebar">
      <div className="sidebar-header" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Activity size={24} color="var(--accent-blue)" />
          <h1>IoT Sentinel</h1>
        </div>
      </div>
      
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--panel-border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '8px', borderRadius: '50%' }}>
            {isAdmin ? <ShieldAlert size={16} color="var(--accent-red)" /> : <UserIcon size={16} />}
        </div>
        <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user?.username}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{user?.role}</div>
        </div>
      </div>

      <div className="sidebar-content">
        <h2 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '16px', letterSpacing: '0.05em' }}>
          Navigation
        </h2>
        
        <NavLink 
          to="/" 
          end
          className={({ isActive }) => `location-item ${isActive ? 'active' : ''}`}
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <LayoutDashboard size={18} /> <span className="location-name">Dashboard</span>
          </div>
        </NavLink>

        <NavLink 
          to="/map" 
          className={({ isActive }) => `location-item ${isActive ? 'active' : ''}`}
          style={{ textDecoration: 'none', color: 'inherit', marginBottom: '24px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Map size={18} /> <span className="location-name">Full Map</span>
          </div>
        </NavLink>

        {isAdmin && (
            <>
                <h2 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '16px', letterSpacing: '0.05em' }}>
                    Admin Controls
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', padding: '0 8px' }}>
                    <span style={{ fontSize: '0.85rem' }}>Push Alerts</span>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <input 
                            type="checkbox" 
                            checked={alertsEnabled} 
                            onChange={(e) => setAlertsEnabled(e.target.checked)} 
                            style={{ cursor: 'pointer' }}
                        />
                    </label>
                </div>
                <div 
                    style={{ padding: '0 8px', marginBottom: '24px', fontSize: '0.85rem', color: 'var(--accent-blue)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    onClick={() => {
                        // We will trigger a custom event that App.jsx listens to, or pass a prop. Let's use a custom window event for simplicity since we didn't pass a prop for it.
                        window.dispatchEvent(new Event('open-manage-users'));
                    }}
                >
                    <UserIcon size={16} /> Manage Access
                </div>
            </>
        )}

        <h2 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '16px', letterSpacing: '0.05em' }}>
          Monitoring Nodes
        </h2>
        
        {locations.map(loc => (
          <div 
            key={loc.id} 
            className={`location-item ${activeLocationId === loc.id ? 'active' : ''}`}
            onClick={() => onSelectLocation(loc.id)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MapPin size={16} color="var(--text-secondary)" />
              <div>
                <div className="location-name">{loc.name}</div>
                {loc.alerts.length > 0 && (
                  <div style={{ fontSize: '0.75rem', color: loc.alerts[0].color, marginTop: '2px' }}>
                    {loc.alerts[0].msg} {loc.alerts.length > 1 ? `+${loc.alerts.length - 1}` : ''}
                  </div>
                )}
              </div>
            </div>
            
            <div 
              className="location-status" 
              style={{ 
                backgroundColor: loc.status === 'Normal' ? 'var(--accent-green)' : 
                                loc.status === 'Critical' ? 'var(--accent-red)' : 
                                loc.status === 'Warning_Pressure' ? 'var(--accent-yellow)' : 'var(--accent-blue)',
                boxShadow: `0 0 8px ${loc.status === 'Normal' ? 'var(--accent-green)' : 
                                loc.status === 'Critical' ? 'var(--accent-red)' : 
                                loc.status === 'Warning_Pressure' ? 'var(--accent-yellow)' : 'var(--accent-blue)'}`
              }}
              title={loc.status}
            ></div>
          </div>
        ))}
        
        <div style={{ marginTop: 'auto', paddingTop: '20px' }}>
            <button 
                onClick={logout}
                style={{ width: '100%', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 600 }}
            >
                <LogOut size={16} /> Logout
            </button>
        </div>
      </div>
    </aside>
  );
}
