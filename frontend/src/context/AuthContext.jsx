import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axiosInstance';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
    });
    const [loading, setLoading] = useState(false);

    const login = async (email, password) => {
        console.log('AuthContext: login called with:', email);
        try {
            const res = await api.post('/auth/login', { email, password });
            console.log('AuthContext: API response:', res.data);
            const { token, user: userData } = res.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            console.log('AuthContext: user set, returning:', userData);
            return userData;
        } catch (error) {
            console.error('AuthContext: login error:', error);
            throw error;
        }
    };

    const providerLogin = async (email, password) => {
        const res = await api.post('/auth/provider-login', { email, password });
        const { token, user: userData } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        return userData;
    };

    const adminLogin = async (email, password) => {
        const res = await api.post('/auth/admin-login', { email, password });
        const { token, user: userData } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        return userData;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const isAdmin = () => user?.role === 2;
    const isProvider = () => user?.role === 3;
    const isUser = () => user?.role === 1;

    return (
        <AuthContext.Provider value={{ user, login, providerLogin, adminLogin, logout, loading, isAdmin, isProvider, isUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
