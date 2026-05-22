import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { client } from '../api/client';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';

export function ResetPassword() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    
    const token = searchParams.get('token') || '';
    const email = searchParams.get('email') || '';
    const organizationSlug = searchParams.get('organization') || '';

    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    
    const [error, setError] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setFieldErrors({});
        setLoading(true);

        try {
            await client.post('/auth/reset-password', {
                organization_slug: organizationSlug,
                email,
                token,
                password,
                password_confirmation: passwordConfirmation,
            });
            
            setSuccessMessage('Password reset successfully. Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 3000);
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
                <h2 className="text-xl font-bold text-white tracking-tight">Set new password</h2>
                <p className="mt-1 text-sm text-zinc-400">Complete password recovery details below.</p>
            </div>

            {successMessage && <Alert type="success">{successMessage}</Alert>}
            {error && <Alert type="danger">{error}</Alert>}

            {/* Read-only feedback fields */}
            <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800/50 space-y-1.5 mb-2">
                <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">Workspace</span>
                    <span className="text-zinc-300 font-medium">{organizationSlug || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">Email</span>
                    <span className="text-zinc-300 font-medium">{email || 'N/A'}</span>
                </div>
            </div>

            <Input
                label="New Password"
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

            <Button 
                type="submit" 
                loading={loading} 
                className="w-full"
                disabled={!token || !email || !organizationSlug}
            >
                Reset Password
            </Button>

            <p className="text-center text-xs text-zinc-500">
                <Link to="/login" className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
                    Return to login
                </Link>
            </p>
        </form>
    );
}
