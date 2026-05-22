import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { client } from '../api/client';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';

export function ForgotPassword() {
    const [organizationSlug, setOrganizationSlug] = useState('');
    const [email, setEmail] = useState('');
    
    const [successMessage, setSuccessMessage] = useState(null);
    const [error, setError] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setFieldErrors({});
        setLoading(true);

        try {
            const response = await client.post('/auth/forgot-password', {
                organization_slug: organizationSlug,
                email,
            });
            setSuccessMessage(response?.message || 'Password reset link sent to your email.');
            // Clear inputs on success
            setOrganizationSlug('');
            setEmail('');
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
                <h2 className="text-xl font-bold text-white tracking-tight">Reset password</h2>
                <p className="mt-1 text-sm text-zinc-400">Request a recovery link for your tenant account.</p>
            </div>

            {successMessage && <Alert type="success">{successMessage}</Alert>}
            {error && <Alert type="danger">{error}</Alert>}

            <Input
                label="Workspace (Tenant Slug)"
                id="organization_slug"
                name="organization_slug"
                type="text"
                required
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

            <Button type="submit" loading={loading} className="w-full">
                Send Reset Link
            </Button>

            <p className="text-center text-xs text-zinc-500">
                Remember your password?{' '}
                <Link to="/login" className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
                    Back to login
                </Link>
            </p>
        </form>
    );
}
