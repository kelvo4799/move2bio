import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { ShieldAlert } from 'lucide-react';

export function NotFound() {
    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none" />
                
                <div className="w-16 h-16 mx-auto rounded-full bg-zinc-800/80 flex items-center justify-center border border-zinc-700">
                    <ShieldAlert size={28} className="text-emerald-400" />
                </div>
                
                <div className="space-y-2">
                    <h2 className="text-xl font-bold text-white">Page Not Found</h2>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                        The screen or profile page you are searching for does not exist or has been relocated.
                    </p>
                </div>

                <div className="pt-4 border-t border-zinc-800">
                    <Link to="/dashboard" className="inline-block w-full">
                        <Button variant="primary" className="w-full">
                            Return to Dashboard
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
