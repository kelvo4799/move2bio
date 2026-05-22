import React from 'react';
import { clsx } from 'clsx';
import { FieldError } from './FieldError';

export function Textarea({
    label,
    id,
    name,
    error,
    hint,
    required = false,
    rows = 3,
    maxLength,
    value = '',
    className = '',
    ...props
}) {
    return (
        <div className={clsx('flex flex-col w-full mb-4', className)}>
            {label && (
                <label 
                    htmlFor={id} 
                    className="mb-1 text-sm font-medium text-zinc-300 flex items-center justify-between"
                >
                    <span>
                        {label}
                        {required && <span className="text-red-500 ml-1">*</span>}
                    </span>
                    <div className="flex items-center space-x-2">
                        {hint && <span className="text-xs text-zinc-500 font-normal">{hint}</span>}
                        {maxLength && (
                            <span className="text-xs text-zinc-500 font-normal">
                                {value.length}/{maxLength}
                            </span>
                        )}
                    </div>
                </label>
            )}

            <textarea
                id={id}
                name={name}
                required={required}
                rows={rows}
                maxLength={maxLength}
                value={value}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                className={clsx(
                    'w-full bg-zinc-900 border text-white text-sm rounded-lg p-2.5 outline-none transition-all placeholder-zinc-600 resize-y',
                    error 
                        ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                        : 'border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                )}
                {...props}
            />

            <FieldError errors={error} field={name || id} />
        </div>
    );
}
