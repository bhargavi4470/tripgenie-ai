import React from 'react';
import { useNavigate } from 'react-router-dom';

const Landing: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="relative h-full w-full overflow-hidden font-['Inter'] flex flex-col justify-between">
            {/* Background Image - specific to Landing */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: 'url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=2073")',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                {/* Lighter overlay for the "beach" vibe in the image */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-900/40 via-transparent to-slate-900/60"></div>
            </div>

            {/* Main Content */}
            <div className="relative z-10 flex flex-col h-full w-full">

                {/* Top Pill Logo */}
                <div className="flex justify-center pt-8">
                    <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl px-5 py-2 rounded-full border border-white/20">
                        <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs">✨</div>
                        <span className="text-white font-bold text-sm tracking-wide">TripGenie <span className="text-orange-400">AI</span></span>
                    </div>
                </div>

                {/* Center Hero */}
                <div className="flex-1 flex flex-col items-center justify-center text-center px-4">

                    {/* Subtitle Pill */}
                    <div className="mb-6 px-6 py-2 bg-orange-900/30 backdrop-blur-sm rounded-full border border-orange-500/20">
                        <span className="text-orange-300 text-[10px] sm:text-xs font-black uppercase tracking-[0.3em]">Your Personal Travel Architect</span>
                    </div>

                    {/* Main Headline */}
                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[0.9] mb-6 drop-shadow-xl tracking-tight">
                        Ignite Your <span className="font-['Playfair_Display'] italic font-normal text-orange-200">Wanderlust,</span><br />
                        Unveil Hidden Gems
                    </h1>

                    {/* Description */}
                    <p className="text-base md:text-lg text-white/90 max-w-2xl mx-auto mb-10 leading-relaxed font-medium drop-shadow-md">
                        Explore the lesser-known wonders of the world with TripGenie AI.<br className="hidden md:block" />
                        Uncover hidden gems and secret treasures that promise unique<br className="hidden md:block" />
                        adventures and AI-verified unforgettable experiences.
                    </p>

                    {/* Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full px-4">
                        <button
                            onClick={() => navigate('/signup')}
                            className="w-full sm:w-auto px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-bold text-lg transition-all shadow-lg hover:shadow-orange-500/40 flex items-center justify-center gap-2"
                        >
                            Start Your Adventure
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </button>

                        <button
                            onClick={() => navigate('/login')}
                            className="w-full sm:w-auto px-8 py-4 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/30 rounded-full font-bold text-lg transition-all"
                        >
                            Login to Saved Trips
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <div className="pb-6 text-center">
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-[0.4em]">
                        Powered by Gemini 2.5 Flash • Smart Logic Enabled
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Landing;
