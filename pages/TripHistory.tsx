
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trip } from '../types';
import { useAuth } from '../hooks/useAuth';
import { getUserTrips } from '../services/db';
import Loading from '../components/Loading';

const TripHistory: React.FC = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrips = async () => {
      if (!user) return;
      try {
        const data = await getUserTrips(user.uid);
        setTrips(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, [user]);

  if (loading) return <Loading />;

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-12 animate-in fade-in duration-700">
      <header className="mb-16 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div>
          <h1 className="text-6xl font-black text-white tracking-tighter">My Trips</h1>
          <p className="text-white/50 mt-4 text-xl font-medium">Relive your past expeditions.</p>
        </div>
        <Link to="/planner" className="px-10 py-5 bg-orange-500 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-orange-600 transition-all shadow-2xl shadow-orange-500/40 active:scale-95">
          New Itinerary
        </Link>
      </header>

      {trips.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-3xl rounded-[3rem] p-24 text-center border-2 border-dashed border-white/10">
          <p className="text-white/40 mb-10 text-2xl font-black tracking-tight uppercase">Your map is empty.</p>
          <Link to="/planner" className="px-10 py-5 bg-white/10 text-white rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] hover:bg-white/20 transition-all border border-white/10">Start Planning →</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {trips.map((trip) => (
            <Link
              key={trip.id}
              to={`/itinerary/${trip.id}`}
              className="group bg-white/5 backdrop-blur-xl rounded-[3rem] border border-white/10 overflow-hidden shadow-2xl hover:border-orange-500/50 hover:bg-white/10 transition-all duration-500"
            >
              <div className="h-48 bg-white/5 relative flex items-center justify-center group-hover:bg-orange-500/20 transition-all">
                <span className="text-7xl drop-shadow-2xl group-hover:scale-125 transition-transform duration-500">✈️</span>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent"></div>
                <div className="absolute bottom-6 left-8">
                  <span className="text-[10px] font-black text-orange-400 uppercase tracking-[0.3em]">{trip.intent}</span>
                </div>
              </div>
              <div className="p-10">
                <h3 className="text-3xl font-black text-white tracking-tighter group-hover:text-orange-400 transition-colors mb-4">{trip.destination}</h3>
                <div className="flex items-center justify-between">
                  <p className="text-white/40 text-xs font-bold uppercase tracking-widest">{trip.duration} Days • {trip.budget} Tier</p>
                  <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-white/30 border border-white/10 group-hover:bg-orange-500 group-hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default TripHistory;
