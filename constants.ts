
import { TravelIntent, BudgetLevel } from './types';

export const INTENTS: TravelIntent[] = [
  'Leisure & sightseeing',
  'Honeymoon / Couple trip',
  'Family trip (elders / kids)',
  'Solo exploration',
  'Business / Conference',
  'Medical / Short stay'
];

export const BUDGET_LEVELS: BudgetLevel[] = ['Low', 'Medium', 'High'];

export const WALKING_LEVELS = ['Low', 'Medium', 'High'] as const;

export const THEME = {
  primary: 'orange-500',
  secondary: 'orange-400',
  accent: 'white',
  bg: 'slate-950'
};
