
import React from 'react';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {

  const userEmail = localStorage.getItem('currentUser');

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-12 animate-in fade-in duration-700">
      <header className="mb-16">
        <h1 className="text-5xl font-black text-white tracking-tighter">Hello, {userEmail?.split('@')[0]}</h1>
        <p className="text-white/60 mt-4 text-xl font-medium">Where shall the Genie take you next?</p>
      </header>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <Link
          to="/planner"
          className="group bg-white/5 backdrop-blur-xl p-10 rounded-[2.5rem] border border-white/10 shadow-2xl hover:border-orange-500/50 hover:bg-white/10 transition-all duration-300"
        >
          <div className="w-16 h-16 bg-orange-500 text-white rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-xl shadow-orange-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <h3 className="text-2xl font-black text-white mb-3">New Itinerary</h3>
          <p className="text-white/50 leading-relaxed font-medium">Create a personalized, constraint-aware trip in seconds.</p>
        </Link>

        <Link
          to="/trips"
          className="group bg-white/5 backdrop-blur-xl p-10 rounded-[2.5rem] border border-white/10 shadow-2xl hover:border-orange-500/50 hover:bg-white/10 transition-all duration-300"
        >
          <div className="w-16 h-16 bg-white/10 text-orange-400 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform border border-white/10">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-2xl font-black text-white mb-3">My Trips</h3>
          <p className="text-white/50 leading-relaxed font-medium">Access your saved itineraries and past trip histories.</p>
        </Link>

        <div className="bg-gradient-to-br from-orange-500 to-red-600 p-10 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden flex flex-col justify-end group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150"></div>
          <h3 className="text-2xl font-black mb-3">AI Intelligence</h3>
          <p className="text-white/90 font-medium">Reality scores analyze transit times and fatigue logic to ensure your plan is truly doable.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
