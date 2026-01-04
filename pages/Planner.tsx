
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { INTENTS, BUDGET_LEVELS, WALKING_LEVELS } from '../constants';
import { TravelIntent, BudgetLevel, TripConstraints, Trip } from '../types';
import { generateAIItinerary } from '../services/ai';
import { useAuth } from '../hooks/useAuth';

const Planner: React.FC = () => {
  const { user } = useAuth();
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(!!tripId);
  const [loadingMessage, setLoadingMessage] = useState('Consulting the travel stars...');

  // Step 1: Basics
  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState(3);
  const [budget, setBudget] = useState<BudgetLevel>('Medium');

  // Step 2: Intent
  const [intent, setIntent] = useState<TravelIntent>('Leisure & sightseeing');

  // Step 3: Constraints
  const [constraints, setConstraints] = useState<TripConstraints>({
    maxActivitiesPerDay: 4,
    maxWalking: 'Medium',
    avoidLateNight: false,
    mustReturnEvening: false,
    elderChildFriendly: false
  });

  useEffect(() => {
    const fetchExistingTrip = async () => {
      if (!user || !tripId) return;
      try {
        const { getTrip } = await import('../services/db');
        const tripData = await getTrip(user.uid, tripId);
        if (tripData) {
          setDestination(tripData.destination);
          setDuration(tripData.duration);
          setBudget(tripData.budget);
          setIntent(tripData.intent);
          setConstraints(tripData.constraints);
        }
      } catch (err) {
        console.error("Error fetching trip for edit:", err);
      } finally {
        setFetchingData(false);
      }
    };

    if (tripId) {
      fetchExistingTrip();
    }
  }, [user, tripId]);

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    setLoadingMessage(tripId ? 'Updating your itinerary...' : 'Genie is analyzing map data...');

    try {
      setTimeout(() => setLoadingMessage('Refining location data...'), 2000);
      setTimeout(() => setLoadingMessage('Recalculating Reality Scores...'), 4000);

      const generatedItinerary = await generateAIItinerary(destination, duration, intent, constraints, budget);

      const tripData = {
        destination,
        duration,
        budget,
        intent,
        constraints,
        itinerary: generatedItinerary,
      };

      const { createTrip, updateTrip } = await import('../services/db');

      if (tripId) {
        await updateTrip(user.uid, tripId, tripData);
        navigate(`/itinerary/${tripId}`);
      } else {
        const newId = await createTrip(user.uid, tripData);
        navigate(`/itinerary/${newId}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Something went wrong generating your trip.");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingData) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-white/60 font-medium tracking-widest uppercase text-xs">Fetching your original plan...</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-6 text-center">
        <div className="relative mb-8">
          <div className="w-32 h-32 border-8 border-white/5 border-t-orange-500 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center text-3xl">✨</div>
        </div>
        <h2 className="text-3xl font-black text-white mb-4 tracking-tighter">{loadingMessage}</h2>
        <p className="text-white/40 animate-pulse font-medium uppercase tracking-[0.3em] text-[10px]">
          Engineering a perfect itinerary for your escape
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-12 animate-in fade-in slide-in-from-bottom-10 duration-700">
      <div className="mb-12">
        <div className="flex justify-between items-center mb-6">
          <span className="text-xs font-black text-orange-400 uppercase tracking-[0.4em]">Step {step} of 3</span>
          <div className="flex gap-2">
            {[1, 2, 3].map(s => (
              <div key={s} className={`w-16 h-1.5 rounded-full transition-all duration-500 ${s <= step ? 'bg-orange-500 shadow-lg shadow-orange-500/20' : 'bg-white/10'}`}></div>
            ))}
          </div>
        </div>
        <h2 className="text-5xl font-black text-white tracking-tighter">
          {tripId ? `Refine ${destination}` : (
            <>
              {step === 1 && "The Basics"}
              {step === 2 && "The Vibe"}
              {step === 3 && "The Limits"}
            </>
          )}
        </h2>
      </div>

      <div className="bg-white/5 backdrop-blur-3xl rounded-[3rem] p-10 md:p-14 border border-white/10 shadow-2xl">
        {step === 1 && (
          <div className="space-y-12">
            <div>
              <label className="block text-[11px] font-black text-orange-400 uppercase tracking-[0.3em] mb-4 pl-2 drop-shadow-sm">Destination</label>
              <input
                type="text"
                placeholder="e.g. Tokyo, Japan"
                className="w-full bg-white/5 border-2 border-white/5 rounded-[2rem] px-8 py-6 text-2xl font-bold text-white outline-none focus:border-orange-500/50 transition-all placeholder:text-white/10"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>
            <div className="grid md:grid-cols-2 gap-10">
              <div>
                <label className="block text-[11px] font-black text-orange-400 uppercase tracking-[0.3em] mb-4 pl-2 drop-shadow-sm">Duration (Days)</label>
                <input
                  type="number"
                  min="1"
                  max="14"
                  className="w-full bg-white/5 border-2 border-white/5 rounded-[2rem] px-8 py-6 text-2xl font-bold text-white outline-none focus:border-orange-500/50 transition-all"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-[11px] font-black text-orange-400 uppercase tracking-[0.3em] mb-4 pl-2 drop-shadow-sm">Budget Tier</label>
                <div className="flex gap-2 p-2 bg-white/5 rounded-[2rem] border-2 border-white/5">
                  {BUDGET_LEVELS.map(b => (
                    <button
                      key={b}
                      onClick={() => setBudget(b)}
                      className={`flex-1 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all ${budget === b ? 'bg-orange-500 text-white shadow-xl shadow-orange-500/20' : 'text-white/30 hover:text-white/60'}`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-6">
            {INTENTS.map(i => (
              <button
                key={i}
                onClick={() => setIntent(i)}
                className={`w-full p-8 text-left rounded-[2rem] border-2 transition-all flex justify-between items-center group ${intent === i ? 'border-orange-500 bg-orange-500/10' : 'border-white/5 hover:border-white/20 hover:bg-white/5'}`}
              >
                <span className={`text-xl font-bold ${intent === i ? 'text-white' : 'text-white/50 group-hover:text-white'}`}>{i}</span>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${intent === i ? 'bg-orange-500 text-white scale-110' : 'bg-white/5 text-transparent border border-white/10'}`}>
                  ✓
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-10">
            <div className="grid md:grid-cols-2 gap-10">
              <div>
                <label className="block text-[11px] font-black text-orange-400 uppercase tracking-[0.3em] mb-4 pl-2 drop-shadow-sm">Max Daily Activities</label>
                <select
                  className="w-full bg-white/5 border-2 border-white/5 rounded-[2rem] px-8 py-6 text-lg font-bold text-white outline-none focus:border-orange-500/50 transition-all appearance-none cursor-pointer"
                  value={constraints.maxActivitiesPerDay}
                  onChange={e => setConstraints({ ...constraints, maxActivitiesPerDay: parseInt(e.target.value) })}
                >
                  {[2, 3, 4, 5, 6].map(v => <option key={v} value={v} className="bg-slate-900">{v} Activities</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-black text-orange-400 uppercase tracking-[0.3em] mb-4 pl-2 drop-shadow-sm">Walking Effort</label>
                <select
                  className="w-full bg-white/5 border-2 border-white/5 rounded-[2rem] px-8 py-6 text-lg font-bold text-white outline-none focus:border-orange-500/50 transition-all appearance-none cursor-pointer"
                  value={constraints.maxWalking}
                  onChange={e => setConstraints({ ...constraints, maxWalking: e.target.value as any })}
                >
                  {WALKING_LEVELS.map(v => <option key={v} value={v} className="bg-slate-900">{v} Intensity</option>)}
                </select>
              </div>
            </div>

            <div className="grid gap-4">
              {[
                { key: 'avoidLateNight', label: 'Nocturnal Curfew', sub: 'Wrap up by 9:00 PM' },
                { key: 'mustReturnEvening', label: 'Evening Anchor', sub: 'Prioritize proximity to hotel at night' },
                { key: 'elderChildFriendly', label: 'Gentle Pacing', sub: 'Incorporate extra rest & buffers' }
              ].map(item => (
                <label key={item.key} className="flex items-center gap-6 p-6 rounded-[2rem] border-2 border-white/5 cursor-pointer hover:bg-white/5 transition-all group">
                  <input
                    type="checkbox"
                    className="w-7 h-7 rounded-xl bg-white/5 border-white/10 text-orange-500 focus:ring-orange-500/30 transition-all"
                    checked={(constraints as any)[item.key]}
                    onChange={e => setConstraints({ ...constraints, [item.key]: e.target.checked })}
                  />
                  <div>
                    <span className="block font-bold text-white group-hover:text-orange-400 transition-colors">{item.label}</span>
                    <span className="text-xs text-white/40 font-medium uppercase tracking-wider">{item.sub}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="mt-14 flex gap-6">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 py-6 px-10 rounded-[2rem] border-2 border-white/10 font-black text-xs uppercase tracking-[0.3em] text-white/60 hover:bg-white/5 hover:text-white transition-all"
            >
              Back
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!destination && step === 1}
              className="flex-[2] py-6 px-10 rounded-[2rem] bg-orange-500 text-white font-black text-xs uppercase tracking-[0.3em] hover:bg-orange-600 transition-all shadow-2xl shadow-orange-500/20 disabled:opacity-30 active:scale-95"
            >
              Next Step
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-[2] py-6 px-10 rounded-[2rem] bg-orange-500 text-white font-black text-xs uppercase tracking-[0.3em] hover:bg-orange-600 transition-all shadow-2xl shadow-orange-500/40 flex items-center justify-center gap-4 active:scale-95"
            >
              {tripId ? 'Regenerate Itinerary' : 'Unveil My Trip'}
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Planner;
