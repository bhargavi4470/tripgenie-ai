import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { updateProfile, updatePassword, deleteAccount, signOut } from '../services/auth';
import { useNavigate } from 'react-router-dom';

interface ProfileSettingsProps {
    isOpen: boolean;
    onClose: () => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');

    // Password State
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        if (user) {
            setDisplayName(user.displayName || user.email.split('@')[0]);
            setEmail(user.email);
        }
    }, [user, isOpen]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && user) {
            const file = e.target.files[0];
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                setMessage({ type: 'error', text: 'Image size should be less than 2MB' });
                return;
            }

            setLoading(true);
            const reader = new FileReader();
            reader.onloadend = async () => {
                try {
                    const photoURL = reader.result as string;
                    await updateProfile(user.email, { photoURL });
                    setMessage({ type: 'success', text: 'Profile picture updated!' });
                    setTimeout(() => window.location.reload(), 1000);
                } catch (err: any) {
                    setMessage({ type: 'error', text: 'Failed to upload image' });
                } finally {
                    setLoading(false);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveProfile = async () => {
        if (!user) return;
        setLoading(true);
        setMessage(null);
        try {
            await updateProfile(user.email, { displayName });
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
            setTimeout(() => window.location.reload(), 1000);
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message || 'Failed to update profile' });
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (!user) return;
        if (newPassword !== confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }
        if (newPassword.length < 6) {
            setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
            return;
        }

        setLoading(true);
        setMessage(null);
        try {
            await updatePassword(user.email, currentPassword, newPassword);
            setMessage({ type: 'success', text: 'Password changed successfully!' });
            setNewPassword('');
            setConfirmPassword('');
            setCurrentPassword('');
            setIsChangingPassword(false);
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message || 'Failed to change password' });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!user) return;
        if (!window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) return;

        setLoading(true);
        try {
            await deleteAccount(user.email);
            onClose();
            navigate('/login');
        } catch (err: any) {
            setMessage({ type: 'error', text: err.message || 'Failed to delete account' });
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative w-full max-w-2xl bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col md:flex-row">

                {/* Sidebar / Header Area */}
                <div className="bg-white/5 p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/10 md:w-1/3">
                    <div className="relative group">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-orange-400 to-purple-600 p-1 mb-4 shadow-xl">
                            <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden relative">
                                {user?.photoURL ? (
                                    <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-4xl">👤</span>
                                )}
                            </div>
                        </div>

                        <label className="absolute bottom-4 right-0 bg-orange-500 rounded-full p-2 cursor-pointer shadow-lg hover:bg-orange-600 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                        </label>
                    </div>
                    <h2 className="text-xl font-bold text-white text-center break-all">{displayName}</h2>
                    <p className="text-white/40 text-xs mt-1">{email}</p>
                </div>

                {/* Content Area */}
                <div className="p-8 flex-1 space-y-8 max-h-[70vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2">
                            ⚙️ Profile Settings
                        </h3>
                        <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>

                    {message && (
                        <div className={`p-4 rounded-xl text-sm font-bold ${message.type === 'success' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                            {message.text}
                        </div>
                    )}

                    {/* Edit Profile Form */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2">Full Name</label>
                            <input
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-orange-500 outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                disabled
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/50 cursor-not-allowed"
                            />
                        </div>
                        <button
                            onClick={handleSaveProfile}
                            disabled={loading}
                            className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                        >
                            Update Profile
                        </button>
                    </div>

                    <div className="h-px bg-white/10 my-6"></div>

                    {/* Change Password */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">🔒 Password & Security</h4>

                        {!isChangingPassword ? (
                            <button
                                onClick={() => setIsChangingPassword(true)}
                                className="w-full py-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                            >
                                Change Password
                            </button>
                        ) : (
                            <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-4 animate-in fade-in slide-in-from-top-2">
                                <input
                                    type="password"
                                    placeholder="Current Password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-orange-500 outline-none transition-colors"
                                />
                                <input
                                    type="password"
                                    placeholder="New Password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-orange-500 outline-none transition-colors"
                                />
                                <input
                                    type="password"
                                    placeholder="Confirm New Password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-orange-500 outline-none transition-colors"
                                />

                                <div className="flex gap-2 pt-2">
                                    <button
                                        onClick={handleChangePassword}
                                        disabled={loading || !newPassword || !currentPassword}
                                        className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50"
                                    >
                                        Save
                                    </button>
                                    <button
                                        onClick={() => {
                                            setIsChangingPassword(false);
                                            setCurrentPassword('');
                                            setNewPassword('');
                                            setConfirmPassword('');
                                            setMessage(null);
                                        }}
                                        className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="h-px bg-white/10 my-6"></div>

                    {/* Danger Zone */}
                    <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6">
                        <h4 className="text-red-400 font-black uppercase tracking-widest text-xs mb-2">⚠️ Danger Zone</h4>
                        <p className="text-white/50 text-xs mb-4">Deleting your account will remove all your trip data and preferences. This action cannot be undone.</p>
                        <button
                            onClick={handleDeleteAccount}
                            disabled={loading}
                            className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-red-500/20"
                        >
                            Delete Account
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ProfileSettings;
