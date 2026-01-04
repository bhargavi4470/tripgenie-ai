// Mock Authentication Service (replacing Firebase)
// This provides the same interface as Firebase but stores data locally

interface AuthResult {
    otp: string;
}

interface UserData {
    password: string;
    verified: boolean;
    displayName?: string;
    photoURL?: string; // Stored as base64 or URL
}

// Persist users to localStorage to survive refreshes
const STORAGE_KEY_USERS = 'tg_users';
const loadUsers = (): Map<string, UserData> => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY_USERS);
        if (!stored) return new Map();

        const rawMap = new Map<string, UserData>(JSON.parse(stored));
        const normalizedMap = new Map<string, UserData>();

        // Normalize all keys to lowercase to fix legacy data issues
        rawMap.forEach((value, key) => {
            normalizedMap.set(key.trim().toLowerCase(), value);
        });

        // Debug: Log registered users so developer/user can see in console
        console.log('TripGenie: Loaded ' + normalizedMap.size + ' users:', Array.from(normalizedMap.keys()));

        return normalizedMap;
    } catch (e) {
        console.error('Failed to load users', e);
        return new Map();
    }
};

const saveUsers = (users: Map<string, UserData>) => {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(Array.from(users.entries())));
};

const users = loadUsers();
const otpStore = new Map<string, string>();
const resetTokens = new Map<string, { email: string; expiry: number }>();

// Generate random OTP
function generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Generate random token
function generateToken(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export async function createUserWithEmailAndPassword(
    _auth: any,
    email: string,
    password: string
): Promise<AuthResult> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const normalizedEmail = normalizeEmail(email);

    if (users.has(normalizedEmail)) {
        throw new Error('Email already in use');
    }

    const otp = generateOTP();
    otpStore.set(normalizedEmail, otp);
    users.set(normalizedEmail, { password, verified: false, displayName: normalizedEmail.split('@')[0] });
    saveUsers(users);

    try {
        const { emailService } = await import('./email');
        await emailService.sendOtp(normalizedEmail, otp);
    } catch (error) {
        console.error('Failed to send OTP email:', error);
    }

    return { otp };
}

export async function verifyOtp(email: string, otp: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const normalizedEmail = normalizeEmail(email);

    const storedOtp = otpStore.get(normalizedEmail);
    if (!storedOtp || storedOtp !== otp) {
        throw new Error('Invalid or expired OTP');
    }

    const user = users.get(normalizedEmail);
    if (user) {
        user.verified = true;
        users.set(normalizedEmail, user);
        saveUsers(users);
        otpStore.delete(normalizedEmail);
    }
}

export async function resendOtp(email: string): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const normalizedEmail = normalizeEmail(email);

    if (!users.has(normalizedEmail)) {
        throw new Error('User not found');
    }

    const otp = generateOTP();
    otpStore.set(normalizedEmail, otp);

    try {
        const { emailService } = await import('./email');
        await emailService.sendOtp(normalizedEmail, otp);
    } catch (error) {
        console.error('Failed to send OTP email:', error);
    }

    return otp;
}

const dispatchAuthChange = () => {
    window.dispatchEvent(new Event('auth_state_change'));
};

export async function signInWithEmailAndPassword(
    _auth: any,
    email: string,
    password: string
): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const normalizedEmail = normalizeEmail(email);

    const user = users.get(normalizedEmail);
    if (!user) {
        throw new Error('User not found');
    }

    if (user.password !== password) {
        throw new Error('Invalid password');
    }

    if (!user.verified) {
        throw new Error('Email not verified. Please complete signup verification.');
    }

    localStorage.setItem('currentUser', normalizedEmail);
    dispatchAuthChange();
}

export async function sendPasswordResetEmail(email: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const normalizedEmail = normalizeEmail(email);

    if (!users.has(normalizedEmail)) {
        throw new Error('No account found with this email');
    }

    const token = generateToken();
    const expiry = Date.now() + 3600000; // 1 hour
    resetTokens.set(token, { email: normalizedEmail, expiry });

    const resetLink = `${window.location.origin}/reset-password?token=${token}&email=${encodeURIComponent(normalizedEmail)}`;

    try {
        const { emailService } = await import('./email');
        await emailService.sendResetLink(normalizedEmail, resetLink);
    } catch (error) {
        console.error('Failed to send reset email:', error);
        throw new Error('Failed to send password reset email');
    }
}

export async function confirmPasswordReset(
    email: string,
    token: string,
    newPassword: string
): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const normalizedEmail = normalizeEmail(email);

    const resetData = resetTokens.get(token);
    if (!resetData || resetData.email !== normalizedEmail) {
        throw new Error('Invalid reset token');
    }

    if (Date.now() > resetData.expiry) {
        resetTokens.delete(token);
        throw new Error('Reset token has expired');
    }

    const user = users.get(normalizedEmail);
    if (!user) {
        throw new Error('User not found');
    }

    user.password = newPassword;
    users.set(normalizedEmail, user);
    saveUsers(users);
    resetTokens.delete(token);
}

// PROFILE MANAGEMENT functions

export async function updateProfile(email: string, updates: { displayName?: string; photoURL?: string }): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const normalizedEmail = normalizeEmail(email);
    const user = users.get(normalizedEmail);
    if (!user) throw new Error("User not found");

    users.set(normalizedEmail, { ...user, ...updates });
    saveUsers(users);
    dispatchAuthChange();
}

export async function updatePassword(email: string, currentPassword: string, newPassword: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const normalizedEmail = normalizeEmail(email);
    const user = users.get(normalizedEmail);
    if (!user) throw new Error("User not found");

    if (user.password !== currentPassword) {
        throw new Error("Incorrect current password");
    }

    users.set(normalizedEmail, { ...user, password: newPassword });
    saveUsers(users);
}

export async function deleteAccount(email: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const normalizedEmail = normalizeEmail(email);
    if (users.has(normalizedEmail)) {
        users.delete(normalizedEmail);
        saveUsers(users);
        localStorage.removeItem('currentUser');
        localStorage.removeItem(`tg_trips_${normalizedEmail}`); // Clean up user data
        dispatchAuthChange();
    }
}

export async function getUserProfile(email: string): Promise<UserData | undefined> {
    const normalizedEmail = normalizeEmail(email);
    return users.get(normalizedEmail);
}

export const debugGetUsers = () => Array.from(users.keys());

// Mock auth object
export const auth = {
    currentUser: null,
};

export async function signOut(_auth: any): Promise<void> {
    localStorage.removeItem('currentUser');
    dispatchAuthChange();
}
