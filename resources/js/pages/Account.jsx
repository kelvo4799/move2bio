import React, { useState } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { client } from '../api/client';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { 
    User, 
    KeyRound, 
    ShieldAlert, 
    Smartphone, 
    LogOut 
} from 'lucide-react';

export function Account() {
    const { user, tenant, logout, logoutAll, clearSession } = useAuth();
    
    // Change password state
    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    
    const [error, setError] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setError(null);
        setFieldErrors({});
        setSuccessMessage(null);
        setActionLoading(true);

        try {
            await client.put('/auth/password', {
                current_password: currentPassword,
                password,
                password_confirmation: passwordConfirmation,
            });

            setSuccessMessage('Password changed successfully. Revoking all sessions, redirecting to login...');
            
            // Clear inputs
            setCurrentPassword('');
            setPassword('');
            setPasswordConfirmation('');

            // After password change, all tokens are revoked on backend. Clear state and redirect to login.
            setTimeout(() => {
                clearSession();
                window.location.href = '/login';
            }, 3000);

        } catch (err) {
            if (err.status === 422) {
                setFieldErrors(err.errors || {});
                setError(err.message || 'Validation failed. Please verify inputs.');
            } else {
                setError(err.message || 'Failed to update password.');
            }
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-fadeIn">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">Account Security</h1>
                <p className="mt-1 text-sm text-zinc-400">Manage your user parameters, credentials, and active device sessions.</p>
            </div>

            {error && <Alert type="danger" dismissible onDismiss={() => setError(null)}>{error}</Alert>}
            {successMessage && <Alert type="success">{successMessage}</Alert>}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* Left Side: Parameters and Session Revokes */}
                <div className="lg:col-span-2 space-y-6">
                    {/* User profile details Card */}
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
                        <h3 className="text-sm font-semibold text-white border-b border-zinc-800 pb-3 flex items-center">
                            <User size={16} className="text-emerald-400 mr-2" />
                            Account Profile Info
                        </h3>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                            <div className="space-y-1">
                                <span className="text-zinc-500 block">Name</span>
                                <span className="font-semibold text-white">{user?.name}</span>
                            </div>
                            <div className="space-y-1">
                                <span className="text-zinc-500 block">Email Address</span>
                                <span className="font-semibold text-white">{user?.email}</span>
                            </div>
                            <div className="space-y-1">
                                <span className="text-zinc-500 block">Workspace Workspace</span>
                                <span className="font-semibold text-white">{tenant?.name}</span>
                            </div>
                            <div className="space-y-1">
                                <span className="text-zinc-500 block">Workspace Slug</span>
                                <span className="font-mono text-xs text-zinc-400">@{tenant?.slug}</span>
                            </div>
                        </div>
                    </div>

                    {/* Change Password Form Card */}
                    <form onSubmit={handleChangePassword} className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-5">
                        <h3 className="text-sm font-semibold text-white border-b border-zinc-800 pb-3 flex items-center">
                            <KeyRound size={16} className="text-emerald-400 mr-2" />
                            Change Password
                        </h3>

                        <Input
                            label="Current Password"
                            id="current_password"
                            name="current_password"
                            type="password"
                            required
                            placeholder="••••••••"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            error={fieldErrors}
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                                label="Confirm New Password"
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
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button type="submit" loading={actionLoading}>
                                Update Password Credentials
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Right Side: Active Devices Logouts */}
                <div className="space-y-6 lg:sticky lg:top-8">
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
                        <h3 className="text-sm font-semibold text-white border-b border-zinc-800 pb-3 flex items-center">
                            <ShieldAlert size={16} className="text-red-400 mr-2" />
                            Session Termination
                        </h3>
                        
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Terminate active Sanctum bearer tokens attached to your account.
                        </p>

                        <div className="space-y-3 pt-2">
                            <button
                                type="button"
                                onClick={logout}
                                disabled={actionLoading}
                                className="flex w-full items-center justify-between px-4 py-2.5 bg-zinc-950 hover:bg-zinc-850 text-zinc-300 rounded-lg text-xs font-semibold cursor-pointer border border-zinc-850 hover:border-zinc-800 transition-all"
                            >
                                <span className="flex items-center">
                                    <Smartphone size={14} className="mr-2 text-zinc-500" />
                                    Logout Current Session
                                </span>
                                <LogOut size={12} className="text-zinc-500" />
                            </button>

                            <button
                                type="button"
                                onClick={logoutAll}
                                disabled={actionLoading}
                                className="flex w-full items-center justify-between px-4 py-2.5 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-500/20 hover:border-red-500/35 rounded-lg text-xs font-semibold cursor-pointer transition-all"
                            >
                                <span className="flex items-center">
                                    <ShieldAlert size={14} className="mr-2 text-red-450" />
                                    Terminate All Devices
                                </span>
                                <LogOut size={12} className="text-red-450" />
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
