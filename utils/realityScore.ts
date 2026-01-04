
import { Activity, TripConstraints } from '../types';

export const calculateRealityScore = (activities: Activity[], constraints: TripConstraints) => {
  let score = 100;
  const pros: string[] = [];
  const cons: string[] = [];

  // Factor 1: Activity Count
  if (activities.length > 5) {
    score -= 15;
    cons.push("High number of activities might lead to exhaustion.");
  } else if (activities.length <= 3) {
    pros.push("Low activity density allows for a relaxed pace.");
  }

  // Factor 2: Walking Effort vs Constraints
  const highWalkingActivities = activities.filter(a => a.walkingEffort === 'High').length;
  if (constraints.maxWalking === 'Low' && highWalkingActivities > 0) {
    score -= 20;
    cons.push("Includes high-walking activities despite your 'Low' walking preference.");
  } else {
    pros.push("Walking effort is well-aligned with your preferences.");
  }

  // Factor 3: Rest Availability
  const nightActivity = activities.find(a => a.timeSlot === 'Night');
  if (constraints.avoidLateNight && nightActivity) {
    score -= 10;
    cons.push("Plan includes a night activity despite 'Avoid Late Night' constraint.");
  }

  // Factor 4: Child/Elder Friendly
  if (constraints.elderChildFriendly) {
    const afternoonRest = activities.find(a => a.timeSlot === 'Afternoon' && a.name.toLowerCase().includes('rest'));
    if (!afternoonRest && activities.length > 3) {
      score -= 15;
      cons.push("Lack of scheduled afternoon rest might be difficult for elders/children.");
    } else {
      pros.push("Pace is optimized for vulnerable travelers.");
    }
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    pros,
    cons
  };
};
