
export type BudgetLevel = 'Low' | 'Medium' | 'High';

export type TravelIntent = 
  | 'Leisure & sightseeing' 
  | 'Honeymoon / Couple trip' 
  | 'Family trip (elders / kids)' 
  | 'Solo exploration' 
  | 'Business / Conference' 
  | 'Medical / Short stay';

export interface TripConstraints {
  maxActivitiesPerDay: number;
  maxWalking: 'Low' | 'Medium' | 'High';
  avoidLateNight: boolean;
  mustReturnEvening: boolean;
  elderChildFriendly: boolean;
}

export interface Activity {
  id: string;
  name: string;
  timeSlot: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  timeWindow: string;
  reason: string;
  travelNotes: string;
  walkingEffort: 'Low' | 'Medium' | 'High';
  cost: number;
  rating: number;
}

export interface DayItinerary {
  dayNumber: number;
  activities: Activity[];
  realityScore: number;
  pros: string[];
  cons: string[];
  explanation: string;
  totalDailyCost: number;
}

export interface Trip {
  id?: string;
  userId: string;
  destination: string;
  duration: number;
  budget: BudgetLevel;
  intent: TravelIntent;
  constraints: TripConstraints;
  itinerary: DayItinerary[];
  createdAt: any;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  isVerified: boolean;
}
