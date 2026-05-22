import React, { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { 
    LayoutDashboard, 
    Link2, 
    User, 
    BarChart3, 
    CreditCard, 
    Settings, 
    LogOut,
    Menu,
    X,
    ExternalLink
} from 'lucide-react';
import { clsx } from 'clsx';

export function DashboardLayout() {
    const { user, tenant, logout } = useAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navigation = [
        { name: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
        { name: 'Links', to: '/dashboard/links', icon: Link2 },
        { name: 'Profile', to: '/dashboard/profile', icon: User },
        { name: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
        { name: 'Billing', to: '/dashboard/billing', icon: CreditCard },
        { name: 'Account', to: '/dashboard/account', icon: Settings },
    ];

    const handleLogout = (e) => {
        e.preventDefault();
        logout();
    };

    const publicProfileUrl = `/p/${tenant?.slug || ''}`;

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-64 border-r border-zinc-800 bg-zinc-900/40 backdrop-blur-xl shrink-0">
                <div className="h-16 flex items-center px-6 border-b border-zinc-800">
                    <Link to="/dashboard" className="text-xl font-extrabold text-emerald-400 tracking-tight">
                        Move2Bio
                    </Link>
                </div>

                {/* Workspace / Tenant Indicator */}
                <div className="px-6 py-4 border-b border-zinc-800/60 bg-zinc-900/20">
                    <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Workspace</p>
                    <p className="text-sm font-medium text-white truncate">{tenant?.name || 'My Tenant'}</p>
                    <p className="text-xs text-zinc-400 truncate">slug: {tenant?.slug || 'slug'}</p>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
                    {navigation.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) => clsx(
                                'flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all group cursor-pointer',
                                isActive 
                                    ? 'bg-emerald-500/10 text-emerald-400' 
                                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                            )}
                        >
                            <item.icon className="mr-3 h-5 w-5 shrink-0" />
                            {item.name}
                        </NavLink>
                    ))}
                    
                    {tenant?.slug && (
                        <a
                            href={publicProfileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-all cursor-pointer"
                        >
                            <ExternalLink className="mr-3 h-5 w-5 shrink-0" />
                            View Public Bio
                        </a>
                    )}
                </nav>

                {/* User menu & logout */}
                <div className="p-4 border-t border-zinc-800 bg-zinc-900/60">
                    <div className="flex items-center justify-between">
                        <div className="min-w-0 flex-1 mr-2">
                            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                            <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 cursor-pointer transition-colors"
                            title="Log out"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Mobile Header / Navigation */}
            <header className="md:hidden flex items-center justify-between h-16 px-6 bg-zinc-900 border-b border-zinc-800 shrink-0 sticky top-0 z-20">
                <Link to="/dashboard" className="text-lg font-bold text-emerald-400">
                    Move2Bio
                </Link>
                <div className="flex items-center space-x-3">
                    {tenant?.slug && (
                        <a 
                            href={publicProfileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200"
                            title="View bio"
                        >
                            <ExternalLink size={18} />
                        </a>
                    )}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 focus:outline-none cursor-pointer"
                    >
                        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </header>

            {/* Mobile Drawer Overlay */}
            {mobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-10 bg-zinc-950/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
                    <nav className="fixed top-16 right-0 bottom-0 w-64 bg-zinc-900 border-l border-zinc-850 p-6 flex flex-col space-y-4" onClick={(e) => e.stopPropagation()}>
                        <div className="pb-4 border-b border-zinc-800">
                            <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Workspace</p>
                            <p className="text-sm font-semibold text-white truncate">{tenant?.name}</p>
                        </div>

                        <div className="flex-1 space-y-1">
                            {navigation.map((item) => (
                                <NavLink
                                    key={item.name}
                                    to={item.to}
                                    end={item.end}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={({ isActive }) => clsx(
                                        'flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer',
                                        isActive 
                                            ? 'bg-emerald-500/10 text-emerald-400' 
                                            : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                                    )}
                                >
                                    <item.icon className="mr-3 h-5 w-5 shrink-0" />
                                    {item.name}
                                </NavLink>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-zinc-800 flex flex-col space-y-3">
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                                <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex w-full items-center justify-center px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-sm font-semibold cursor-pointer transition-colors"
                            >
                                <LogOut size={16} className="mr-2" />
                                Log Out
                            </button>
                        </div>
                    </nav>
                </div>
            )}

            {/* Main Area */}
            <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                <div className="p-6 md:p-8 lg:p-10 max-w-7xl w-full mx-auto space-y-6">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
