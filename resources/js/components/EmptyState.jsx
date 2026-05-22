import React from 'react';
import { Button } from './Button';

export function EmptyState({
    title,
    description,
    icon,
    actionLabel,
    onAction,
}) {
    return (
        <div className="flex flex-col items-center justify-center p-8 text-center bg-zinc-900 border border-zinc-800 rounded-xl space-y-4">
            {icon && <div className="text-zinc-600 bg-zinc-800/50 p-4 rounded-full">{icon}</div>}
            <div className="space-y-1">
                <h3 className="text-base font-semibold text-zinc-200">{title}</h3>
                <p className="text-sm text-zinc-500 max-w-sm">{description}</p>
            </div>
            {actionLabel && onAction && (
                <Button variant="secondary" onClick={onAction}>
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
