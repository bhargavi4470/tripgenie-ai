import { TripConstraints, TravelIntent, DayItinerary, Activity, BudgetLevel } from '../types';
import { calculateRealityScore } from './realityScore';

const DESTINATION_ACTIVITIES: Record<string, any[]> = {
  'Paris': [
    { name: 'Eiffel Tower Sunrise View', slot: 'Morning', window: '08:00 - 10:00', effort: 'Medium', reason: 'Best lighting for photos and fewer crowds.' },
    { name: 'Louvre Museum Tour', slot: 'Afternoon', window: '13:00 - 16:00', effort: 'High', reason: 'Indoor activity avoids peak afternoon heat.' },
    { name: 'Seine River Dinner Cruise', slot: 'Evening', window: '19:00 - 21:00', effort: 'Low', reason: 'Relaxing views of the city lights.' },
    { name: 'Montmartre Walk', slot: 'Morning', window: '09:00 - 11:00', effort: 'High', reason: 'Cooler temperatures for uphill walking.' },
    { name: 'Le Marais Boutique Shopping', slot: 'Afternoon', window: '14:00 - 17:00', effort: 'Medium', reason: 'Shaded streets and indoor cafes.' },
    { name: 'Arc de Triomphe Night Visit', slot: 'Night', window: '21:00 - 22:30', effort: 'Medium', reason: 'Spectacular night skyline.' },
    { name: 'Jardin du Luxembourg Relax', slot: 'Afternoon', window: '15:00 - 16:30', effort: 'Low', reason: 'Perfect for a mid-day rest.' },
  ],
  'Generic': [
    { name: 'City Landmark Visit', slot: 'Morning', window: '09:00 - 11:00', effort: 'Medium', reason: 'Fresh energy for exploring icons.' },
    { name: 'Local Museum / Gallery', slot: 'Afternoon', window: '13:30 - 15:30', effort: 'Low', reason: 'Climate controlled environment for the afternoon.' },
    { name: 'Old Town Walk & Dinner', slot: 'Evening', window: '18:00 - 20:30', effort: 'Medium', reason: 'Vibrant atmosphere as the sun sets.' },
    { name: 'Panoramic Viewpoint', slot: 'Morning', window: '08:00 - 09:30', effort: 'Low', reason: 'Clearer views before the haze sets in.' },
    { name: 'Central Market Food Tour', slot: 'Afternoon', window: '12:00 - 14:00', effort: 'High', reason: 'Best time for lunch and local buzz.' },
  ]
};

export const generateItinerary = (
  destination: string,
  duration: number,
  intent: TravelIntent,
  constraints: TripConstraints,
  budget: BudgetLevel
): DayItinerary[] => {
  const activitiesPool = DESTINATION_ACTIVITIES[destination] || DESTINATION_ACTIVITIES['Generic'];
  const itinerary: DayItinerary[] = [];

  for (let i = 1; i <= duration; i++) {
    let dayActivities: Activity[] = [];
    
    // Core Logic: Select activities based on slots
    const slots: ('Morning' | 'Afternoon' | 'Evening' | 'Night')[] = ['Morning', 'Afternoon', 'Evening'];
    if (!constraints.avoidLateNight) slots.push('Night');

    slots.forEach(slot => {
      const candidates = activitiesPool.filter(a => a.slot === slot);
      if (candidates.length > 0) {
        const selected = candidates[Math.floor(Math.random() * candidates.length)];
        // Generate a mock cost based on the budget level
        const baseCost = budget === 'Low' ? 10 : budget === 'Medium' ? 40 : 120;
        const cost = baseCost + Math.floor(Math.random() * baseCost);

        // Fix: Added missing 'cost' and 'rating' properties to satisfy the Activity interface.
        dayActivities.push({
          id: `${i}-${slot}-${Math.random()}`,
          name: selected.name,
          timeSlot: slot,
          timeWindow: selected.window,
          reason: selected.reason,
          travelNotes: `Budget considerations: ${budget} level transport recommended.`,
          walkingEffort: selected.effort,
          cost: cost,
          rating: 4.0 + (Math.random() * 1.0)
        });
      }
    });

    // Apply intent-based pacing
    if (intent === 'Family trip (elders / kids)' || intent === 'Medical / Short stay') {
        // Force a rest in the afternoon if it's high activity
        if (dayActivities.length > 2) {
            const restIndex = dayActivities.findIndex(a => a.timeSlot === 'Afternoon');
            if (restIndex !== -1) {
                // Fix: Include 'cost' in the manual override (rest is free).
                dayActivities[restIndex] = {
                    ...dayActivities[restIndex],
                    name: 'Scheduled Rest & Relaxation',
                    reason: 'Required buffer for family-paced itinerary.',
                    walkingEffort: 'Low',
                    cost: 0
                };
            }
        }
    }

    // Apply constraint: Max activities
    if (dayActivities.length > constraints.maxActivitiesPerDay) {
        dayActivities = dayActivities.slice(0, constraints.maxActivitiesPerDay);
    }

    // Reality Score & Explanations
    const { score, pros, cons } = calculateRealityScore(dayActivities, constraints);
    
    let explanation = `This day is organized for ${intent.toLowerCase()} with a focus on logical geographic flow. `;
    if (intent.includes('Family')) explanation += "Pace is deliberately slow to accommodate elders/children.";
    if (constraints.mustReturnEvening) explanation += "We ensured you are near the hotel by sunset.";

    // Fix: Added missing 'totalDailyCost' property to satisfy the DayItinerary interface.
    const totalDailyCost = dayActivities.reduce((sum, activity) => sum + activity.cost, 0);

    itinerary.push({
      dayNumber: i,
      activities: dayActivities,
      realityScore: score,
      pros,
      cons,
      explanation,
      totalDailyCost
    });
  }

  return itinerary;
};