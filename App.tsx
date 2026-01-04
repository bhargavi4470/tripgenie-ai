
import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Planner from './pages/Planner';
import ItineraryView from './pages/ItineraryView';
import TripHistory from './pages/TripHistory';

const AppContent: React.FC = () => {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <div className="h-screen w-screen overflow-hidden text-white relative font-['Inter']">
      {/* Global Immersive Background */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=2021")',
        }}
      >
        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px]"></div>
      </div>

      <div className="relative z-10 flex flex-col h-full w-full">
        {!isLandingPage && <Navbar />}
        <main className="flex-1 overflow-y-auto no-scrollbar">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/planner" element={<ProtectedRoute><Planner /></ProtectedRoute>} />
            <Route path="/planner/:tripId" element={<ProtectedRoute><Planner /></ProtectedRoute>} />
            <Route path="/itinerary/:tripId" element={<ProtectedRoute><ItineraryView /></ProtectedRoute>} />
            <Route path="/trips" element={<ProtectedRoute><TripHistory /></ProtectedRoute>} />
          </Routes>
        </main>
        {!isLandingPage && (
          <footer className="p-6 text-center text-white/40 text-sm border-t border-white/10 backdrop-blur-md">
            &copy; 2024 TripGenie AI. Powered by Intelligent Exploration.
          </footer>
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
