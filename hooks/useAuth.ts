import { useState, useEffect, useCallback } from 'react';

// Custom event for same-tab updates
export const AUTH_CHANGE_EVENT = 'auth_state_change';

export const useAuth = () => {
    const [user, setUser] = useState<{ uid: string; email: string; displayName?: string; photoURL?: string } | null>(null);
    const [loading, setLoading] = useState(true);

    const checkUser = useCallback(async () => {
        const email = localStorage.getItem('currentUser');
        if (email) {
            try {
                // Dynamic import to avoid cycles or load issues
                const { getUserProfile } = await import('../services/auth');
                const profile = await getUserProfile(email);
                setUser({
                    uid: email,
                    email,
                    displayName: profile?.displayName || email.split('@')[0],
                    photoURL: profile?.photoURL
                });
            } catch (e) {
                console.error(e);
                setUser({ uid: email, email });
            }
        } else {
            setUser(null);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        checkUser();

        // Listen for storage changes (cross-tab)
        window.addEventListener('storage', checkUser);

        // Listen for custom auth events (same-tab)
        window.addEventListener(AUTH_CHANGE_EVENT, checkUser);

        return () => {
            window.removeEventListener('storage', checkUser);
            window.removeEventListener(AUTH_CHANGE_EVENT, checkUser);
        };
    }, [checkUser]);

    return { user, loading };
};
