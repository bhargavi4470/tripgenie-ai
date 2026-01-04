import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const ResetPassword: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [token, setToken] = useState('');
    const [email, setEmail] = useState('');

    useEffect(() => {
        const tokenParam = searchParams.get('token');
        const emailParam = searchParams.get('email');

        if (tokenParam && emailParam) {
            setToken(tokenParam);
            setEmail(emailParam);
        } else {
            setError("Invalid or missing reset link.");
        }
    }, [searchParams]);

    const validatePassword = (pass: string) => {
        const minLength = 6;
        const hasCapital = /[A-Z]/.test(pass);
        const hasNumber = /[0-9]/.test(pass);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
        return pass.length >= minLength && hasCapital && hasNumber && hasSpecial;
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (!validatePassword(newPassword)) {
            setError("Password must be 6-38 chars, with 1 uppercase, 1 number, and 1 special char.");
            return;
        }

        setLoading(true);
        try {
            const { confirmPasswordReset } = await import('../services/auth');
            await confirmPasswordReset(email, token, newPassword);
            setMessage("Password reset successfully! Redirecting to login...");
            setTimeout(() => navigate('/login'), 3000);
        } catch (err: any) {
            setError(err.message || "Failed to reset password.");
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="h-full w-full flex items-center justify-center p-6 font-['Inter']">
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-8 rounded-2xl text-center max-w-md">
                    <h3 className="text-xl font-bold mb-2">Invalid Link</h3>
                    <p>The password reset link is invalid or expired.</p>
                    <button onClick={() => navigate('/login')} className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full text-white text-sm font-bold transition-all">Go to Login</button>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full w-full flex items-center justify-center p-6 animate-in fade-in zoom-in duration-700 font-['Inter']">
            <div className="max-w-md w-full bg-white/5 backdrop-blur-3xl rounded-[3rem] shadow-2xl p-10 md:p-14 border border-white/10">
                <div className="flex flex-col items-center text-center mb-10">
                    <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center text-white text-2xl shadow-xl shadow-orange-500/20 mb-6">🔑</div>
                    <h2 className="text-3xl font-black text-white tracking-tighter mb-2">Reset Password</h2>
                    <p className="text-white/40 font-medium text-sm">Create a new secure password for {email}</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl mb-6 text-sm font-bold text-center">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-2xl mb-6 text-sm font-bold text-center">
                        {message}
                    </div>
                )}

                <form onSubmit={handleReset} className="space-y-6">
                    <div className="space-y-3">
                        <label className="block text-[11px] font-black text-orange-400 uppercase tracking-[0.3em] pl-2">New Password</label>
                        <input
                            type="password"
                            required
                            className="w-full bg-white/5 border-2 border-white/5 rounded-2xl px-6 py-4 text-white font-bold outline-none focus:border-orange-500/50 transition-all placeholder:text-white/10"
                            placeholder="••••••••"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                    </div>
                    <div className="space-y-3">
                        <label className="block text-[11px] font-black text-orange-400 uppercase tracking-[0.3em] pl-2">Confirm Password</label>
                        <input
                            type="password"
                            required
                            className="w-full bg-white/5 border-2 border-white/5 rounded-2xl px-6 py-4 text-white font-bold outline-none focus:border-orange-500/50 transition-all placeholder:text-white/10"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !!message}
                        className="w-full bg-orange-500 text-white py-5 rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] hover:bg-orange-600 transition-all shadow-2xl shadow-orange-500/30 active:scale-[0.98] disabled:opacity-30 mt-6"
                    >
                        {loading ? 'Updating...' : 'Set New Password'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;
