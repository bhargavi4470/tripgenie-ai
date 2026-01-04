
import React from 'react';

interface SocialAuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (email: string) => void;
    provider: 'google' | 'microsoft';
}

const SocialAuthModal: React.FC<SocialAuthModalProps> = ({ isOpen, onClose, onSelect, provider }) => {
    if (!isOpen) return null;

    const accounts = provider === 'google'
        ? ['trip_lover@gmail.com', 'explorer.one@gmail.com', 'Use another account']
        : ['traveler@outlook.com', 'live_user@hotmail.com', 'Use another account'];

    const providerName = provider === 'google' ? 'Google' : 'Microsoft';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-[#1a1a1a] border border-white/10 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300 relative">
                <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

                <div className="p-6 border-b border-white/5 flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                            {provider === 'google' ? (
                                <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                            ) : (
                                <svg className="w-5 h-5" viewBox="0 0 23 23" xmlns="http://www.w3.org/2000/svg">
                                    <path fill="#f35325" d="M1 1h10v10H1z" />
                                    <path fill="#81bc06" d="M12 1h10v10H12z" />
                                    <path fill="#05a6f0" d="M1 12h10v10H1z" />
                                    <path fill="#ffba08" d="M12 12h10v10H12z" />
                                </svg>
                            )}
                        </div>
                        <h3 className="text-white font-bold text-lg">Sign in with {providerName}</h3>
                    </div>
                    <button onClick={onClose} className="text-white/30 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="p-4 relative z-10">
                    <p className="text-white/40 text-xs px-4 py-2 uppercase tracking-widest font-bold mb-2">Choose an account</p>
                    <div className="space-y-2">
                        {accounts.map((acc, i) => (
                            <button
                                key={i}
                                onClick={() => {
                                    if (acc === 'Use another account') {
                                        const custom = window.prompt("Enter email address (Mock):");
                                        if (custom) onSelect(custom);
                                    } else {
                                        onSelect(acc);
                                    }
                                }}
                                className="w-full text-left px-4 py-4 hover:bg-white/5 rounded-2xl flex items-center gap-4 transition-all border border-transparent hover:border-white/5 group"
                            >
                                {acc === 'Use another account' ? (
                                    <div className="w-10 h-10 rounded-full bg-white/5 text-white/50 flex items-center justify-center group-hover:bg-white/10 group-hover:text-white transition-colors">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                    </div>
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center text-sm font-black border border-orange-500/20 shadow-lg shadow-orange-500/10">
                                        {acc[0].toUpperCase()}
                                    </div>
                                )}

                                <div>
                                    <p className="text-sm font-bold text-white group-hover:text-orange-100 transition-colors">{acc}</p>
                                    {acc !== 'Use another account' && <p className="text-[10px] text-white/30 mt-0.5">Signed out</p>}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="p-5 bg-white/5 text-center border-t border-white/5 relative z-10">
                    <p className="text-[10px] text-white/30 font-medium leading-relaxed max-w-[250px] mx-auto">To continue, Google will share your name, email address, and profile picture with TripGenie AI.</p>
                </div>
            </div>
        </div>
    );
};

export default SocialAuthModal;
