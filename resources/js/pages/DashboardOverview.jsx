import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { client } from '../api/client';
import { useAuth } from '../auth/AuthProvider';
import { LoadingState } from '../components/LoadingState';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { 
    Link2, 
    MousePointerClick, 
    Users, 
    CreditCard, 
    Edit2, 
    PlusCircle, 
    ExternalLink, 
    Copy, 
    Check, 
    Globe, 
    Sparkles 
} from 'lucide-react';

export function DashboardOverview() {
    const { tenant } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);

    // States for parallel loaded datasets
    const [profile, setProfile] = useState(null);
    const [links, setLinks] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [subscription, setSubscription] = useState(null);

    const loadDashboardData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [profileRes, linksRes, analyticsRes, subRes] = await Promise.all([
                client.get('/profile').catch(() => null),
                client.get('/links').catch(() => ({ links: [] })),
                client.get('/analytics/summary').catch(() => null),
                client.get('/subscription').catch(() => null)
            ]);

            setProfile(profileRes?.profile || null);
            setLinks(linksRes?.links || []);
            setAnalytics(analyticsRes || null);
            setSubscription(subRes?.subscription || null);
        } catch (err) {
            setError(err.message || 'Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const publicUrl = `${window.location.origin}/p/${profile?.slug || tenant?.slug || ''}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(publicUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) {
        return <LoadingState message="Loading dashboard statistics..." />;
    }

    if (error) {
        return (
            <div className="space-y-4">
                <Alert type="danger">{error}</Alert>
                <Button onClick={loadDashboardData} variant="secondary">
                    Retry Loading
                </Button>
            </div>
        );
    }

    const activeLinksCount = links.filter(l => l.is_active).length;

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Top Showcase: Bio URL Bar */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <h2 className="text-lg font-semibold text-white">Your profile is live!</h2>
                    </div>
                    <p className="text-sm text-zinc-400">Share your custom page link to drive views and clicks.</p>
                </div>
                
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="flex items-center bg-zinc-950 px-4 py-2.5 rounded-xl border border-zinc-850 text-sm font-mono text-zinc-300 select-all overflow-x-auto max-w-md">
                        {publicUrl}
                    </div>
                    
                    <div className="flex gap-2">
                        <Button 
                            variant="secondary" 
                            onClick={handleCopy} 
                            className="flex items-center justify-center shrink-0"
                        >
                            {copied ? <Check size={16} className="text-emerald-400 mr-2" /> : <Copy size={16} className="mr-2" />}
                            {copied ? 'Copied!' : 'Copy'}
                        </Button>
                        <a 
                            href={publicUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center font-medium rounded-lg text-sm px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold transition-all cursor-pointer"
                        >
                            <ExternalLink size={16} className="mr-2" />
                            Open
                        </a>
                    </div>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Metric 1: Total Clicks */}
                <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Total Clicks</span>
                        <MousePointerClick size={20} className="text-emerald-400" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-3xl font-extrabold text-white">{analytics?.total_clicks ?? 0}</p>
                        <p className="text-xs text-zinc-500">Across all active links</p>
                    </div>
                </div>

                {/* Metric 2: Unique Visitors */}
                <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Unique Visitors</span>
                        <Users size={20} className="text-cyan-400" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-3xl font-extrabold text-white">{analytics?.unique_visitors ?? 0}</p>
                        <p className="text-xs text-zinc-500">Unique user traffic</p>
                    </div>
                </div>

                {/* Metric 3: Active Links */}
                <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Active Links</span>
                        <Link2 size={20} className="text-indigo-400" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-3xl font-extrabold text-white">{activeLinksCount} <span className="text-lg text-zinc-500 font-normal">/ {links.length}</span></p>
                        <p className="text-xs text-zinc-500">Activated bio buttons</p>
                    </div>
                </div>

                {/* Metric 4: Subscription Status */}
                <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Plan Level</span>
                        <CreditCard size={20} className="text-amber-400" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-extrabold text-white capitalize">
                            {subscription ? `${subscription.plan_key} Plan` : 'Starter / Free'}
                        </p>
                        <p className="text-xs text-zinc-500">
                            {subscription?.status === 'active' 
                                ? `Renews on ${new Date(subscription.renews_at).toLocaleDateString()}` 
                                : 'Basic usage limits active'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-6">
                <h3 className="text-base font-semibold text-white mb-4">Quick Management Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Link 
                        to="/dashboard/profile"
                        className="flex items-center p-4 rounded-xl border border-zinc-800/80 bg-zinc-900 hover:bg-zinc-850 hover:border-zinc-700 transition-all text-sm font-semibold text-zinc-200"
                    >
                        <Edit2 size={16} className="text-emerald-400 mr-3" />
                        Customize Profile Details
                    </Link>

                    <Link 
                        to="/dashboard/links"
                        className="flex items-center p-4 rounded-xl border border-zinc-800/80 bg-zinc-900 hover:bg-zinc-850 hover:border-zinc-700 transition-all text-sm font-semibold text-zinc-200"
                    >
                        <PlusCircle size={16} className="text-emerald-400 mr-3" />
                        Create/Arrange Links
                    </Link>

                    <Link 
                        to="/dashboard/analytics"
                        className="flex items-center p-4 rounded-xl border border-zinc-800/80 bg-zinc-900 hover:bg-zinc-850 hover:border-zinc-700 transition-all text-sm font-semibold text-zinc-200"
                    >
                        <Globe size={16} className="text-emerald-400 mr-3" />
                        Detailed Analytics Charts
                    </Link>

                    <Link 
                        to="/dashboard/billing"
                        className="flex items-center p-4 rounded-xl border border-zinc-800/80 bg-zinc-900 hover:bg-zinc-850 hover:border-zinc-700 transition-all text-sm font-semibold text-zinc-200"
                    >
                        <Sparkles size={16} className="text-emerald-400 mr-3" />
                        Manage Workspace Billing
                    </Link>
                </div>
            </div>

            {/* Profile Status & Preview Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Profile Status card */}
                <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-6 space-y-4">
                    <h3 className="text-base font-semibold text-white">Profile Overview</h3>
                    
                    <div className="space-y-4">
                        <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden flex items-center justify-center text-zinc-500 font-bold text-xl shrink-0">
                                {profile?.avatar_url ? (
                                    <img src={profile.avatar_url} alt={profile.display_name} className="w-full h-full object-cover" />
                                ) : (
                                    profile?.display_name?.slice(0, 2).toUpperCase() || 'M2B'
                                )}
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-base font-bold text-white">{profile?.display_name || 'No Name Set'}</h4>
                                <p className="text-xs text-zinc-400 font-mono">@{profile?.slug || 'no-slug'}</p>
                            </div>
                        </div>

                        <div className="border-t border-zinc-800/80 pt-4 space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-zinc-500">Bio description</span>
                                <span className="text-zinc-300 truncate max-w-xs">{profile?.bio || 'No bio configured yet.'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-zinc-500">Visibility Status</span>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                                    profile?.is_active 
                                        ? 'bg-emerald-500/10 text-emerald-400' 
                                        : 'bg-red-500/10 text-red-400'
                                }`}>
                                    {profile?.is_active ? 'Active / Visible' : 'Hidden / Inactive'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Link List card */}
                <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-white">Current Bio Links</h3>
                        <Link to="/dashboard/links" className="text-xs text-emerald-400 hover:underline">Manage</Link>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {links.length === 0 ? (
                            <p className="text-sm text-zinc-500 italic py-4 text-center">No links created yet. Click 'Manage' to add links.</p>
                        ) : (
                            links.slice(0, 4).map(link => (
                                <div key={link.id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-zinc-850">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-white truncate">{link.title}</p>
                                        <p className="text-xs text-zinc-500 truncate">{link.url}</p>
                                    </div>
                                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ml-2 shrink-0 ${
                                        link.is_active 
                                            ? 'bg-emerald-500/10 text-emerald-400' 
                                            : 'bg-zinc-800 text-zinc-500'
                                    }`}>
                                        {link.is_active ? 'Active' : 'Draft'}
                                    </span>
                                </div>
                            ))
                        )}
                        {links.length > 4 && (
                            <p className="text-xs text-zinc-500 text-center pt-2">Plus {links.length - 4} more link(s)...</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
