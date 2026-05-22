import React, { useState } from 'react';
import { clsx } from 'clsx';
import { FieldError } from './FieldError';
import { Eye, EyeOff } from 'lucide-react';

export function Input({
    label,
    id,
    name,
    type = 'text',
    error,
    hint,
    required = false,
    autocomplete,
    className = '',
    ...props
}) {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword && showPassword ? 'text' : type;

    return (
        <div className={clsx('flex flex-col w-full mb-4', className)}>
            {label && (
                <label 
                    htmlFor={id} 
                    className="mb-1 text-sm font-medium text-zinc-300 flex items-center justify-between"
                >
                    <span>
                        {label}
                        {required && <span className="text-red-500 ml-1" title="Required">*</span>}
                    </span>
                    {hint && <span className="text-xs text-zinc-500 font-normal">{hint}</span>}
                </label>
            )}

            <div className="relative">
                <input
                    type={inputType}
                    id={id}
                    name={name}
                    required={required}
                    autoComplete={autocomplete}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className={clsx(
                        'w-full bg-zinc-900 border text-white text-sm rounded-lg p-2.5 outline-none transition-all placeholder-zinc-600',
                        error 
                            ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                            : 'border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500',
                        isPassword ? 'pr-10' : ''
                    )}
                    {...props}
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-200 cursor-pointer"
                        title={showPassword ? 'Hide password' : 'Show password'}
                        tabIndex="-1"
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}
            </div>

            <FieldError errors={error} field={name || id} />
        </div>
    );
}
