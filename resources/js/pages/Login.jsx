import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';

export function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    
    const [organizationSlug, setOrganizationSlug] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setFieldErrors({});
        setLoading(true);

        try {
            await login(organizationSlug, email, password, 'web');
            navigate('/dashboard');
        } catch (err) {
            if (err.status === 422) {
                setFieldErrors(err.errors || {});
                setError(err.message || 'Validation failed. Please check your inputs.');
            } else {
                setError(err.message || 'An unexpected error occurred. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Sign in to your bio</h2>
                <p className="mt-1 text-sm text-zinc-400">Enter your workspace details below.</p>
            </div>

            {error && <Alert type="danger">{error}</Alert>}

            <Input
                label="Workspace (Tenant Slug)"
                id="organization_slug"
                name="organization_slug"
                type="text"
                required
                hint="e.g. acme-studio"
                placeholder="acme-studio"
                value={organizationSlug}
                onChange={(e) => setOrganizationSlug(e.target.value)}
                error={fieldErrors}
            />

            <Input
                label="Email address"
                id="email"
                name="email"
                type="email"
                required
                autocomplete="username"
                placeholder="ada@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={fieldErrors}
            />

            <Input
                label="Password"
                id="password"
                name="password"
                type="password"
                required
                autocomplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors}
            />

            <div className="flex items-center justify-between">
                <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                    Forgot password?
                </Link>
            </div>

            <Button type="submit" loading={loading} className="w-full">
                Sign In
            </Button>

            <p className="text-center text-xs text-zinc-500">
                Don't have an account?{' '}
                <Link to="/register" className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
                    Register here
                </Link>
            </p>
        </form>
    );
}
