import React, { useState, useEffect } from 'react';
import { client } from '../api/client';
import { LoadingState } from '../components/LoadingState';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { 
    MousePointerClick, 
    Users, 
    TrendingUp, 
    RefreshCw, 
    Globe, 
    Calendar,
    ArrowUpRight
} from 'lucide-react';

export function Analytics() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [data, setData] = useState(null);

    const fetchAnalytics = async () => {
        setLoading(true);
        setError(null);
        try {
            const summary = await client.get('/analytics/summary');
            setData(summary);
        } catch (err) {
            setError(err.message || 'Failed to fetch analytics statistics.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    if (loading) {
        return <LoadingState message="Aggregating visitor traffic analytics..." />;
    }

    if (error) {
        return (
            <div className="space-y-4">
                <Alert type="danger">{error}</Alert>
                <Button onClick={fetchAnalytics} variant="secondary">
                    Retry Fetching
                </Button>
            </div>
        );
    }

    const { total_clicks = 0, unique_visitors = 0, daily = [], links = [], recent_clicks = [] } = data || {};

    // Calculate Conversion Rate
    const conversionRate = unique_visitors > 0 
        ? ((total_clicks / unique_visitors) * 100).toFixed(1) 
        : '0.0';

    // SVG Chart Calculations
    const maxClicks = daily.reduce((max, d) => Math.max(max, d.clicks), 0) || 5;
    const chartHeight = 160;
    const chartWidth = 500;
    const paddingLeft = 35;
    const paddingRight = 10;
    const paddingTop = 20;
    const paddingBottom = 25;
    
    const plotWidth = chartWidth - paddingLeft - paddingRight;
    const plotHeight = chartHeight - paddingTop - paddingBottom;

    // Generate bar coordinates
    const barWidth = daily.length > 0 ? (plotWidth / daily.length) * 0.7 : 20;
    const barGap = daily.length > 0 ? (plotWidth / daily.length) * 0.3 : 5;

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">Analytics Dashboard</h1>
                    <p className="mt-1 text-sm text-zinc-400">Track and analyze traffic, links, and click counts on your bio profile.</p>
                </div>
                
                <Button variant="secondary" onClick={fetchAnalytics} className="flex items-center shrink-0">
                    <RefreshCw size={14} className="mr-2" />
                    Refresh Analytics
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Total Link Clicks</span>
                        <MousePointerClick size={20} className="text-emerald-400" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-3xl font-extrabold text-white">{total_clicks}</p>
                        <p className="text-xs text-zinc-500">Total buttons redirects recorded</p>
                    </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Unique Visitors</span>
                        <Users size={20} className="text-cyan-400" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-3xl font-extrabold text-white">{unique_visitors}</p>
                        <p className="text-xs text-zinc-500">Unique user arrivals tracked</p>
                    </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between text-zinc-500">
                        <span className="text-xs font-semibold uppercase tracking-wider">Clicks / Visitors</span>
                        <TrendingUp size={20} className="text-indigo-400" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-3xl font-extrabold text-white">{conversionRate}%</p>
                        <p className="text-xs text-zinc-500">Average clicks per profile visitor</p>
                    </div>
                </div>
            </div>

            {/* Daily Clicks Chart Card */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-white flex items-center">
                        <Calendar size={16} className="text-emerald-400 mr-2" />
                        14-Day Click Trend
                    </h3>
                    <span className="text-xs text-zinc-500">Clicks over time</span>
                </div>

                {daily.length === 0 ? (
                    <p className="text-sm text-zinc-500 italic py-12 text-center">No trend data available.</p>
                ) : (
                    <div className="relative w-full overflow-x-auto pt-2">
                        {/* SVG Chart Container */}
                        <svg 
                            viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
                            className="w-full min-w-[480px] h-48 overflow-visible"
                        >
                            {/* Grid Lines */}
                            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                                const y = paddingTop + plotHeight * (1 - ratio);
                                const value = Math.round(maxClicks * ratio);
                                return (
                                    <g key={ratio} className="opacity-40">
                                        <line 
                                            x1={paddingLeft} 
                                            y1={y} 
                                            x2={chartWidth - paddingRight} 
                                            y2={y} 
                                            stroke="#27272a" 
                                            strokeWidth="1" 
                                            strokeDasharray="4 4"
                                        />
                                        <text 
                                            x={paddingLeft - 8} 
                                            y={y + 3} 
                                            textAnchor="end" 
                                            fill="#71717a" 
                                            className="text-[9px] font-mono"
                                        >
                                            {value}
                                        </text>
                                    </g>
                                );
                            })}

                            {/* Chart Bars */}
                            {daily.map((day, idx) => {
                                const x = paddingLeft + idx * (barWidth + barGap);
                                const h = (day.clicks / maxClicks) * plotHeight;
                                const y = paddingTop + plotHeight - h;
                                const dateFormatted = new Date(day.date).getDate();

                                return (
                                    <g key={day.date} className="group">
                                        {/* Tooltip Overlay (Virtual) */}
                                        <title>{`${day.date}: ${day.clicks} clicks`}</title>
                                        
                                        {/* Bar */}
                                        <rect
                                            x={x}
                                            y={y}
                                            width={barWidth}
                                            height={Math.max(h, 2)} // Guarantee small indicator if clicks is 0
                                            rx="2"
                                            className="fill-emerald-500/20 group-hover:fill-emerald-500/70 transition-all duration-150"
                                        />
                                        
                                        {/* Hover Overlay highlight bar */}
                                        {day.clicks > 0 && (
                                            <rect
                                                x={x}
                                                y={y}
                                                width={barWidth}
                                                height={3}
                                                className="fill-emerald-400"
                                            />
                                        )}

                                        {/* Date label */}
                                        {idx % 2 === 0 && (
                                            <text
                                                x={x + barWidth / 2}
                                                y={chartHeight - 6}
                                                textAnchor="middle"
                                                fill="#52525b"
                                                className="text-[9px] font-medium"
                                            >
                                                {dateFormatted}
                                            </text>
                                        )}
                                    </g>
                                );
                            })}

                            {/* X Axis Base Line */}
                            <line 
                                x1={paddingLeft} 
                                y1={paddingTop + plotHeight} 
                                x2={chartWidth - paddingRight} 
                                y2={paddingTop + plotHeight} 
                                stroke="#3f3f46" 
                                strokeWidth="1"
                            />
                        </svg>
                    </div>
                )}
            </div>

            {/* Performance breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Top Links Card */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 className="text-base font-semibold text-white flex items-center">
                        <ArrowUpRight size={16} className="text-emerald-400 mr-2" />
                        Top Performing Links
                    </h3>

                    <div className="divide-y divide-zinc-850">
                        {links.length === 0 ? (
                            <p className="text-sm text-zinc-500 italic py-8 text-center">No links data available.</p>
                        ) : (
                            links.map((link) => (
                                <div key={link.id} className="py-3 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-zinc-200 truncate">{link.title}</p>
                                        <p className="text-xs text-zinc-500 truncate">{link.url}</p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-base font-extrabold text-white">{link.clicks ?? 0}</p>
                                        <p className="text-[10px] text-zinc-500">clicks</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Recent Clicks Card */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4 overflow-hidden">
                    <h3 className="text-base font-semibold text-white flex items-center">
                        <Globe size={16} className="text-emerald-400 mr-2" />
                        Recent Visitors Activity
                    </h3>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-800 text-zinc-500 font-semibold uppercase tracking-wider">
                                    <th className="pb-3 pr-2">Link Title</th>
                                    <th className="pb-3 px-2">Referrer</th>
                                    <th className="pb-3 px-2">Country</th>
                                    <th className="pb-3 pl-2 text-right">Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-850/50">
                                {recent_clicks.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="text-sm text-zinc-500 italic py-8 text-center">
                                            No clicks activity recorded yet.
                                        </td>
                                    </tr>
                                ) : (
                                    recent_clicks.map((click) => {
                                        const date = click.clicked_at 
                                            ? new Date(click.clicked_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                                            : 'N/A';
                                        
                                        return (
                                            <tr key={click.id} className="text-zinc-300 hover:bg-zinc-900/40">
                                                <td className="py-3 pr-2 font-medium text-white max-w-[120px] truncate" title={click.link?.title || 'Unknown'}>
                                                    {click.link?.title || 'Direct profile redirect'}
                                                </td>
                                                <td className="py-3 px-2 text-zinc-500 max-w-[120px] truncate" title={click.referrer || 'Direct / Unknown'}>
                                                    {click.referrer ? new URL(click.referrer).hostname : 'Direct'}
                                                </td>
                                                <td className="py-3 px-2 text-zinc-400 font-mono">
                                                    {click.country_code || 'US'}
                                                </td>
                                                <td className="py-3 pl-2 text-right text-zinc-500 font-mono">
                                                    {date}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
