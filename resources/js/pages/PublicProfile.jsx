import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { client } from '../api/client';
import { LoadingState } from '../components/LoadingState';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

export function PublicProfile() {
    const { slug } = useParams();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [profile, setProfile] = useState(null);
    const [links, setLinks] = useState([]);

    const fetchPublicProfile = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await client.get(`/p/${slug}`);
            if (data?.profile) {
                setProfile(data.profile);
                // Sort links by position ascending
                setLinks((data.links || []).sort((a, b) => a.position - b.position));
            } else {
                setError('Profile not found.');
            }
        } catch (err) {
            setError(err.message || 'Profile not found or is currently inactive.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (slug) {
            fetchPublicProfile();
        }
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-100">
                <LoadingState message="Resolving bio-link profile..." />
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 text-center">
                <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-red-500/5 to-transparent pointer-events-none" />
                    
                    <div className="w-16 h-16 mx-auto rounded-full bg-red-950/30 flex items-center justify-center border border-red-500/20">
                        <ShieldAlert size={28} className="text-red-400" />
                    </div>
                    
                    <div className="space-y-2">
                        <h2 className="text-xl font-bold text-white">Profile Unavailable</h2>
                        <p className="text-sm text-zinc-400 leading-relaxed">
                            The profile page <span className="font-mono text-emerald-400">@{slug}</span> is either inactive or does not exist.
                        </p>
                    </div>

                    <div className="pt-4 border-t border-zinc-800">
                        <Link 
                            to="/login" 
                            className="inline-flex items-center justify-center text-xs font-semibold px-4 py-2 bg-zinc-850 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
                        >
                            <ArrowLeft size={12} className="mr-2" />
                            Return to Move2Bio Login
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center py-16 px-6 relative overflow-hidden">
            {/* Visual background gradient orb */}
            <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-emerald-500/5 rounded-full filter blur-[80px] pointer-events-none" />

            <div className="max-w-lg w-full space-y-8 flex flex-col items-center text-center z-10">
                {/* Header Profile card */}
                <div className="space-y-4 flex flex-col items-center">
                    {/* Avatar */}
                    <div className="w-24 h-24 rounded-full border-2 border-emerald-500/20 bg-zinc-900 overflow-hidden flex items-center justify-center text-zinc-500 text-3xl font-bold shadow-xl shrink-0">
                        {profile.avatar_url ? (
                            <img 
                                src={profile.avatar_url} 
                                alt={profile.display_name} 
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                }}
                            />
                        ) : null}
                        <span>{profile.display_name?.slice(0, 2).toUpperCase() || 'M2'}</span>
                    </div>

                    {/* Meta info */}
                    <div className="space-y-1.5">
                        <h1 className="text-xl font-bold text-white tracking-tight">{profile.display_name}</h1>
                        <p className="text-xs text-zinc-500 font-semibold font-mono">@{profile.slug}</p>
                    </div>

                    {/* Bio details */}
                    {profile.bio && (
                        <p className="text-sm text-zinc-350 max-w-sm leading-relaxed whitespace-pre-wrap">
                            {profile.bio}
                        </p>
                    )}
                </div>

                {/* Links Container */}
                <div className="w-full space-y-4 pt-4">
                    {links.length === 0 ? (
                        <p className="text-sm text-zinc-650 italic py-8">No links are currently configured for display.</p>
                    ) : (
                        links.map((link) => {
                            // Tracked redirects point to /api/v1/l/{id}
                            const redirectUrl = `/api/v1/l/${link.id}`;
                            
                            return (
                                <a
                                    key={link.id}
                                    href={redirectUrl}
                                    className="block w-full py-4 px-6 rounded-xl bg-zinc-900 border border-zinc-850 hover:bg-zinc-850 hover:border-zinc-750 transition-all font-semibold text-sm text-zinc-200 text-center hover:scale-[1.01] active:scale-[0.99] shadow-md relative overflow-hidden group cursor-pointer"
                                >
                                    {/* Hover overlay highlights */}
                                    <div className="absolute inset-y-0 left-0 w-1 bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    {link.title}
                                </a>
                            );
                        })
                    )}
                </div>

                {/* Footer Brand watermark */}
                <div className="pt-12 pb-4">
                    <Link 
                        to="/login" 
                        className="inline-flex items-center space-x-1.5 text-xs text-zinc-600 hover:text-zinc-500 transition-colors"
                    >
                        <span>Powered by</span>
                        <span className="font-extrabold text-zinc-500 tracking-tight">Move2Bio</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
