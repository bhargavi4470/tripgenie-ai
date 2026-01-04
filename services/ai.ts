
import { GoogleGenAI, Type } from "@google/genai";
import { TripConstraints, TravelIntent, BudgetLevel, DayItinerary } from "../types";

export const generateAIItinerary = async (
  destination: string,
  duration: number,
  intent: TravelIntent,
  constraints: TripConstraints,
  budget: BudgetLevel
): Promise<DayItinerary[]> => {
  const ai = new GoogleGenAI({ apiKey: "AIzaSyBcY0QkR4DIF8Fr_e-ShfULixgYccNirVE" });
  
  const prompt = `
    Generate a highly realistic and detailed ${duration}-day travel itinerary for ${destination}.
    Travel Intent: ${intent}
    Budget Level: ${budget}
    Constraints:
    - Max Activities per day: ${constraints.maxActivitiesPerDay}
    - Walking Effort Preference: ${constraints.maxWalking}
    - Avoid Late Night: ${constraints.avoidLateNight}
    - Must Return Evening: ${constraints.mustReturnEvening}
    - Elder/Child Friendly: ${constraints.elderChildFriendly}

    For each activity, provide:
    1. A list of activities with time slots.
    2. Specific reasons for choosing them based on constraints.
    3. An estimated cost for the activity in USD.
    4. A quality/popularity rating between 3.5 and 5.0.
    5. A "Reality Score" (0-100) explaining how feasible the day is considering travel times in ${destination}.
    6. The total estimated cost for that specific day.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            dayNumber: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
            realityScore: { type: Type.INTEGER },
            totalDailyCost: { type: Type.NUMBER },
            pros: { type: Type.ARRAY, items: { type: Type.STRING } },
            cons: { type: Type.ARRAY, items: { type: Type.STRING } },
            activities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  timeSlot: { type: Type.STRING },
                  timeWindow: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  travelNotes: { type: Type.STRING },
                  walkingEffort: { type: Type.STRING },
                  cost: { type: Type.NUMBER },
                  rating: { type: Type.NUMBER },
                },
                required: ["id", "name", "timeSlot", "timeWindow", "reason", "walkingEffort", "cost", "rating"]
              }
            }
          },
          required: ["dayNumber", "explanation", "realityScore", "activities", "pros", "cons", "totalDailyCost"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("The AI returned an invalid itinerary format. Please try again.");
  }
};
