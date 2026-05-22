import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';

export function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [organizationName, setOrganizationName] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    
    const [error, setError] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setFieldErrors({});
        setLoading(true);

        try {
            await register(
                organizationName,
                name,
                email,
                password,
                passwordConfirmation,
                'web'
            );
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
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Create your workspace</h2>
                <p className="mt-1 text-sm text-zinc-400">Launch your single link bio digital showcase.</p>
            </div>

            {error && <Alert type="danger">{error}</Alert>}

            <Input
                label="Workspace Name"
                id="organization_name"
                name="organization_name"
                type="text"
                required
                placeholder="Acme Studio"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                error={fieldErrors}
            />

            <Input
                label="Your Full Name"
                id="name"
                name="name"
                type="text"
                required
                autocomplete="name"
                placeholder="Ada Lovelace"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                autocomplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors}
            />

            <Input
                label="Confirm Password"
                id="password_confirmation"
                name="password_confirmation"
                type="password"
                required
                autocomplete="new-password"
                placeholder="••••••••"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                error={fieldErrors}
            />

            <Button type="submit" loading={loading} className="w-full">
                Register Workspace
            </Button>

            <p className="text-center text-xs text-zinc-500">
                Already registered?{' '}
                <Link to="/login" className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
                    Sign in here
                </Link>
            </p>
        </form>
    );
}
