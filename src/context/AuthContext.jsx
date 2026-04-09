import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('iot_user');
        return saved ? JSON.parse(saved) : null;
    });

    // Initialize mock database if empty
    useEffect(() => {
        if (!localStorage.getItem('iot_users_db')) {
            localStorage.setItem('iot_users_db', JSON.stringify([
                { username: 'admin', password: 'password', role: 'admin' },
                { username: 'user', password: 'password', role: 'user' }
            ]));
        }
    }, []);

    const login = (username, password) => {
        const users = JSON.parse(localStorage.getItem('iot_users_db') || '[]');
        const found = users.find(u => u.username === username && u.password === password);
        if (found) {
            setUser({ username: found.username, role: found.role });
            localStorage.setItem('iot_user', JSON.stringify({ username: found.username, role: found.role }));
            return true;
        }
        return false;
    };

    const signup = (username, password, role) => {
        let users = JSON.parse(localStorage.getItem('iot_users_db') || '[]');
        if (users.find(u => u.username === username)) return false; // Username taken
        
        users.push({ username, password, role });
        localStorage.setItem('iot_users_db', JSON.stringify(users));
        return true;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('iot_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
