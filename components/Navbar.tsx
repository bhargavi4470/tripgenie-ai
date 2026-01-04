import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { signOut } from '../services/auth';
import ProfileSettings from './ProfileSettings';

const Navbar: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut(null);
    navigate('/');
    window.location.reload(); // clear state
  };

  return (
    <>
      <nav className="bg-white/5 backdrop-blur-2xl border-b border-white/10 px-8 py-5 flex justify-between items-center sticky top-0 z-50">
        <Link to="/" className="text-2xl font-black text-white tracking-tighter flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white text-xs shadow-lg shadow-orange-500/20">✨</div>
          TripGenie<span className="text-orange-400 font-light">AI</span>
        </Link>

        <div className="flex items-center gap-8">
          <Link to="/" className="text-white/70 hover:text-orange-400 font-bold text-sm uppercase tracking-widest transition-all">Discover</Link>

          {user ? (
            <>
              <Link to="/trips" className="text-white/70 hover:text-orange-400 font-bold text-sm uppercase tracking-widest transition-all">My Trips</Link>

              <button
                onClick={() => setIsProfileOpen(true)}
                className="flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-white/5 transition-all group"
              >
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 overflow-hidden shadow-md">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-white">👤</div>
                  )}
                </div>
                <span className="text-white/90 font-bold text-sm hidden md:block group-hover:text-orange-400 transition-colors">
                  {user.displayName || user.email.split('@')[0]}
                </span>
              </button>

              <button
                onClick={handleSignOut}
                className="px-6 py-2.5 rounded-xl bg-white/10 text-white font-bold text-xs uppercase tracking-widest hover:bg-red-500/80 transition-all border border-white/5 shadow-lg"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-white/70 hover:text-orange-400 font-bold text-sm uppercase tracking-widest">Login</Link>
              <Link to="/signup" className="px-6 py-2.5 rounded-xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20">Sign Up</Link>
            </>
          )}
        </div>
      </nav>

      <ProfileSettings isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
};

export default Navbar;
