import React, { useState, useEffect } from 'react';
import { client } from '../api/client';
import { Input } from '../components/Input';
import { Toggle } from '../components/Toggle';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { 
    Link2, 
    ArrowUp, 
    ArrowDown, 
    Trash2, 
    Edit3, 
    Check, 
    X, 
    Plus,
    ExternalLink
} from 'lucide-react';

export function Links() {
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState(null);

    // List of links
    const [links, setLinks] = useState([]);

    // Create link form state
    const [newTitle, setNewTitle] = useState('');
    const [newUrl, setNewUrl] = useState('');
    const [creating, setCreating] = useState(false);

    // Editing link states
    const [editingLinkId, setEditingLinkId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editUrl, setEditUrl] = useState('');

    const fetchLinks = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const data = await client.get('/links');
            // Sort by position ascending, then ID ascending
            const sortedLinks = (data?.links || []).sort((a, b) => {
                if (a.position !== b.position) return a.position - b.position;
                return a.id - b.id;
            });
            setLinks(sortedLinks);
        } catch (err) {
            setError(err.message || 'Failed to load links.');
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchLinks();
    }, []);

    const handleCreateLink = async (e) => {
        e.preventDefault();
        setError(null);
        setFieldErrors({});
        setCreating(true);

        try {
            // Next position is max position + 1
            const maxPosition = links.reduce((max, link) => Math.max(max, link.position), 0);
            
            await client.post('/links', {
                title: newTitle,
                url: newUrl,
                position: maxPosition + 1,
                is_active: true,
            });

            setNewTitle('');
            setNewUrl('');
            setSuccessMessage('Link created successfully.');
            await fetchLinks(true);
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            if (err.status === 422) {
                setFieldErrors(err.errors || {});
            } else {
                setError(err.message || 'Failed to create link.');
            }
        } finally {
            setCreating(false);
        }
    };

    const handleToggleActive = async (linkId, currentStatus) => {
        setError(null);
        try {
            // Optimistic UI state update
            setLinks(prev => prev.map(link => 
                link.id === linkId ? { ...link, is_active: !currentStatus } : link
            ));

            await client.patch(`/links/${linkId}`, {
                is_active: !currentStatus,
            });
        } catch (err) {
            // Rollback on error
            setLinks(prev => prev.map(link => 
                link.id === linkId ? { ...link, is_active: currentStatus } : link
            ));
            setError(err.message || 'Failed to toggle active status.');
        }
    };

    const handleDeleteLink = async (linkId) => {
        if (!confirm('Are you sure you want to delete this link?')) return;
        setError(null);
        setActionLoading(true);

        try {
            // Optimistic UI state update
            const oldLinks = [...links];
            setLinks(prev => prev.filter(link => link.id !== linkId));

            await client.delete(`/links/${linkId}`);
            setSuccessMessage('Link deleted successfully.');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            setError(err.message || 'Failed to delete link.');
            await fetchLinks(true);
        } finally {
            setActionLoading(false);
        }
    };

    const startEdit = (link) => {
        setEditingLinkId(link.id);
        setEditTitle(link.title);
        setEditUrl(link.url);
    };

    const cancelEdit = () => {
        setEditingLinkId(null);
        setEditTitle('');
        setEditUrl('');
        setFieldErrors({});
    };

    const handleSaveEdit = async (linkId) => {
        setError(null);
        setFieldErrors({});
        setActionLoading(true);

        try {
            await client.patch(`/links/${linkId}`, {
                title: editTitle,
                url: editUrl,
            });
            setEditingLinkId(null);
            setSuccessMessage('Link updated successfully.');
            await fetchLinks(true);
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            if (err.status === 422) {
                setFieldErrors(err.errors || {});
            } else {
                setError(err.message || 'Failed to update link details.');
            }
        } finally {
            setActionLoading(false);
        }
    };

    const handleMove = async (index, direction) => {
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= links.length) return;

        setError(null);
        
        // Local state swap
        const reordered = [...links];
        const temp = reordered[index];
        reordered[index] = reordered[targetIndex];
        reordered[targetIndex] = temp;

        // Map positions strictly 1, 2, 3, etc.
        const positionPayload = reordered.map((link, idx) => ({
            id: link.id,
            position: idx + 1
        }));

        // Optimistically set the local links list with their updated positions
        const optimisticallyPositioned = reordered.map((link, idx) => ({
            ...link,
            position: idx + 1
        }));
        setLinks(optimisticallyPositioned);

        try {
            await client.post('/links/reorder', {
                links: positionPayload
            });
            // Re-fetch to guarantee perfect sync with backend database position mapping
            await fetchLinks(true);
        } catch (err) {
            setError(err.message || 'Failed to save reordered positions.');
            // Re-fetch to rollback to backend state
            await fetchLinks(true);
        }
    };

    if (loading) {
        return <LoadingState message="Loading your link dashboard..." />;
    }

    return (
        <div className="space-y-8 animate-fadeIn">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">Manage Links</h1>
                <p className="mt-1 text-sm text-zinc-400">Add, customize, delete, and reorder public bio page action buttons.</p>
            </div>

            {error && <Alert type="danger" dismissible onDismiss={() => setError(null)}>{error}</Alert>}
            {successMessage && <Alert type="success">{successMessage}</Alert>}

            {/* Quick Add Form */}
            <form onSubmit={handleCreateLink} className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl space-y-4 shadow-sm">
                <h3 className="text-sm font-semibold text-white flex items-center">
                    <Plus size={16} className="text-emerald-400 mr-2" />
                    Quick Add Link
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label="Button Title"
                        id="new_title"
                        name="title"
                        type="text"
                        required
                        placeholder="My Website, Shop, Twitter, etc."
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        error={fieldErrors}
                        className="mb-0"
                    />

                    <Input
                        label="Destination URL"
                        id="new_url"
                        name="url"
                        type="url"
                        required
                        placeholder="https://example.com"
                        value={newUrl}
                        onChange={(e) => setNewUrl(e.target.value)}
                        error={fieldErrors}
                        className="mb-0"
                    />
                </div>

                <div className="flex justify-end">
                    <Button type="submit" loading={creating} className="w-full sm:w-auto">
                        Add Link Button
                    </Button>
                </div>
            </form>

            {/* Links List */}
            <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-400">Link List</h3>

                {links.length === 0 ? (
                    <EmptyState 
                        title="No links yet" 
                        description="Your public profile is currently empty. Use the quick add form above to launch your first button!"
                        icon={<Link2 size={32} />}
                    />
                ) : (
                    <div className="space-y-3">
                        {links.map((link, index) => {
                            const isEditing = editingLinkId === link.id;
                            
                            return (
                                <div 
                                    key={link.id} 
                                    className={`bg-zinc-900 border rounded-xl p-4 flex items-center gap-4 transition-all ${
                                        link.is_active 
                                            ? 'border-zinc-800/80 hover:border-zinc-700' 
                                            : 'border-zinc-850 opacity-70'
                                    }`}
                                >
                                    {/* Reorder Buttons Column */}
                                    <div className="flex flex-col items-center gap-1 shrink-0">
                                        <button
                                            type="button"
                                            disabled={index === 0 || actionLoading}
                                            onClick={() => handleMove(index, 'up')}
                                            className="p-1 rounded bg-zinc-950 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                            title="Move Up"
                                        >
                                            <ArrowUp size={14} />
                                        </button>
                                        <span className="text-[10px] font-bold font-mono text-zinc-500">{link.position}</span>
                                        <button
                                            type="button"
                                            disabled={index === links.length - 1 || actionLoading}
                                            onClick={() => handleMove(index, 'down')}
                                            className="p-1 rounded bg-zinc-950 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                            title="Move Down"
                                        >
                                            <ArrowDown size={14} />
                                        </button>
                                    </div>

                                    {/* Link Details Body Column */}
                                    <div className="flex-1 min-w-0">
                                        {isEditing ? (
                                            <div className="space-y-2">
                                                <Input
                                                    label="Title"
                                                    id={`edit_title_${link.id}`}
                                                    name="title"
                                                    value={editTitle}
                                                    onChange={(e) => setEditTitle(e.target.value)}
                                                    error={fieldErrors}
                                                    className="mb-0"
                                                />
                                                <Input
                                                    label="URL"
                                                    id={`edit_url_${link.id}`}
                                                    name="url"
                                                    value={editUrl}
                                                    onChange={(e) => setEditUrl(e.target.value)}
                                                    error={fieldErrors}
                                                    className="mb-0"
                                                />
                                                <div className="flex gap-2 pt-1">
                                                    <Button 
                                                        variant="primary" 
                                                        onClick={() => handleSaveEdit(link.id)} 
                                                        className="px-3 py-1.5 text-xs"
                                                    >
                                                        <Check size={12} className="mr-1" /> Save
                                                    </Button>
                                                    <Button 
                                                        variant="secondary" 
                                                        onClick={cancelEdit} 
                                                        className="px-3 py-1.5 text-xs"
                                                    >
                                                        <X size={12} className="mr-1" /> Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="text-sm font-bold text-white truncate">{link.title}</h4>
                                                    <a 
                                                        href={link.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-zinc-500 hover:text-zinc-400 shrink-0"
                                                    >
                                                        <ExternalLink size={12} />
                                                    </a>
                                                </div>
                                                <p className="text-xs text-zinc-500 font-mono truncate">{link.url}</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Action Buttons Column */}
                                    {!isEditing && (
                                        <div className="flex items-center gap-3 shrink-0">
                                            {/* Visibility Toggle */}
                                            <Toggle
                                                id={`link_active_${link.id}`}
                                                checked={link.is_active}
                                                onChange={() => handleToggleActive(link.id, link.is_active)}
                                                disabled={actionLoading}
                                            />
                                            
                                            {/* Edit details */}
                                            <button
                                                type="button"
                                                onClick={() => startEdit(link)}
                                                disabled={actionLoading}
                                                className="p-2 rounded bg-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700 cursor-pointer transition-colors"
                                                title="Edit Link"
                                            >
                                                <Edit3 size={16} />
                                            </button>

                                            {/* Delete link */}
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteLink(link.id)}
                                                disabled={actionLoading}
                                                className="p-2 rounded bg-zinc-800 text-zinc-400 hover:text-red-400 hover:bg-zinc-700 cursor-pointer transition-colors"
                                                title="Delete Link"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
