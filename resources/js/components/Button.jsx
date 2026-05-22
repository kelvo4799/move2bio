import React from 'react';
import { clsx } from 'clsx';

export function Button({
    children,
    type = 'button',
    variant = 'primary',
    loading = false,
    disabled = false,
    className = '',
    ...props
}) {
    const baseStyle = 'inline-flex items-center justify-center font-medium rounded-lg text-sm px-4 py-2.5 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';
    
    const variants = {
        primary: 'bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold focus:ring-emerald-500',
        secondary: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 focus:ring-zinc-500',
        danger: 'bg-red-500 hover:bg-red-600 text-white font-semibold focus:ring-red-500',
        ghost: 'bg-transparent hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 focus:ring-zinc-600',
    };

    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={clsx(baseStyle, variants[variant], className)}
            {...props}
        >
            {loading && (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            )}
            {children}
        </button>
    );
}
