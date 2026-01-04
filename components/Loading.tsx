
import React from 'react';

const Loading: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
    <div className="relative mb-12">
       <div className="w-24 h-24 border-8 border-white/5 border-t-orange-500 rounded-full animate-spin"></div>
       <div className="absolute inset-0 flex items-center justify-center text-3xl">✨</div>
    </div>
    <p className="text-white/60 font-black uppercase tracking-[0.4em] text-xs">Consulting the travel stars...</p>
    <div className="mt-4 text-white/20 text-[10px] uppercase font-bold tracking-widest animate-pulse">Syncing with Gemini Flash Intelligence</div>
  </div>
);

export default Loading;
