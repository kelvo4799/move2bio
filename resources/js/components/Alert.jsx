import React from 'react';
import { clsx } from 'clsx';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export function Alert({
    children,
    type = 'info',
    dismissible = false,
    onDismiss,
    className = '',
}) {
    const styles = {
        success: 'bg-emerald-950/40 border-emerald-500/50 text-emerald-400',
        danger: 'bg-red-950/40 border-red-500/50 text-red-400',
        info: 'bg-zinc-900 border-zinc-800 text-zinc-300',
        warning: 'bg-amber-950/40 border-amber-500/50 text-amber-400',
    };

    const icons = {
        success: <CheckCircle size={18} className="flex-shrink-0" />,
        danger: <AlertCircle size={18} className="flex-shrink-0" />,
        info: <Info size={18} className="flex-shrink-0" />,
        warning: <AlertCircle size={18} className="flex-shrink-0" />,
    };

    return (
        <div
            className={clsx(
                'flex items-start space-x-3 p-4 border rounded-lg text-sm transition-all',
                styles[type],
                className
            )}
            role="alert"
        >
            {icons[type]}
            <div className="flex-1 font-medium">{children}</div>
            {dismissible && onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    className="p-0.5 rounded-md hover:bg-white/10 text-current cursor-pointer transition-colors"
                    aria-label="Dismiss"
                >
                    <X size={16} />
                </button>
            )}
        </div>
    );
}
