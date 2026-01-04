
import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Trip, DayItinerary, Activity } from '../types';
import { useAuth } from '../hooks/useAuth';
import Loading from '../components/Loading';
import { jsPDF } from "jspdf";

type CurrencyCode =
  | 'INR' | 'USD' | 'EUR' | 'GBP' | 'JPY'
  | 'AUD' | 'CAD' | 'CHF' | 'CNY' | 'SGD'
  | 'HKD' | 'NZD' | 'BRL' | 'ZAR' | 'MXN'
  | 'AED' | 'SAR' | 'KRW' | 'RUB';

interface CurrencyMeta {
  symbol: string;
  label: string;
}

const CURRENCY_META: Record<CurrencyCode, CurrencyMeta> = {
  INR: { symbol: '₹', label: 'Indian Rupee' },
  USD: { symbol: '$', label: 'US Dollar' },
  EUR: { symbol: '€', label: 'Euro' },
  GBP: { symbol: '£', label: 'British Pound' },
  JPY: { symbol: '¥', label: 'Japanese Yen' },
  AUD: { symbol: 'A$', label: 'Australian Dollar' },
  CAD: { symbol: 'C$', label: 'Canadian Dollar' },
  CHF: { symbol: 'CHF', label: 'Swiss Franc' },
  CNY: { symbol: '¥', label: 'Chinese Yuan' },
  SGD: { symbol: 'S$', label: 'Singapore Dollar' },
  HKD: { symbol: 'HK$', label: 'Hong Kong Dollar' },
  NZD: { symbol: 'NZ$', label: 'New Zealand Dollar' },
  BRL: { symbol: 'R$', label: 'Brazilian Real' },
  ZAR: { symbol: 'R', label: 'South African Rand' },
  MXN: { symbol: '$', label: 'Mexican Peso' },
  AED: { symbol: 'د.إ', label: 'UAE Dirham' },
  SAR: { symbol: 'SR', label: 'Saudi Riyal' },
  KRW: { symbol: '₩', label: 'South Korean Won' },
  RUB: { symbol: '₽', label: 'Russian Ruble' },
};

const FALLBACK_RATES: Record<CurrencyCode, number> = {
  INR: 83.5, USD: 1.0, EUR: 0.92, GBP: 0.78, JPY: 151.0,
  AUD: 1.52, CAD: 1.37, CHF: 0.91, CNY: 7.24, SGD: 1.36,
  HKD: 7.82, NZD: 1.68, BRL: 5.15, ZAR: 18.5, MXN: 17.0,
  AED: 3.67, SAR: 3.75, KRW: 1370.0, RUB: 92.0
};

const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  return (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => {
        if (i < fullStars) {
          return (
            <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          );
        }
        if (i === fullStars && hasHalfStar) {
          return (
            <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
              <defs>
                <linearGradient id="half">
                  <stop offset="50%" stopColor="currentColor" />
                  <stop offset="50%" stopColor="rgba(255,255,255,0.1)" stopOpacity="1" />
                </linearGradient>
              </defs>
              <path fill="url(#half)" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          );
        }
        return (
          <svg key={i} className="w-4 h-4 text-white/10 fill-current" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      })}
      <span className="ml-2 text-[10px] font-black text-white/30">{rating.toFixed(1)}</span>
    </div>
  );
};

const ItineraryView: React.FC = () => {
  const { tripId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>('INR');
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [isLiveRates, setIsLiveRates] = useState(false);
  const [copied, setCopied] = useState(false);
  const downloadMenuRef = useRef<HTMLDivElement>(null);

  const shareUrl = window.location.href;

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        const data = await response.json();
        if (data && data.rates) {
          setExchangeRates(data.rates);
          setIsLiveRates(true);
        }
      } catch (err) {
        console.warn("Failed to fetch live rates, using fallback values.", err);
        setIsLiveRates(false);
      }
    };

    const fetchTrip = async () => {
      if (!user || !tripId) return;
      try {
        const { getTrip } = await import('../services/db');
        const tripData = await getTrip(user.uid, tripId);
        if (tripData) {
          setTrip(tripData);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRates();
    fetchTrip();

    const handleClickOutside = (event: MouseEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
        setShowDownloadMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [user, tripId]);

  const convertPrice = (usdAmount: number) => {
    const rate = exchangeRates[selectedCurrency] || FALLBACK_RATES[selectedCurrency];
    return Math.round(usdAmount * rate).toLocaleString();
  };

  const getPriceString = (usdAmount: number) => {
    return `${CURRENCY_META[selectedCurrency].symbol}${convertPrice(usdAmount)}`;
  };

  const handleDownloadTxt = () => {
    if (!trip) return;
    setShowDownloadMenu(false);
    const currMeta = CURRENCY_META[selectedCurrency];
    const rate = exchangeRates[selectedCurrency] || FALLBACK_RATES[selectedCurrency];
    const grandTotal = trip.itinerary.reduce((sum, day) => sum + (day.totalDailyCost || 0), 0);

    let content = `TRIPGENIE AI ITINERARY: ${trip.destination.toUpperCase()}\n`;
    content += `Currency: ${selectedCurrency} (${currMeta.symbol})\n`;
    content += `Grand Total: ${currMeta.symbol}${Math.round(grandTotal * rate).toLocaleString()}\n`;
    content += `==========================================\n\n`;
    content += `Duration: ${trip.duration} Days\n`;
    content += `Budget Level: ${trip.budget}\n`;
    content += `Travel Intent: ${trip.intent}\n\n`;
    content += `------------------------------------------\n\n`;

    trip.itinerary.forEach((day: DayItinerary) => {
      content += `DAY ${day.dayNumber}\n`;
      content += `"${day.explanation}"\n`;
      content += `Reality Feasibility Score: ${day.realityScore}/100\n`;
      content += `Estimated Total Cost for Day: ${currMeta.symbol}${convertPrice(day.totalDailyCost)}\n\n`;

      day.activities.forEach((activity: Activity) => {
        content += `[${activity.timeSlot}] ${activity.name} (${activity.timeWindow})\n`;
        content += `Cost: ${currMeta.symbol}${convertPrice(activity.cost)}\n`;
        content += `Rating: ${activity.rating}/5.0\n`;
        content += `Reason: ${activity.reason}\n`;
        if (activity.travelNotes) content += `Notes: ${activity.travelNotes}\n`;
        content += `Walking Effort: ${activity.walkingEffort}\n\n`;
      });

      content += `Pros: ${day.pros.join(', ')}\n`;
      if (day.cons.length > 0) content += `Challenges: ${day.cons.join(', ')}\n`;
      content += `\n------------------------------------------\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${trip.destination.replace(/\s+/g, '_')}_Itinerary.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    if (!trip) return;
    setShowDownloadMenu(false);
    const currMeta = CURRENCY_META[selectedCurrency];
    const rate = exchangeRates[selectedCurrency] || FALLBACK_RATES[selectedCurrency];
    const grandTotal = trip.itinerary.reduce((sum, day) => sum + (day.totalDailyCost || 0), 0);

    const doc = new jsPDF();
    let y = 20;
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFontSize(22);
    doc.setTextColor(255, 111, 65); // Orange
    doc.text(`TripGenie AI: ${trip.destination}`, margin, y);
    y += 10;

    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    doc.text(`Total: ${currMeta.symbol}${Math.round(grandTotal * rate).toLocaleString()} | ${trip.duration} Days`, margin, y);
    y += 15;

    trip.itinerary.forEach((day) => {
      if (y > 230) { doc.addPage(); y = 20; }
      doc.setFontSize(16);
      doc.setTextColor(15, 23, 42);
      doc.text(`Day ${day.dayNumber} - ${currMeta.symbol}${convertPrice(day.totalDailyCost)}`, margin, y);
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      const splitExp = doc.splitTextToSize(`"${day.explanation}"`, pageWidth - (margin * 2));
      doc.text(splitExp, margin, y);
      y += (splitExp.length * 5) + 5;
      day.activities.forEach((activity) => {
        if (y > 250) { doc.addPage(); y = 20; }
        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59);
        doc.text(`• [${activity.timeSlot}] ${activity.name} (${activity.rating} stars)`, margin, y);
        y += 6;
      });
      y += 5;
    });
    doc.save(`${trip.destination.replace(/\s+/g, '_')}_Itinerary.pdf`);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) { console.error(err); }
  };

  const handleShareClick = async () => {
    setShowShareModal(true);
  };

  const socialSharing = {
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out my ${trip?.destination} trip plan on TripGenie AI: ${shareUrl}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Just planned my ${trip?.destination} trip using TripGenie AI!`)}&url=${encodeURIComponent(shareUrl)}`,
    instagram: `https://www.instagram.com/`
  };

  if (loading) return <Loading />;
  if (!trip) return (
    <div className="p-12 text-center">
      <h2 className="text-3xl font-black text-white">Trip not found</h2>
      <Link to="/dashboard" className="text-orange-400 mt-6 inline-block font-bold">Back to Dashboard</Link>
    </div>
  );

  const grandTotal = trip.itinerary.reduce((sum, day) => sum + (day.totalDailyCost || 0), 0);

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-12 animate-in fade-in duration-700">
      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={() => setShowShareModal(false)}></div>
          <div className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-[3rem] shadow-2xl p-8 md:p-12 animate-in zoom-in duration-300">
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors p-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>

            <div className="text-center mb-10">
              <h3 className="text-3xl font-black text-white tracking-tighter mb-3">Share Your Journey</h3>
              <p className="text-white/40 font-medium">Link others to your {trip.destination} adventure.</p>
            </div>

            <div className="space-y-10">
              <div className="flex flex-col items-center">
                <div className="p-4 bg-white rounded-[2rem] shadow-2xl shadow-orange-500/10">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(shareUrl)}`}
                    alt="Trip QR Code"
                    className="w-[160px] h-[160px]"
                  />
                </div>
                <p className="mt-4 text-[10px] font-black text-orange-400 uppercase tracking-widest opacity-60">Scan to View Plan</p>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <a href={socialSharing.whatsapp} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 group">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform">
                    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.94 3.659 1.437 5.634 1.437h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                  </div>
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-widest">Chat</span>
                </a>

                <a href={socialSharing.facebook} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 group">
                  <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20 group-hover:scale-110 transition-transform">
                    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
                  </div>
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-widest">Feed</span>
                </a>

                <a href={socialSharing.twitter} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 group">
                  <div className="w-14 h-14 rounded-2xl bg-white text-black flex items-center justify-center shadow-lg shadow-white/10 group-hover:scale-110 transition-transform">
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                  </div>
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-widest">X / Tweet</span>
                </a>

                <a href={socialSharing.instagram} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 group">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-red-500/20 group-hover:scale-110 transition-transform">
                    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.981 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg>
                  </div>
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-widest">Insta</span>
                </a>
              </div>

              <div className="pt-8 border-t border-white/5">
                <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-4 pl-1">Sharable Link</p>
                <div className="flex gap-3 bg-white/5 border border-white/10 rounded-2xl p-2 focus-within:border-orange-500/50 transition-colors">
                  <input
                    readOnly
                    value={shareUrl}
                    className="flex-1 bg-transparent px-4 py-3 text-sm text-white/60 font-medium outline-none"
                  />
                  <button
                    onClick={handleCopyLink}
                    className={`px-6 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all ${copied ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-500/30'}`}
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <header className="mb-16 border-b border-white/10 pb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[11px] font-black text-white uppercase tracking-[0.4em] bg-orange-500 px-6 py-2.5 rounded-full shadow-2xl shadow-orange-500/40 animate-pulse border border-orange-400/50">Itinerary Active</span>
              {isLiveRates && (
                <span className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.2em] bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Live Rates
                </span>
              )}
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-white leading-tight tracking-tighter">Exploring {trip.destination}</h1>
            <div className="flex flex-wrap gap-4 mt-10">
              <div className="bg-white/5 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white/10 text-white/80 font-bold text-sm">📅 {trip.duration} Days</div>
              <div className="bg-white/5 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white/10 text-white/80 font-bold text-sm">💰 {trip.budget} Tier</div>
              <div className="bg-white/5 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white/10 text-white/80 font-bold text-sm">🎯 {trip.intent}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 items-center relative">
            <div className="bg-white/5 backdrop-blur-3xl p-1.5 rounded-2xl border border-white/10 shadow-2xl flex items-center group">
              <div className="px-5 border-r border-white/5 py-3">
                <p className="text-[9px] font-black text-orange-400 uppercase tracking-[0.2em] mb-1 drop-shadow-sm">Currency</p>
                <select
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency(e.target.value as CurrencyCode)}
                  className="bg-transparent font-black text-white text-base outline-none cursor-pointer appearance-none"
                >
                  {Object.keys(CURRENCY_META).map((code) => (
                    <option key={code} value={code} className="bg-slate-900">{code} - {CURRENCY_META[code as CurrencyCode].label}</option>
                  ))}
                </select>
              </div>
              <div className="px-6 text-orange-400 font-black text-2xl">
                {CURRENCY_META[selectedCurrency].symbol}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate(`/planner/${trip.id}`)}
                className="px-6 py-4 rounded-2xl bg-orange-500 text-white hover:bg-orange-600 transition-all font-black text-xs uppercase tracking-widest shadow-2xl shadow-orange-500/20 flex items-center gap-3 active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                Edit
              </button>

              <div className="relative" ref={downloadMenuRef}>
                <button
                  onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                  className="px-6 py-4 rounded-2xl bg-orange-500 text-white hover:bg-orange-600 transition-all font-black text-xs uppercase tracking-widest shadow-2xl shadow-orange-500/20 flex items-center gap-3 active:scale-95"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  Export As
                </button>

                {showDownloadMenu && (
                  <div className="absolute top-full mt-4 right-0 w-72 bg-slate-900/90 backdrop-blur-3xl border border-white/10 rounded-[2rem] shadow-2xl p-3 z-50 animate-in fade-in zoom-in duration-200">
                    <button onClick={handleDownloadTxt} className="w-full flex items-center gap-5 p-5 rounded-2xl hover:bg-white/5 transition-all text-left group">
                      <div className="w-12 h-12 bg-white/5 text-orange-400 rounded-xl flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                      </div>
                      <div>
                        <p className="font-black text-white text-xs uppercase tracking-widest">Text Summary</p>
                        <p className="text-[9px] text-white/30 font-bold uppercase mt-1">Universal Compatibility</p>
                      </div>
                    </button>
                    <button onClick={handleDownloadPdf} className="w-full flex items-center gap-5 p-5 rounded-2xl hover:bg-white/5 transition-all text-left group">
                      <div className="w-12 h-12 bg-white/5 text-orange-400 rounded-xl flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                      </div>
                      <div>
                        <p className="font-black text-white text-xs uppercase tracking-widest">PDF Document</p>
                        <p className="text-[9px] text-white/30 font-bold uppercase mt-1">High Quality Printing</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={handleShareClick}
                className="px-8 py-4 rounded-2xl bg-orange-500 text-white hover:bg-orange-600 transition-all font-black text-xs uppercase tracking-widest shadow-2xl shadow-orange-500/20 flex items-center gap-3 active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                Share Plan
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-16">
        <div className="lg:col-span-2 space-y-20">
          {trip.itinerary.map((day) => (
            <section key={day.dayNumber} className="relative pl-12 group">
              <div className="absolute left-0 top-0 bottom-0 w-px bg-white/10 group-hover:bg-orange-500/30 transition-colors"></div>
              <div className="absolute left-[-10px] top-0 w-5 h-5 rounded-full bg-orange-500 shadow-xl shadow-orange-500/40 border-4 border-slate-900"></div>

              <div className="mb-12 flex flex-col sm:flex-row sm:items-center gap-6 justify-between">
                <div className="flex-1">
                  <h2 className="text-5xl font-black text-white tracking-tighter mb-4 flex items-center gap-6">
                    Day {day.dayNumber}
                  </h2>
                  <p className="text-white/50 text-xl font-medium leading-relaxed italic">"{day.explanation}"</p>
                </div>
                {/* PROMINENT DAY TOTAL COST */}
                <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-3xl px-10 py-8 rounded-[3rem] border border-white/20 text-right min-w-[280px] shadow-2xl relative overflow-hidden group/daycost">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -mr-12 -mt-12 transition-all group-hover/daycost:bg-orange-500/20"></div>
                  <p className="text-[11px] font-black text-orange-400 uppercase tracking-[0.4em] mb-3 drop-shadow-sm">Estimated Day Total</p>
                  <p className="text-5xl font-black text-white tracking-tighter drop-shadow-2xl">{getPriceString(day.totalDailyCost || 0)}</p>
                </div>
              </div>

              <div className="space-y-10">
                {day.activities.map((activity) => (
                  <div key={activity.id} className="bg-white/5 backdrop-blur-3xl p-10 rounded-[3rem] border border-white/5 shadow-2xl hover:bg-white/10 transition-all duration-500 group/activity">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-8 mb-10 border-b border-white/5 pb-10">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-6 flex-wrap">
                          <span className="px-5 py-2 bg-orange-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-orange-500/20">{activity.timeSlot}</span>
                          <span className="text-white/80 font-black text-xl tracking-tight bg-white/5 px-5 py-2 rounded-xl border border-white/5">{activity.timeWindow}</span>
                        </div>
                        {/* MAP LINK WRAPPER */}
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.name + ' ' + trip.destination)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/maplink flex flex-col gap-2 hover:text-orange-400 transition-colors inline-flex"
                          title="View on Google Maps"
                        >
                          <div className="flex items-center gap-3">
                            <h4 className="text-3xl font-black text-white group-hover/maplink:text-orange-400 transition-colors leading-tight">{activity.name}</h4>
                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-orange-400/50 group-hover/maplink:bg-orange-500 group-hover/maplink:text-white transition-all shadow-lg">
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                            </div>
                          </div>
                          <StarRating rating={activity.rating} />
                        </a>
                      </div>

                      {/* PROMINENT ACTIVITY COST */}
                      <div className="flex flex-col items-end gap-5">
                        <div className="bg-emerald-500/10 border border-emerald-500/30 px-8 py-6 rounded-[2rem] text-center min-w-[180px] shadow-lg shadow-emerald-500/5 group-hover/activity:bg-emerald-500/20 transition-all">
                          <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-2">Estimated Fee</p>
                          <p className="text-3xl font-black text-emerald-400 drop-shadow-sm">{getPriceString(activity.cost || 0)}</p>
                        </div>
                        <div className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${activity.walkingEffort?.toLowerCase().includes('high') ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-white/5 text-white/40 border-white/10'}`}>
                          {activity.walkingEffort} Effort
                        </div>
                      </div>
                    </div>
                    <p className="text-white/60 leading-relaxed mb-10 text-lg font-medium">{activity.reason}</p>
                    {activity.travelNotes && (
                      <div className="flex items-start gap-6 bg-white/5 p-8 rounded-[2rem] border border-white/5">
                        <span className="text-3xl">💡</span>
                        <p className="text-sm text-white/50 italic leading-relaxed font-medium">{activity.travelNotes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-14 p-10 md:p-14 rounded-[3rem] bg-[#050914] border border-white/5 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-10">
                    <div>
                      <h5 className="font-black uppercase tracking-[0.2em] text-[13px] text-teal-400 mb-1">Reality Feasibility Metrics</h5>
                      <p className="text-slate-500 text-sm font-medium">Logical geographic adjacency & transit checks</p>
                    </div>
                    <div className="text-right">
                      <span className="text-5xl font-black text-white tracking-tighter">{day.realityScore} <span className="text-xl text-slate-700 font-bold ml-1">/100</span></span>
                    </div>
                  </div>

                  <div className="w-full h-3 bg-slate-900 rounded-full mb-16 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-teal-400 via-blue-500 to-purple-500 rounded-full transition-all duration-1000"
                      style={{ width: `${day.realityScore}%` }}
                    ></div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-12">
                    <div>
                      <p className="font-black text-teal-400 uppercase tracking-[0.2em] text-[12px] mb-8 flex items-center gap-3">
                        <span className="text-lg">✓</span> WHY THIS WORKS
                      </p>
                      <ul className="space-y-6">
                        {day.pros.map((p, idx) => (
                          <li key={idx} className="flex gap-4 items-start text-white leading-snug font-medium text-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-2 flex-shrink-0"></span>
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    {day.cons && day.cons.length > 0 && (
                      <div>
                        <p className="font-black text-orange-400 uppercase tracking-[0.2em] text-[12px] mb-8 flex items-center gap-3">
                          <span className="text-lg">!</span> POTENTIAL CHALLENGES
                        </p>
                        <ul className="space-y-6">
                          {day.cons.map((c, idx) => (
                            <li key={idx} className="flex gap-4 items-start text-slate-400 leading-snug font-medium text-sm">
                              <span className="w-1.5 h-1.5 rounded-full bg-teal-400/40 mt-2 flex-shrink-0"></span>
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          ))}

          <div className="mt-32 p-16 rounded-[4rem] bg-orange-500 text-white shadow-[0_50px_100px_-20px_rgba(255,111,65,0.4)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_70%)]"></div>
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-10 border border-white/30 shadow-2xl backdrop-blur-xl">
                <span className="text-5xl">🏔️</span>
              </div>
              <h3 className="text-[14px] font-black uppercase tracking-[0.6em] text-white/80 mb-6">Total Escape Valuation</h3>
              <p className="text-7xl md:text-9xl font-black tracking-tighter mb-12 drop-shadow-2xl">
                {getPriceString(grandTotal)}
              </p>
              <div className="flex flex-wrap justify-center gap-6">
                <div className="px-10 py-5 bg-black/10 rounded-[2rem] border border-white/20 backdrop-blur-xl">
                  <p className="text-white/60 font-black text-[10px] uppercase tracking-widest mb-2">Days</p>
                  <p className="font-black text-3xl tracking-tighter">{trip.duration}</p>
                </div>
                <div className="px-10 py-5 bg-black/10 rounded-[2rem] border border-white/20 backdrop-blur-xl">
                  <p className="text-white/60 font-black text-[10px] uppercase tracking-widest mb-2">Strategy</p>
                  <p className="font-black text-3xl tracking-tighter">{trip.budget}</p>
                </div>
                <div className="px-10 py-5 bg-black/10 rounded-[2rem] border border-white/20 backdrop-blur-xl">
                  <p className="text-white/60 font-black text-[10px] uppercase tracking-widest mb-2">Base</p>
                  <p className="font-black text-3xl tracking-tighter">{selectedCurrency}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-10 lg:sticky lg:top-36 self-start">
          <div className="bg-white/5 backdrop-blur-3xl p-12 rounded-[3.5rem] border border-white/10 shadow-2xl">
            <h4 className="text-3xl font-black text-white mb-12 tracking-tighter border-b border-white/5 pb-8">Trip DNA</h4>
            <div className="space-y-12">
              <div>
                <p className="text-[10px] font-black text-orange-400 uppercase tracking-[0.4em] mb-6 drop-shadow-sm">Focus Objective</p>
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-orange-500 text-white rounded-[1.5rem] flex items-center justify-center font-bold text-2xl shadow-xl shadow-orange-500/20">🎯</div>
                  <p className="text-white font-black text-xl leading-tight tracking-tight flex-1">{trip.intent}</p>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black text-orange-400 uppercase tracking-[0.4em] mb-8 drop-shadow-sm">Active Logic Filters</p>
                <div className="grid gap-5">
                  <div className={`p-6 rounded-[2rem] border-2 transition-all ${trip.constraints.elderChildFriendly ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/5 bg-white/5 opacity-40'}`}>
                    <p className="font-black text-xs uppercase tracking-widest text-white">Soft Pacing</p>
                  </div>
                  <div className={`p-6 rounded-[2rem] border-2 transition-all ${trip.constraints.avoidLateNight ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/5 bg-white/5 opacity-40'}`}>
                    <p className="font-black text-xs uppercase tracking-widest text-white">Safe Window</p>
                  </div>
                  <div className={`p-6 rounded-[2rem] border-2 transition-all ${trip.constraints.mustReturnEvening ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/5 bg-white/5 opacity-40'}`}>
                    <p className="font-black text-xs uppercase tracking-widest text-white">Hotel Base</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ItineraryView;
