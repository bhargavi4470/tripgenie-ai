import { Trip } from '../types';

const STORAGE_KEY_PREFIX = 'tg_trips_';

// Helper to get all trips for a user
const getUserTripsFromStorage = (userId: string): Record<string, Trip> => {
    const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${userId}`);
    return stored ? JSON.parse(stored) : {};
};

// Helper to save trips
const saveUserTripsToStorage = (userId: string, trips: Record<string, Trip>) => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${userId}`, JSON.stringify(trips));
};

export const getUserTrips = async (userId: string): Promise<Trip[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    const tripsMap = getUserTripsFromStorage(userId);
    // Sort by createdAt desc
    return Object.values(tripsMap).sort((a: any, b: any) => {
        const timeA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : (new Date(a.createdAt).getTime() || 0);
        const timeB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : (new Date(b.createdAt).getTime() || 0);
        return timeB - timeA;
    });
};

export const getTrip = async (userId: string, tripId: string): Promise<Trip | null> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const tripsMap = getUserTripsFromStorage(userId);
    return tripsMap[tripId] || null;
};

export const createTrip = async (userId: string, tripData: Omit<Trip, 'id' | 'userId' | 'createdAt'>): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const tripsMap = getUserTripsFromStorage(userId);
    const newId = Date.now().toString(36) + Math.random().toString(36).substr(2);

    const newTrip: Trip = {
        ...tripData,
        id: newId,
        userId,
        createdAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 } as any // Mock firestore timestamp
    };

    tripsMap[newId] = newTrip;
    saveUserTripsToStorage(userId, tripsMap);
    return newId;
};

export const updateTrip = async (userId: string, tripId: string, tripData: Partial<Trip>): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const tripsMap = getUserTripsFromStorage(userId);
    if (!tripsMap[tripId]) throw new Error('Trip not found');

    tripsMap[tripId] = { ...tripsMap[tripId], ...tripData };
    saveUserTripsToStorage(userId, tripsMap);
};
