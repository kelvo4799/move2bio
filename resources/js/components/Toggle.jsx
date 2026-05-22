import React from 'react';
import { clsx } from 'clsx';

export function Toggle({
    label,
    id,
    checked,
    onChange,
    disabled = false,
    className = '',
}) {
    return (
        <div className={clsx('flex items-center space-x-3', className)}>
            <button
                type="button"
                id={id}
                role="switch"
                aria-checked={checked}
                disabled={disabled}
                onClick={() => !disabled && onChange(!checked)}
                className={clsx(
                    'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed',
                    checked ? 'bg-emerald-500' : 'bg-zinc-700'
                )}
            >
                <span
                    aria-hidden="true"
                    className={clsx(
                        'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-zinc-950 shadow ring-0 transition duration-200 ease-in-out',
                        checked ? 'translate-x-5' : 'translate-x-0'
                    )}
                />
            </button>
            {label && (
                <label 
                    htmlFor={id} 
                    onClick={() => !disabled && onChange(!checked)}
                    className="text-sm font-medium text-zinc-300 cursor-pointer select-none"
                >
                    {label}
                </label>
            )}
        </div>
    );
}
