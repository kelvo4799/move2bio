import React from 'react';

export function LoadingState({ message = 'Loading...' }) {
    return (
        <div className="flex flex-col items-center justify-center p-8 space-y-4">
            <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-4 border-zinc-800"></div>
                <div className="absolute inset-0 rounded-full border-4 border-t-emerald-500 animate-spin"></div>
            </div>
            <p className="text-zinc-400 text-sm font-medium animate-pulse">{message}</p>
        </div>
    );
}
