import React, { createContext, useContext, useState, useEffect } from 'react';
import { client } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setTokenState] = useState(() => localStorage.getItem('move2bio_token'));
    const [user, setUserState] = useState(() => {
        const stored = localStorage.getItem('move2bio_user');
        try {
            return stored ? JSON.parse(stored) : null;
        } catch (e) {
            return null;
        }
    });
    const [loading, setLoading] = useState(true);

    const tenant = user?.tenant || null;
    const isAuthenticated = !!token;

    // Helper to store session
    const setSession = (newToken, newUser) => {
        setTokenState(newToken);
        setUserState(newUser);
        if (newToken) {
            localStorage.setItem('move2bio_token', newToken);
        } else {
            localStorage.removeItem('move2bio_token');
        }
        if (newUser) {
            localStorage.setItem('move2bio_user', JSON.stringify(newUser));
        } else {
            localStorage.removeItem('move2bio_user');
        }
    };

    const clearSession = () => {
        setSession(null, null);
    };

    // Restore session on startup
    useEffect(() => {
        async function restoreSession() {
            if (token) {
                try {
                    const response = await client.get('/auth/me');
                    if (response?.user) {
                        setSession(token, response.user);
                    } else {
                        clearSession();
                    }
                } catch (error) {
                    // API client automatically redirects on 401. If it was a network error, keep token.
                    if (error.status === 401) {
                        clearSession();
                    }
                }
            } else {
                clearSession();
            }
            setLoading(false);
        }

        restoreSession();
    }, [token]);

    const login = async (organization_slug, email, password, device_name = 'web') => {
        setLoading(true);
        try {
            const payload = await client.post('/auth/login', {
                organization_slug,
                email,
                password,
                device_name,
            });
            if (payload?.token && payload?.user) {
                setSession(payload.token, payload.user);
            }
            return payload;
        } finally {
            setLoading(false);
        }
    };

    const register = async (organization_name, name, email, password, password_confirmation, device_name = 'web') => {
        setLoading(true);
        try {
            const payload = await client.post('/auth/register', {
                organization_name,
                name,
                email,
                password,
                password_confirmation,
                device_name,
            });
            if (payload?.token && payload?.user) {
                setSession(payload.token, payload.user);
            }
            return payload;
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            await client.post('/auth/logout');
        } catch (e) {
            // Ignore error since we are logging out locally anyway
        } finally {
            clearSession();
            window.location.href = '/login';
        }
    };

    const logoutAll = async () => {
        try {
            await client.post('/auth/logout-all');
        } catch (e) {
            // Ignore error
        } finally {
            clearSession();
            window.location.href = '/login';
        }
    };

    const refreshUser = async () => {
        try {
            const response = await client.get('/auth/me');
            if (response?.user) {
                setSession(token, response.user);
                return response.user;
            }
        } catch (error) {
            if (error.status === 401) {
                clearSession();
            }
            throw error;
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                tenant,
                isAuthenticated,
                loading,
                login,
                register,
                logout,
                logoutAll,
                refreshUser,
                clearSession,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
