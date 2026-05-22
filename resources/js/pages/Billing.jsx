import React, { useState, useEffect } from 'react';
import { client } from '../api/client';
import { LoadingState } from '../components/LoadingState';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { 
    CreditCard, 
    CheckCircle2, 
    Clock, 
    Coins, 
    ExternalLink, 
    RefreshCw, 
    ShieldCheck 
} from 'lucide-react';

export function Billing() {
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    // Subscriptions data
    const [plans, setPlans] = useState([]);
    const [gateways, setGateways] = useState([]);
    const [subscription, setSubscription] = useState(null);

    // Checkout flow states
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [selectedGateway, setSelectedGateway] = useState('paystack');
    const [pendingPayment, setPendingPayment] = useState(() => {
        const stored = localStorage.getItem('move2bio_pending_payment');
        try {
            return stored ? JSON.parse(stored) : null;
        } catch (e) {
            return null;
        }
    });

    const fetchBillingData = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const [plansRes, subRes] = await Promise.all([
                client.get('/subscription/plans'),
                client.get('/subscription')
            ]);
            setPlans(plansRes?.plans || []);
            setGateways(plansRes?.gateways || ['paystack', 'crypto']);
            setSubscription(subRes?.subscription || null);
        } catch (err) {
            setError(err.message || 'Failed to retrieve billing parameters.');
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchBillingData();
    }, []);

    const handleCreateCheckout = async (planKey) => {
        setError(null);
        setSuccessMessage(null);
        setActionLoading(true);

        try {
            const response = await client.post('/subscription/checkout', {
                plan: planKey,
                gateway: selectedGateway
            });
            
            if (response?.payment) {
                setPendingPayment(response.payment);
                localStorage.setItem('move2bio_pending_payment', JSON.stringify(response.payment));
                setSuccessMessage('Checkout created. Please complete payment using the link below.');
                
                // Open checkout URL in a new window automatically for quick access
                if (response.payment.checkout_url) {
                    window.open(response.payment.checkout_url, '_blank', 'noopener,noreferrer');
                }
            }
        } catch (err) {
            setError(err.message || 'Failed to initiate plan checkout.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleVerifyPayment = async () => {
        if (!pendingPayment) return;
        
        setError(null);
        setSuccessMessage(null);
        setActionLoading(true);

        try {
            const response = await client.post(`/payments/${pendingPayment.id}/verify`);
            
            if (response?.payment && response.payment.status === 'paid') {
                setSuccessMessage('Payment verified successfully! Your subscription is now active.');
                setPendingPayment(null);
                localStorage.removeItem('move2bio_pending_payment');
                // Refresh billing and subscription details
                await fetchBillingData(true);
            } else {
                setError(`Verification response: Status is still "${response?.payment?.status || 'pending'}". Please complete checkout first.`);
            }
        } catch (err) {
            setError(err.message || 'Failed to verify payment status.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancelCheckout = () => {
        setPendingPayment(null);
        localStorage.removeItem('move2bio_pending_payment');
        setError(null);
        setSuccessMessage('Checkout cancelled.');
        setTimeout(() => setSuccessMessage(null), 3000);
    };

    if (loading) {
        return <LoadingState message="Fetching pricing tiers and status..." />;
    }

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">Billing & Subscriptions</h1>
                    <p className="mt-1 text-sm text-zinc-400">Upgrade your workspace to Pro for custom branding and detailed analytics.</p>
                </div>
                
                <Button variant="secondary" onClick={() => fetchBillingData()} className="flex items-center shrink-0">
                    <RefreshCw size={14} className="mr-2" />
                    Sync Subscription
                </Button>
            </div>

            {error && <Alert type="danger" dismissible onDismiss={() => setError(null)}>{error}</Alert>}
            {successMessage && <Alert type="success">{successMessage}</Alert>}

            {/* Top Section: Current Subscription Status */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-sm">
                <h3 className="text-base font-semibold text-white mb-4 flex items-center">
                    <CreditCard size={18} className="text-emerald-400 mr-2" />
                    Subscription Overview
                </h3>

                {subscription ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                        <div className="space-y-1">
                            <span className="text-zinc-500 block">Current Plan</span>
                            <span className="text-base font-extrabold text-white capitalize">{subscription.plan_key} Tier</span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-zinc-500 block">Gateway Provider</span>
                            <span className="text-base font-medium text-zinc-200 capitalize">{subscription.gateway}</span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-zinc-500 block">Status</span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                {subscription.status}
                            </span>
                        </div>
                        <div className="space-y-1">
                            <span className="text-zinc-500 block">Renewal / Ends At</span>
                            <span className="text-base font-medium text-zinc-200">
                                {subscription.renews_at 
                                    ? new Date(subscription.renews_at).toLocaleDateString() 
                                    : 'Lifetime / Non-renewing'}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <p className="text-sm text-zinc-400 font-medium">Your workspace is currently on the free trial.</p>
                            <p className="text-xs text-zinc-500">Subscribe below to access premium configurations, customized branding, and custom domains.</p>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
                            Starter Mode
                        </span>
                    </div>
                )}
            </div>

            {/* Pending Checkout Alert panel */}
            {pendingPayment && (
                <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-6 space-y-4">
                    <div className="flex items-start gap-3">
                        <Clock className="text-amber-400 mt-0.5 shrink-0" size={20} />
                        <div className="space-y-1 flex-1">
                            <h4 className="text-sm font-bold text-white">Pending Checkout Found</h4>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                You initiated a checkout for the <span className="text-amber-400 font-semibold uppercase">{pendingPayment.plan_key || 'Pro'}</span> plan 
                                using <span className="text-zinc-200 capitalize">{pendingPayment.gateway}</span>. 
                                Total amount: <span className="text-zinc-200 font-mono">${(pendingPayment.amount / 100).toFixed(2)}</span>.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-zinc-800/80 pt-4">
                        {pendingPayment.checkout_url && (
                            <a 
                                href={pendingPayment.checkout_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center font-medium rounded-lg text-sm px-4 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-semibold cursor-pointer transition-colors"
                            >
                                Open Gateway Checkout
                                <ExternalLink size={14} className="ml-1.5" />
                            </a>
                        )}
                        
                        <Button 
                            variant="primary" 
                            onClick={handleVerifyPayment} 
                            loading={actionLoading}
                            className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold"
                        >
                            Verify Payment Completed
                        </Button>

                        <Button 
                            variant="ghost" 
                            onClick={handleCancelCheckout} 
                            disabled={actionLoading}
                        >
                            Cancel Checkout
                        </Button>
                    </div>
                </div>
            )}

            {/* Pricing Section */}
            {!pendingPayment && (
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                        <h3 className="text-base font-semibold text-white">Available Upgrade Plans</h3>
                        
                        {/* Gateway selector toggle */}
                        <div className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
                            {gateways.map(g => (
                                <button
                                    key={g}
                                    type="button"
                                    onClick={() => setSelectedGateway(g)}
                                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize cursor-pointer transition-all ${
                                        selectedGateway === g 
                                            ? 'bg-zinc-800 text-white' 
                                            : 'text-zinc-500 hover:text-zinc-300'
                                    }`}
                                >
                                    {g === 'crypto' ? <Coins className="inline-block w-3.5 h-3.5 mr-1" /> : null}
                                    {g}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                        {plans.map((plan) => {
                            const isCurrent = subscription?.plan_key === plan.key;
                            
                            return (
                                <div 
                                    key={plan.key} 
                                    className={`bg-zinc-900 border rounded-2xl p-6 flex flex-col justify-between space-y-6 relative overflow-hidden transition-all ${
                                        isCurrent 
                                            ? 'border-emerald-500/50 shadow-md ring-1 ring-emerald-500/20' 
                                            : 'border-zinc-800 hover:border-zinc-700'
                                    }`}
                                >
                                    {isCurrent && (
                                        <div className="absolute top-0 right-0 bg-emerald-500 text-zinc-950 font-bold text-[10px] uppercase tracking-wider px-3 py-1 rounded-bl-lg">
                                            Current Tier
                                        </div>
                                    )}

                                    <div className="space-y-4">
                                        <div className="space-y-1">
                                            <h4 className="text-lg font-bold text-white">{plan.name}</h4>
                                            <p className="text-sm text-zinc-500">{plan.description}</p>
                                        </div>

                                        <div className="flex items-baseline text-white">
                                            <span className="text-3xl font-extrabold tracking-tight">${(plan.amount / 100).toFixed(2)}</span>
                                            <span className="ml-1.5 text-xs font-medium text-zinc-500 uppercase">/{plan.interval}</span>
                                        </div>

                                        <ul className="space-y-2.5 text-xs text-zinc-300 border-t border-zinc-850 pt-4">
                                            {plan.features.map((feature, idx) => (
                                                <li key={idx} className="flex items-center">
                                                    <CheckCircle2 size={14} className="text-emerald-400 mr-2 shrink-0" />
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <Button
                                        onClick={() => handleCreateCheckout(plan.key)}
                                        disabled={isCurrent || actionLoading}
                                        loading={selectedPlan === plan.key && actionLoading}
                                        variant={isCurrent ? 'secondary' : 'primary'}
                                        className="w-full mt-4"
                                    >
                                        {isCurrent ? 'Active Subscription' : `Upgrade to ${plan.name}`}
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
