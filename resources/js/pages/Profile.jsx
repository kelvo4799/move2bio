import React, { useState, useEffect } from 'react';
import { client } from '../api/client';
import { useAuth } from '../auth/AuthProvider';
import { Input } from '../components/Input';
import { Textarea } from '../components/Textarea';
import { Toggle } from '../components/Toggle';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { LoadingState } from '../components/LoadingState';
import { Globe, ShieldAlert, Sparkles } from 'lucide-react';

export function Profile() {
    const { refreshUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState(null);

    // Profile form states
    const [slug, setSlug] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [bio, setBio] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [isActive, setIsActive] = useState(true);

    const fetchProfile = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await client.get('/profile');
            if (data?.profile) {
                setSlug(data.profile.slug || '');
                setDisplayName(data.profile.display_name || '');
                setBio(data.profile.bio || '');
                setAvatarUrl(data.profile.avatar_url || '');
                setIsActive(!!data.profile.is_active);
            }
        } catch (err) {
            setError(err.message || 'Failed to fetch profile details.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setFieldErrors({});
        setSaving(true);

        try {
            await client.put('/profile', {
                slug,
                display_name: displayName,
                bio: bio || null,
                avatar_url: avatarUrl || null,
                is_active: isActive,
            });
            setSuccessMessage('Profile settings saved successfully.');
            // Refresh user details context
            await refreshUser().catch(() => {});
        } catch (err) {
            if (err.status === 422) {
                setFieldErrors(err.errors || {});
                setError(err.message || 'Validation failed. Please verify inputs.');
            } else {
                setError(err.message || 'Failed to save profile settings.');
            }
        } finally {
            setSaving(false);
        }
    };

    const publicUrl = `${window.location.origin}/p/${slug}`;

    if (loading) {
        return <LoadingState message="Loading your profile editor..." />;
    }

    return (
        <div className="space-y-8 animate-fadeIn">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">Customize Profile</h1>
                <p className="mt-1 text-sm text-zinc-400">Design your landing page identity, biography, and visibility settings.</p>
            </div>

            {error && <Alert type="danger">{error}</Alert>}
            {successMessage && <Alert type="success">{successMessage}</Alert>}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Form Section */}
                <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-sm">
                    <h3 className="text-base font-semibold text-white border-b border-zinc-800 pb-3">Identity Details</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label="Profile Slug"
                            id="slug"
                            name="slug"
                            type="text"
                            required
                            hint="Your public bio url path"
                            placeholder="my-name"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            error={fieldErrors}
                        />

                        <Input
                            label="Display Name"
                            id="display_name"
                            name="display_name"
                            type="text"
                            required
                            hint="Name shown at top of bio"
                            placeholder="Ada Lovelace"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            error={fieldErrors}
                        />
                    </div>

                    <Input
                        label="Avatar Image URL"
                        id="avatar_url"
                        name="avatar_url"
                        type="url"
                        placeholder="https://example.com/avatar.jpg"
                        value={avatarUrl}
                        onChange={(e) => setAvatarUrl(e.target.value)}
                        error={fieldErrors}
                        hint="HTTPS direct link to an image file"
                    />

                    <Textarea
                        label="Bio / Description"
                        id="bio"
                        name="bio"
                        maxLength={240}
                        placeholder="Tell the world about yourself..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        error={fieldErrors}
                        hint="Brief profile summary"
                    />

                    <div className="border-t border-zinc-800 pt-5 flex items-center justify-between">
                        <Toggle
                            label="Show Profile Publicly"
                            id="is_active"
                            checked={isActive}
                            onChange={setIsActive}
                        />
                        
                        <Button type="submit" loading={saving}>
                            Save Identity Settings
                        </Button>
                    </div>
                </form>

                {/* Preview Section */}
                <div className="space-y-4 lg:sticky lg:top-8">
                    <h3 className="text-sm font-semibold text-zinc-400 flex items-center">
                        <Sparkles size={16} className="text-emerald-400 mr-2" />
                        Live Profile Preview
                    </h3>

                    {/* Preview Card */}
                    <div className="border border-zinc-800 rounded-3xl bg-zinc-900/60 p-6 flex flex-col items-center text-center space-y-4 relative overflow-hidden min-h-[320px] justify-center backdrop-blur-xl">
                        {/* Background pattern */}
                        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none" />

                        {/* Avatar */}
                        <div className="relative w-24 h-24 rounded-full border-2 border-emerald-500/20 bg-zinc-800/80 overflow-hidden flex items-center justify-center text-zinc-600 text-3xl font-bold shrink-0">
                            {avatarUrl ? (
                                <img 
                                    src={avatarUrl} 
                                    alt={displayName || 'Preview'} 
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                    }}
                                />
                            ) : null}
                            <span className="select-none">{displayName ? displayName.slice(0, 2).toUpperCase() : '?'}</span>
                        </div>

                        {/* Text details */}
                        <div className="space-y-1.5 max-w-xs z-10">
                            <h4 className="text-lg font-bold text-white truncate">{displayName || 'Your Name'}</h4>
                            <p className="text-xs text-zinc-500 font-mono">@{slug || 'slug'}</p>
                            <p className="text-sm text-zinc-400 line-clamp-3 leading-relaxed mt-2 whitespace-pre-wrap">
                                {bio || 'Write a bio on the left to see it update here in real time.'}
                            </p>
                        </div>

                        {/* Status pill overlay */}
                        <div className="absolute top-4 right-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${
                                isActive 
                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                                    : 'bg-zinc-800/60 border-zinc-800 text-zinc-500'
                            }`}>
                                {isActive ? 'Live' : 'Hidden'}
                            </span>
                        </div>
                    </div>

                    {/* URL Link Action */}
                    <div className="p-4 bg-zinc-900 border border-zinc-850 rounded-2xl flex items-center justify-between">
                        <div className="min-w-0">
                            <p className="text-xs text-zinc-500">Bio page address</p>
                            <p className="text-sm font-semibold text-white truncate">{publicUrl}</p>
                        </div>
                        <a 
                            href={publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg cursor-pointer shrink-0 transition-colors"
                            title="Open public profile"
                        >
                            <Globe size={16} />
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
