import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Activity } from 'lucide-react';

export default function Signup() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('user');
    const [error, setError] = useState('');
    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleSignup = (e) => {
        e.preventDefault();
        if (username.length < 3) {
            setError('Username must be at least 3 characters.');
            return;
        }
        if (signup(username, password, role)) {
            // successful signup, force them to login
            navigate('/login');
        } else {
            setError('Username already exists!');
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-color)' }}>
            <div className="panel-card" style={{ width: '400px', padding: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center', marginBottom: '32px' }}>
                    <Activity size={32} color="var(--accent-blue)" />
                    <h1 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>IoT Sentinel</h1>
                </div>
                
                <h2 style={{ fontSize: '1.2rem', marginBottom: '8px', color: 'var(--text-primary)', textAlign: 'center' }}>Create Account</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', marginBottom: '24px' }}>
                    Register a new monitoring profile.
                </p>

                {error && <div style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)', padding: '12px', borderRadius: '6px', marginBottom: '20px', fontSize: '0.85rem', textAlign: 'center' }}>{error}</div>}

                <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <input 
                        type="text" 
                        placeholder="Username" 
                        value={username} onChange={e => setUsername(e.target.value)} 
                        style={{ padding: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--panel-border)', borderRadius: '6px', color: 'var(--text-primary)' }}
                        required
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={password} onChange={e => setPassword(e.target.value)} 
                        style={{ padding: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--panel-border)', borderRadius: '6px', color: 'var(--text-primary)' }}
                        required
                    />
                    
                    <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '8px' }}>Assign Role:</label>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                            <input type="radio" value="user" checked={role === 'user'} onChange={() => setRole('user')} />
                            Normal User
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                            <input type="radio" value="admin" checked={role === 'admin'} onChange={() => setRole('admin')} />
                            Admin
                        </label>
                    </div>

                    <button type="submit" style={{ padding: '12px', background: 'var(--accent-blue)', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', marginTop: '16px' }}>
                        Sign Up
                    </button>
                </form>

                <p style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--accent-blue)', textDecoration: 'none' }}>Log in</Link>
                </p>
            </div>
        </div>
    );
}
