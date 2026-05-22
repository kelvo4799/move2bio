import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import { ProtectedRoute } from './auth/ProtectedRoute';

// Layouts
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { DashboardOverview } from './pages/DashboardOverview';
import { Profile } from './pages/Profile';
import { Links } from './pages/Links';
import { Analytics } from './pages/Analytics';
import { Billing } from './pages/Billing';
import { Account } from './pages/Account';
import { PublicProfile } from './pages/PublicProfile';
import { NotFound } from './pages/NotFound';

import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

function HomePage() {
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between relative overflow-hidden">
            {/* Background design accents */}
            <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-emerald-500/5 rounded-full filter blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-cyan-500/5 rounded-full filter blur-[100px] pointer-events-none" />

            {/* Header / Nav */}
            <header className="h-20 max-w-7xl w-full mx-auto px-6 flex items-center justify-between border-b border-zinc-900/80 z-10">
                <span className="text-2xl font-extrabold text-emerald-400 tracking-tight">
                    Move2Bio
                </span>
                <div className="flex items-center space-x-4">
                    <Link to="/login" className="text-sm font-semibold text-zinc-400 hover:text-zinc-200 transition-colors">
                        Sign In
                    </Link>
                    <Link 
                        to="/register" 
                        className="inline-flex items-center justify-center text-sm font-semibold px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 rounded-lg transition-all"
                    >
                        Register
                    </Link>
                </div>
            </header>

            {/* Hero Main Area */}
            <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center max-w-4xl mx-auto z-10 space-y-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-400">
                    <Sparkles size={12} className="text-emerald-400" />
                    <span>The next-generation Link-in-Bio builder</span>
                </div>
                
                <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.1] max-w-2xl">
                    One single link. <br />
                    <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 bg-clip-text text-transparent">
                        Your entire digital world.
                    </span>
                </h1>

                <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
                    Unify your social channels, customize page brand details, track link click metrics, and manage subscriptions with Move2Bio.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full sm:w-auto pt-4">
                    <Link 
                        to="/register" 
                        className="inline-flex items-center justify-center font-semibold text-sm px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 rounded-xl transition-all shadow-lg hover:shadow-emerald-500/10"
                    >
                        Get Started Free
                        <ArrowRight size={16} className="ml-2" />
                    </Link>
                    <Link 
                        to="/login" 
                        className="inline-flex items-center justify-center font-semibold text-sm px-6 py-3.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-zinc-200 rounded-xl transition-all"
                    >
                        Sign in to Workspace
                    </Link>
                </div>

                {/* Features Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 text-left max-w-3xl w-full">
                    <div className="space-y-2">
                        <div className="flex items-center text-emerald-400 space-x-2">
                            <CheckCircle2 size={16} />
                            <h3 className="text-sm font-bold text-white">Multi-tenant Accounts</h3>
                        </div>
                        <p className="text-xs text-zinc-500 leading-relaxed">Create isolated workspaces with custom slugs and dedicated links list.</p>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center text-emerald-400 space-x-2">
                            <CheckCircle2 size={16} />
                            <h3 className="text-sm font-bold text-white">Visitor Click Tracking</h3>
                        </div>
                        <p className="text-xs text-zinc-500 leading-relaxed">Gain immediate metrics on total clicks, unique arrivals, and trend logs.</p>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center text-emerald-400 space-x-2">
                            <CheckCircle2 size={16} />
                            <h3 className="text-sm font-bold text-white">Sleek Visual Themes</h3>
                        </div>
                        <p className="text-xs text-zinc-500 leading-relaxed">Responsive mobile-first pages designed to convert social views into actions.</p>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="h-16 border-t border-zinc-900/60 z-10 flex items-center justify-center text-[10px] text-zinc-600 font-medium">
                © {new Date().getFullYear()} Move2Bio Platform. All rights reserved.
            </footer>
        </div>
    );
}

export function App() {
    return (
        <AuthProvider>
            <Routes>
                {/* Public Home Routing */}
                <Route path="/" element={<HomePage />} />

                {/* Public Authentication Shell routes */}
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                </Route>

                {/* Protected Dashboard shell routes */}
                <Route path="/dashboard" element={<ProtectedRoute />}>
                    <Route element={<DashboardLayout />}>
                        <Route index element={<DashboardOverview />} />
                        <Route path="profile" element={<Profile />} />
                        <Route path="links" element={<Links />} />
                        <Route path="analytics" element={<Analytics />} />
                        <Route path="billing" element={<Billing />} />
                        <Route path="account" element={<Account />} />
                    </Route>
                </Route>

                {/* Public Bio Page Slug */}
                <Route path="/p/:slug" element={<PublicProfile />} />

                {/* Catch All Fallback */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </AuthProvider>
    );
}
