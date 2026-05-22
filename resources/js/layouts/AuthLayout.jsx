import React from 'react';
import { Link, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';

export function AuthLayout() {
    const { isAuthenticated } = useAuth();

    // If already authenticated, skip authentication screens and go straight to the dashboard
    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="flex min-h-screen flex-col justify-center bg-zinc-950 px-6 py-12 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <Link to="/" className="text-3xl font-extrabold tracking-tight text-emerald-400 hover:text-emerald-300 transition-colors">
                    Move2Bio
                </Link>
                <p className="mt-2 text-sm text-zinc-500">
                    Your single link digital showcase hub
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-zinc-900 px-6 py-8 shadow-xl border border-zinc-800/80 rounded-xl sm:px-10">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
