import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import PriceAlerts from "./PriceAlerts";
import MandiPredictor from "./MandiPredictor";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

// Type Definitions
interface GraphData {
  dates: string[];
  prices: number[];
}

interface PriceData {
  commodity: string;
  searched_as: string;
  today_price: number;
  yesterday_price: number | null;
  min_price: number;
  max_price: number;
  trend: string;
  change: number | null;
  insight: string;
  graph: GraphData;
  triggered_alerts?: any[];
}

interface Market {
  market: string;
  district: string;
  price: number;
  date: string;
}

interface MarketData {
  commodity: string;
  searched_as: string;
  total_markets: number;
  best_market: Market;
  worst_market: Market;
  average_price: number;
  price_difference: number;
  all_markets: Market[];
}

interface HeroSlide {
  image: string;
  title: string;
  subtitle: string;
}

const heroSlides: HeroSlide[] = [
  { image: "/potato.jpeg", title: "आलू मंडी लाइव कीमतें", subtitle: "आज की ताज़ा मंडी दरें" },
  { image: "/farmer.jpeg", title: "किसानों के लिए स्मार्ट मंडी", subtitle: "Real-time market insights" },
  { image: "/onion.jpeg", title: "प्याज मंडी रेट अपडेट", subtitle: "सबसे सटीक कीमतें" },
  { image: "/wheat.jpeg", title: "गेहूं की लाइव मंडी कीमत", subtitle: "Fastest price updates" },
  { image: "/seeds.jpeg", title: "बीज और फसल बाजार", subtitle: "Premium agri market" },
  { image: "/farmers.jpeg", title: "भारत के किसान, भारत की ताकत", subtitle: "Empowering Farmers with Tech" }
];

// Custom Hook for Scroll Animation
const useScrollAnimation = () => {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const elementRef = (element: HTMLDivElement | null) => {
    setNode(element);
  };

  useEffect(() => {
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => { observer.unobserve(node); };
  }, [node]);

  return { elementRef, isVisible };
};

const MandiDashboard: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const [state, setState] = useState<string>("");
  const [district, setDistrict] = useState<string>("");
  const [commodity, setCommodity] = useState<string>("");
  const [data, setData] = useState<PriceData | null>(null);
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [showPredictor, setShowPredictor] = useState<boolean>(false);

  const [states, setStates] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [commodities, setCommodities] = useState<string[]>([]);

  const [filteredStates, setFilteredStates] = useState<string[]>([]);
  const [filteredDistricts, setFilteredDistricts] = useState<string[]>([]);
  const [filteredCommodities, setFilteredCommodities] = useState<string[]>([]);

  const [showStateDropdown, setShowStateDropdown] = useState<boolean>(false);
  const [showDistrictDropdown, setShowDistrictDropdown] = useState<boolean>(false);
  const [showCommodityDropdown, setShowCommodityDropdown] = useState<boolean>(false);

  const searchCardRef = useScrollAnimation();
  const statsRef = useScrollAnimation();
  const alertsRef = useScrollAnimation();
  const marketRef = useScrollAnimation();
  const chartRef = useScrollAnimation();
  const emptyStateRef = useScrollAnimation();

  useEffect(() => { fetchFilters(); }, []);

  const fetchFilters = async (): Promise<void> => {
    try {
      const response = await axios.get<{ states: string[] }>("http://127.0.0.1:5001/filters");
      setStates(response.data.states);
      setFilteredStates(response.data.states);
    } catch (err) { console.error("Error fetching filters:", err); }
  };

  useEffect(() => {
    if (state.trim()) {
      setFilteredStates(states.filter(s => s.toLowerCase().startsWith(state.trim().toLowerCase())));
    } else {
      setFilteredStates(states);
    }
  }, [state, states]);

  useEffect(() => {
    const stateExists = states.includes(state);
    if (state && stateExists) {
      fetchDistricts(state);
      setDistrict("");
      setCommodity("");
      setShowDistrictDropdown(true);
    }
  }, [state, states]);

  const fetchDistricts = async (selectedState: string): Promise<void> => {
    try {
      const response = await axios.get<{ districts: string[] }>("http://127.0.0.1:5001/districts", {
        params: { state: selectedState }
      });
      setDistricts(response.data.districts);
      setFilteredDistricts(response.data.districts);
    } catch (err) { console.error("Error fetching districts:", err); }
  };

  useEffect(() => {
    if (district.trim()) {
      setFilteredDistricts(districts.filter(d => d.toLowerCase().startsWith(district.trim().toLowerCase())));
    } else {
      setFilteredDistricts(districts);
    }
  }, [district, districts]);

  useEffect(() => {
    const districtExists = districts.includes(district);
    if (state && district && districtExists) {
      fetchCommodities(state, district);
      setCommodity("");
      setShowCommodityDropdown(true);
    }
  }, [district, state, districts]);

  const fetchCommodities = async (selectedState: string, selectedDistrict: string): Promise<void> => {
    try {
      const response = await axios.get<{ commodities: string[] }>("http://127.0.0.1:5001/commodities", {
        params: { state: selectedState, district: selectedDistrict }
      });
      setCommodities(response.data.commodities);
      setFilteredCommodities(response.data.commodities);
    } catch (err) { console.error("❌ Error fetching commodities:", err); }
  };

  useEffect(() => {
    if (commodity.trim()) {
      setFilteredCommodities(commodities.filter(c => c.toLowerCase().startsWith(commodity.trim().toLowerCase())));
    } else {
      setFilteredCommodities(commodities);
    }
  }, [commodity, commodities]);

  const fetchPrices = async (): Promise<void> => {
    if (!state || !district || !commodity) {
      setError("कृपया राज्य, जिला और फसल तीनों भरें");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [priceRes, marketRes] = await Promise.all([
        axios.get<PriceData>("http://127.0.0.1:5001/mandi-prices", { params: { state, district, commodity } }),
        axios.get<MarketData>("http://127.0.0.1:5001/market-comparison", { params: { state, district, commodity } })
      ]);
      setData(priceRes.data);
      setMarketData(marketRes.data);
    } catch (err) {
      setError("डेटा लोड करने में समस्या आई। कृपया पुनः प्रयास करें।");
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string): string => {
    if (trend === "increasing") return "📈";
    if (trend === "decreasing") return "📉";
    return "➖";
  };

  const getTrendColor = (trend: string): string => {
    if (trend === "increasing") return "from-green-500 to-emerald-600";
    if (trend === "decreasing") return "from-red-500 to-rose-600";
    return "from-gray-500 to-slate-600";
  };

  const getTrendBg = (trend: string): string => {
    if (trend === "increasing") return "bg-green-50";
    if (trend === "decreasing") return "bg-red-50";
    return "bg-gray-50";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-x-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br from-green-300/40 to-emerald-400/40 rounded-full mix-blend-multiply filter blur-3xl animate-blob" style={{ transform: `translateY(${scrollY * 0.1}px)` }}></div>
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-gradient-to-br from-teal-300/40 to-cyan-400/40 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000" style={{ transform: `translateY(${scrollY * -0.15}px)` }}></div>
        <div className="absolute top-1/2 left-1/2 w-[500px] h-[500px] bg-gradient-to-br from-lime-300/40 to-green-400/40 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000" style={{ transform: `translate(-50%, -50%) translateY(${scrollY * 0.2}px)` }}></div>
        <div className="absolute top-20 left-[10%] w-16 h-16 border-4 border-green-300/30 rounded-lg animate-float-rotate"></div>
        <div className="absolute top-40 right-[15%] w-12 h-12 border-4 border-emerald-300/30 rounded-full animate-float-rotate animation-delay-1000"></div>
        <div className="absolute bottom-32 left-[20%] w-20 h-20 border-4 border-teal-300/30 rounded-lg animate-float-rotate animation-delay-2000"></div>
        <div className="absolute top-1/3 right-[25%] w-14 h-14 border-4 border-lime-300/30 rounded-full animate-float-rotate animation-delay-3000"></div>
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02]"></div>
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-green-100/10 to-transparent animate-pulse-slow"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* HERO SLIDER */}
        <div className="relative w-full h-[280px] md:h-[480px] rounded-3xl overflow-hidden shadow-2xl mb-12 bg-gradient-to-br from-green-100 to-emerald-100 group">
          <div className="absolute inset-0 bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-gradient-x"></div>
          <div className="absolute inset-[3px] rounded-3xl overflow-hidden">
            {heroSlides.map((slide, index) => (
              <div key={index} className={`absolute inset-0 transition-all duration-1000 ${index === currentSlide ? "opacity-100 z-10 scale-100" : "opacity-0 z-0 scale-110"}`}>
                <img src={slide.image} alt={slide.title} className="w-full h-full object-cover transition-transform duration-[5000ms] hover:scale-105" loading="eager" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-green-900/30 via-transparent to-emerald-900/30"></div>
                <div className="absolute inset-0 bg-scanline opacity-10 animate-scanline"></div>
                <div className={`absolute inset-0 flex flex-col items-center justify-center text-center px-6 transition-all duration-1000 ${index === currentSlide ? "animate-fadeInUp" : "translate-y-10 opacity-0"}`}>
                  <div className="text-7xl md:text-8xl mb-5 animate-bounce-gentle drop-shadow-2xl">🌾</div>
                  <h1 className="text-5xl md:text-7xl font-black text-white drop-shadow-2xl mb-3 animate-glow-pulse bg-gradient-to-r from-white via-green-100 to-white bg-clip-text text-transparent animate-gradient-x">मंडी मूल्य दर्शक</h1>
                  <div className="h-1 w-32 bg-gradient-to-r from-transparent via-green-400 to-transparent mb-4 animate-width-pulse"></div>
                  <p className="text-green-200 text-xl md:text-2xl font-semibold animate-text-shimmer bg-gradient-to-r from-green-200 via-emerald-100 to-green-200 bg-clip-text text-transparent bg-[length:200%_auto]">भारत भर में कृषि उत्पादों की वास्तविक समय कीमतें</p>
                  <h2 className={`mt-8 text-3xl md:text-5xl font-bold text-white drop-shadow-lg transition-all duration-1000 ${index === currentSlide ? "animate-slideInLeft" : "translate-x-10 opacity-0"}`}>{slide.title}</h2>
                  <p className={`text-emerald-200 mt-3 text-lg md:text-xl font-medium transition-all duration-1000 ${index === currentSlide ? "animate-slideInRight" : "-translate-x-10 opacity-0"}`}>{slide.subtitle}</p>
                </div>
              </div>
            ))}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-20">
              {heroSlides.map((_, index) => (
                <button key={index} onClick={() => setCurrentSlide(index)} className={`h-2.5 rounded-full transition-all duration-500 ${index === currentSlide ? "w-12 bg-gradient-to-r from-green-400 to-emerald-400 shadow-lg shadow-green-400/50 scale-110" : "w-2.5 bg-white/40 hover:bg-white/70 hover:w-4"}`} />
              ))}
            </div>
          </div>
        </div>

        {/* Search Card */}
        <div ref={searchCardRef.elementRef} className={`backdrop-blur-xl bg-white/90 rounded-3xl shadow-2xl p-8 md:p-12 mb-12 border border-green-200/50 relative overflow-hidden group transition-all duration-700 ${searchCardRef.isVisible ? "animate-slideInUp opacity-100" : "opacity-0 translate-y-20"}`}>
          <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-transparent to-emerald-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent animate-shimmer-slow"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl blur-lg opacity-50 animate-pulse-slow"></div>
                <div className="relative w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl flex items-center justify-center text-3xl shadow-xl animate-bounce-gentle hover:rotate-12 transition-transform duration-300">🔍</div>
              </div>
              <div>
                <h2 className="text-3xl font-black bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent animate-gradient-x">खोज शुरू करें</h2>
                <p className="text-gray-600 text-base font-medium mt-1">अपने क्षेत्र की मंडी कीमतें जानें</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8 mb-8">
              {/* State */}
              <div className="group/input relative">
                <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2 transition-all duration-300 group-hover/input:text-green-600 group-hover/input:translate-x-1">
                  <span className="text-2xl transition-all duration-300 group-hover/input:scale-125 group-hover/input:rotate-12">📍</span>
                  <span className="relative">राज्य / State<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-green-500 group-hover/input:w-full transition-all duration-300"></span></span>
                </label>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-2xl opacity-0 group-hover/input:opacity-100 transition-opacity duration-300 blur-sm"></div>
                  <input type="text" placeholder="जैसे: पंजाब, हरियाणा, उत्तर प्रदेश" className="relative w-full border-2 border-gray-200 rounded-2xl p-4 pl-14 text-lg focus:outline-none focus:border-green-400 focus:ring-4 focus:ring-green-100 transition-all duration-300 shadow-sm hover:shadow-lg hover:border-green-300 hover:-translate-y-0.5 bg-white/80 backdrop-blur-sm" value={state} onChange={(e) => { setState(e.target.value); setShowStateDropdown(true); }} onFocus={() => setShowStateDropdown(true)} onBlur={() => setShowStateDropdown(false)} />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl transition-all duration-300 group-hover/input:scale-110 group-hover/input:rotate-12">🏛️</div>
                  {showStateDropdown && (
                    <div className="absolute z-50 w-full mt-3 bg-white/95 backdrop-blur-xl border-2 border-green-200 rounded-2xl shadow-2xl max-h-64 overflow-y-auto animate-dropdownSlide-advanced">
                      <div className="sticky top-0 bg-gradient-to-r from-green-50 to-emerald-50 p-3 border-b border-green-200"><p className="text-xs font-bold text-green-700">राज्य चुनें ({filteredStates.length})</p></div>
                      {filteredStates.map((s, idx) => (
                        <div key={idx} className="px-5 py-3 hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 cursor-pointer transition-all duration-200 border-b border-gray-100 last:border-b-0 hover:translate-x-2 hover:font-bold group/item" onMouseDown={(e) => { e.preventDefault(); setState(s); setShowStateDropdown(false); }}>
                          <span className="font-semibold text-gray-800 group-hover/item:text-green-700 transition-colors duration-200">{s}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* District */}
              <div className="group/input relative">
                <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2 transition-all duration-300 group-hover/input:text-green-600 group-hover/input:translate-x-1">
                  <span className="text-2xl transition-all duration-300 group-hover/input:scale-125 group-hover/input:rotate-12">🏘️</span>
                  <span className="relative">जिला / District<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-green-500 group-hover/input:w-full transition-all duration-300"></span></span>
                </label>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-2xl opacity-0 group-hover/input:opacity-100 transition-opacity duration-300 blur-sm"></div>
                  <input type="text" placeholder="जैसे: लुधियाना, अमृतसर" className="relative w-full border-2 border-gray-200 rounded-2xl p-4 pl-14 text-lg focus:outline-none focus:border-green-400 focus:ring-4 focus:ring-green-100 transition-all duration-300 shadow-sm hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:border-green-300 hover:-translate-y-0.5 bg-white/80 backdrop-blur-sm" value={district} onChange={(e) => { setDistrict(e.target.value); setShowDistrictDropdown(true); }} onFocus={() => setShowDistrictDropdown(true)} onBlur={(e) => { if (!e.currentTarget.parentElement?.querySelector(".district-item")?.contains(e.relatedTarget as Node)) setShowDistrictDropdown(false); }} />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl transition-all duration-300 group-hover/input:scale-110 group-hover/input:rotate-12">🏙️</div>
                  {showDistrictDropdown && (
                    <div className="absolute z-50 w-full mt-3 bg-white/95 backdrop-blur-xl border-2 border-green-200 rounded-2xl shadow-2xl max-h-64 overflow-y-auto animate-dropdownSlide-advanced">
                      <div className="sticky top-0 bg-gradient-to-r from-green-50 to-emerald-50 p-3 border-b border-green-200"><p className="text-xs font-bold text-green-700">जिला चुनें ({filteredDistricts.length})</p></div>
                      {filteredDistricts.map((d, idx) => (
                        <div key={idx} className="district-item px-5 py-3 hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 cursor-pointer transition-all duration-200 border-b border-gray-100 last:border-b-0 hover:translate-x-2 hover:font-bold group/item" onMouseDown={(e) => { e.preventDefault(); setDistrict(d); setShowDistrictDropdown(false); }}>
                          <span className="font-semibold text-gray-800 group-hover/item:text-green-700 transition-colors duration-200">{d}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Commodity */}
              <div className="group/input relative">
                <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2 transition-all duration-300 group-hover/input:text-green-600 group-hover/input:translate-x-1">
                  <span className="text-2xl transition-all duration-300 group-hover/input:scale-125 group-hover/input:rotate-12">🌱</span>
                  <span className="relative">फसल / Commodity<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-green-500 group-hover/input:w-full transition-all duration-300"></span></span>
                </label>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-2xl opacity-0 group-hover/input:opacity-100 transition-opacity duration-300 blur-sm"></div>
                  <input type="text" placeholder="जैसे: गेहूं, चावल, कपास" className="relative w-full border-2 border-gray-200 rounded-2xl p-4 pl-14 text-lg focus:outline-none focus:border-green-400 focus:ring-4 focus:ring-green-100 transition-all duration-300 shadow-sm hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:border-green-300 hover:-translate-y-0.5 bg-white/80 backdrop-blur-sm" value={commodity} onChange={(e) => { setCommodity(e.target.value); setShowCommodityDropdown(true); }} onFocus={() => setShowCommodityDropdown(true)} onBlur={() => setShowCommodityDropdown(false)} />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl transition-all duration-300 group-hover/input:scale-110 group-hover/input:rotate-12">🌾</div>
                  {showCommodityDropdown && (
                    <div className="absolute z-50 w-full mt-3 bg-white/95 backdrop-blur-xl border-2 border-green-200 rounded-2xl shadow-2xl max-h-64 overflow-y-auto animate-dropdownSlide-advanced">
                      <div className="sticky top-0 bg-gradient-to-r from-green-50 to-emerald-50 p-3 border-b border-green-200"><p className="text-xs font-bold text-green-700">फसल चुनें ({filteredCommodities.length})</p></div>
                      {filteredCommodities.map((c, idx) => (
                        <div key={idx} className="px-5 py-3 hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 cursor-pointer transition-all duration-200 border-b border-gray-100 last:border-b-0 hover:translate-x-2 hover:font-bold group/item" onMouseDown={(e) => { e.preventDefault(); setCommodity(c); setShowCommodityDropdown(false); }}>
                          <span className="font-semibold text-gray-800 group-hover/item:text-green-700 transition-colors duration-200">{c}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button onClick={fetchPrices} disabled={loading} className="group/btn relative w-full bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 text-white font-bold text-xl px-10 py-6 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden animate-gradient-x" style={{ backgroundSize: '200% auto' }}>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000"></div>
              <span className="relative flex items-center justify-center gap-4">
                {loading ? (
                  <>
                    <span className="animate-spin text-3xl">⏳</span>
                    <span className="animate-pulse text-lg">डेटा लोड हो रहा है...</span>
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-white rounded-full animate-bounce animation-delay-200"></span>
                      <span className="w-2 h-2 bg-white rounded-full animate-bounce animation-delay-400"></span>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-3xl transition-all duration-300 group-hover/btn:scale-125 group-hover/btn:rotate-12">🚀</span>
                    <span className="tracking-wide">मंडी कीमतें देखें</span>
                    <span className="text-3xl transition-transform duration-300 group-hover/btn:translate-x-2">→</span>
                  </>
                )}
              </span>
            </button>

            {error && (
              <div className="mt-6 bg-gradient-to-r from-red-50 via-rose-50 to-red-50 border-2 border-red-300 text-red-700 px-6 py-5 rounded-2xl flex items-center gap-4 shadow-lg animate-shake-horizontal">
                <span className="text-3xl animate-bounce">⚠️</span>
                <span className="font-bold text-base">{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* ─── RESULTS ─────────────────────────────────────── */}
        {data && (
          <div className="space-y-12">

            {/* Stats Cards */}
            <div ref={statsRef.elementRef} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: "💰", label: "आज की कीमत", value: `₹${data.today_price}`, subtext: "प्रति क्विंटल", badge: "LIVE", gradient: "from-blue-400 to-cyan-500", bg: "from-blue-50 to-cyan-50", border: "border-blue-300", delay: 0 },
                { icon: "📉", label: "न्यूनतम मूल्य", value: `₹${data.min_price}`, subtext: "सबसे कम दर्ज", badge: "MIN", gradient: "from-red-400 to-rose-500", bg: "from-red-50 to-rose-50", border: "border-red-300", delay: 100 },
                { icon: "📈", label: "अधिकतम मूल्य", value: `₹${data.max_price}`, subtext: "सबसे अधिक दर्ज", badge: "MAX", gradient: "from-green-400 to-emerald-500", bg: "from-green-50 to-emerald-50", border: "border-green-300", delay: 200 },
                { icon: getTrendIcon(data.trend), label: "बाजार ट्रेंड", value: data.trend === 'increasing' ? 'बढ़ रहा' : data.trend === 'decreasing' ? 'गिर रहा' : 'स्थिर', subtext: "वर्तमान दिशा", badge: data.trend.toUpperCase(), gradient: data.trend === 'increasing' ? "from-green-400 to-emerald-500" : data.trend === 'decreasing' ? "from-red-400 to-rose-500" : "from-gray-400 to-slate-500", bg: data.trend === 'increasing' ? "from-green-50 to-emerald-50" : data.trend === 'decreasing' ? "from-red-50 to-rose-50" : "from-gray-50 to-slate-50", border: data.trend === 'increasing' ? "border-green-300" : data.trend === 'decreasing' ? "border-red-300" : "border-gray-300", delay: 300 }
              ].map((card, idx) => (
                <div key={idx} className={`group backdrop-blur-xl bg-gradient-to-br ${card.bg} rounded-3xl shadow-xl p-6 border-2 ${card.border} transition-all duration-700 hover:shadow-2xl hover:-translate-y-3 relative overflow-hidden ${statsRef.isVisible ? "animate-cardReveal opacity-100" : "opacity-0 translate-y-10"}`} style={{ animationDelay: `${card.delay}ms` }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  <div className="absolute top-2 right-2 w-2 h-2 bg-white/40 rounded-full animate-ping"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="relative">
                        <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} rounded-full blur-md opacity-50 animate-pulse-slow`}></div>
                        <span className="relative text-5xl transition-all duration-500 group-hover:scale-125 group-hover:rotate-12 inline-block animate-bounce-gentle">{card.icon}</span>
                      </div>
                      <span className={`text-xs font-bold bg-gradient-to-r ${card.gradient} text-white px-4 py-1.5 rounded-full shadow-lg animate-pulse-slow`}>{card.badge}</span>
                    </div>
                    <div className="text-sm font-bold text-gray-600 mb-3 uppercase tracking-wide">{card.label}</div>
                    <div className={`text-4xl font-black bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent mb-2 transition-all duration-500 group-hover:scale-110`}>{card.value}</div>
                    <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">{card.subtext}</div>
                    <div className="mt-4 h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div className={`h-full bg-gradient-to-r ${card.gradient} animate-progress-bar`}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Alerts */}
            <div ref={alertsRef.elementRef} className={`transition-all duration-700 ${alertsRef.isVisible ? "animate-slideInUp opacity-100" : "opacity-0 translate-y-20"}`}>
              <PriceAlerts state={state} commodity={commodity} currentPrice={data.today_price} />
            </div>

            {/* Market Comparison */}
            {marketData && (
              <div ref={marketRef.elementRef} className={`backdrop-blur-xl bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-50 rounded-3xl shadow-2xl p-8 md:p-12 border-2 border-orange-300 relative overflow-hidden group transition-all duration-700 ${marketRef.isVisible ? "animate-scaleIn opacity-100" : "opacity-0 scale-95"}`}>
                <div className="absolute inset-0 bg-gradient-to-br from-orange-100/30 via-transparent to-yellow-100/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent animate-shimmer-slow"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-5 mb-10">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl blur-xl opacity-50 animate-pulse-slow"></div>
                      <div className="relative w-20 h-20 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center text-4xl shadow-2xl animate-bounce-gentle hover:rotate-12 transition-transform duration-300">📊</div>
                    </div>
                    <div>
                      <h3 className="text-4xl font-black bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent animate-gradient-x">बाजार तुलना</h3>
                      <p className="text-gray-600 font-medium text-lg mt-1">विभिन्न मंडियों में कीमतों की तुलना</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-8 mb-10">
                    {[
                      { icon: "🏆", badge: "BEST", title: "सबसे अच्छी कीमत", price: marketData.best_market.price, market: marketData.best_market.market, district: marketData.best_market.district, gradient: "from-green-400 to-emerald-500", bg: "from-green-100 to-emerald-100", border: "border-green-400", delay: 0 },
                      { icon: "📊", badge: "AVG", title: "औसत कीमत", price: marketData.average_price, market: `${marketData.total_markets} मंडियां`, district: "", gradient: "from-blue-400 to-cyan-500", bg: "from-blue-100 to-cyan-100", border: "border-blue-400", delay: 150 },
                      { icon: "📉", badge: "LOW", title: "सबसे कम कीमत", price: marketData.worst_market.price, market: marketData.worst_market.market, district: marketData.worst_market.district, gradient: "from-red-400 to-rose-500", bg: "from-red-100 to-rose-100", border: "border-red-400", delay: 300 }
                    ].map((card, idx) => (
                      <div key={idx} className={`bg-gradient-to-br ${card.bg} border-2 ${card.border} rounded-3xl p-7 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 relative overflow-hidden group/card animate-slideInUp`} style={{ animationDelay: `${card.delay}ms` }}>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/card:translate-x-full transition-transform duration-1000"></div>
                        <div className="relative z-10">
                          <div className="flex items-center justify-between mb-4">
                            <span className="relative text-4xl transition-transform duration-300 group-hover/card:scale-125 group-hover/card:rotate-12 inline-block animate-bounce-gentle">{card.icon}</span>
                            <span className={`text-xs font-bold bg-gradient-to-r ${card.gradient} text-white px-4 py-1.5 rounded-full shadow-lg`}>{card.badge}</span>
                          </div>
                          <div className={`text-sm font-bold bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent mb-2 uppercase tracking-wide`}>{card.title}</div>
                          <div className="text-4xl font-black text-gray-900 mb-3">₹{card.price}</div>
                          <div className="text-sm font-bold text-gray-700">{card.market}</div>
                          {card.district && <div className="text-xs text-gray-600 mt-1 font-medium">{card.district}</div>}
                          <div className="mt-4 h-1 bg-gray-300 rounded-full overflow-hidden">
                            <div className={`h-full bg-gradient-to-r ${card.gradient} animate-progress-bar`}></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-gradient-to-r from-yellow-100 via-amber-100 to-yellow-100 border-l-4 border-yellow-500 p-6 rounded-2xl mb-10 shadow-lg">
                    <div className="flex items-center gap-4">
                      <span className="text-4xl animate-bounce">💡</span>
                      <div>
                        <p className="text-yellow-900 font-black text-xl mb-1">मूल्य अंतर: ₹{marketData.price_difference}</p>
                        <p className="text-yellow-800 text-base font-semibold">सबसे अच्छी और सबसे खराब मंडी में इतना अंतर है!</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 shadow-inner overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-orange-300">
                          <th className="text-left p-4 font-black text-gray-700 uppercase text-sm tracking-wide">क्रम</th>
                          <th className="text-left p-4 font-black text-gray-700 uppercase text-sm tracking-wide">मंडी का नाम</th>
                          <th className="text-left p-4 font-black text-gray-700 uppercase text-sm tracking-wide">जिला</th>
                          <th className="text-left p-4 font-black text-gray-700 uppercase text-sm tracking-wide">कीमत (₹)</th>
                          <th className="text-left p-4 font-black text-gray-700 uppercase text-sm tracking-wide">तारीख</th>
                          <th className="text-left p-4 font-black text-gray-700 uppercase text-sm tracking-wide">नेविगेशन</th>
                        </tr>
                      </thead>
                      <tbody>
                        {marketData.all_markets.map((market, index) => (
                          <tr key={index} className="border-b border-gray-200 hover:bg-gradient-to-r hover:from-yellow-50 hover:to-orange-50 transition-all duration-300 group/row animate-tableRow" style={{ animationDelay: `${index * 50}ms` }}>
                            <td className="p-4">
                              <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white font-black text-sm shadow-lg">{index + 1}</div>
                            </td>
                            <td className="p-4 font-bold text-gray-800">{market.market}</td>
                            <td className="p-4 text-gray-600 font-medium">{market.district}</td>
                            <td className="p-4">
                              <span className={`text-2xl font-black ${market.price === marketData.best_market.price ? 'text-green-600' : market.price === marketData.worst_market.price ? 'text-red-600' : 'text-gray-700'}`}>₹{market.price}</span>
                            </td>
                            <td className="p-4 text-sm text-gray-600 font-medium">{market.date}</td>
                            <td className="p-4">
                              <a href={`https://www.google.com/maps/search/${encodeURIComponent(market.market + ' ' + market.district + ' ' + state)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 shadow-md hover:shadow-xl hover:scale-110">
                                <span className="text-lg">🗺️</span>
                                <span>Navigate</span>
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Premium Chart */}
            <div ref={chartRef.elementRef} className={`backdrop-blur-xl bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 rounded-3xl shadow-2xl p-8 md:p-12 border-2 border-purple-300 relative overflow-hidden group transition-all duration-700 ${chartRef.isVisible ? "animate-scaleIn opacity-100" : "opacity-0 scale-95"}`}>
              <div className="absolute inset-0 bg-gradient-to-br from-purple-100/30 via-transparent to-pink-100/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-shimmer-slow"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-5 mb-10">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl blur-xl opacity-50 animate-pulse-slow"></div>
                    <div className="relative w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center text-4xl shadow-2xl animate-bounce-gentle hover:rotate-12 transition-transform duration-300">📈</div>
                  </div>
                  <div>
                    <h3 className="text-4xl font-black bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent animate-gradient-x">मूल्य इतिहास</h3>
                    <p className="text-gray-600 font-medium text-lg mt-1">पिछले दिनों का रिकॉर्ड</p>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-8 shadow-inner">
                  <div className="h-96">
                    <Line
                      data={{
                        labels: data.graph.dates,
                        datasets: [{
                          label: "मोडल प्राइस (₹)",
                          data: data.graph.prices,
                          borderColor: "rgb(168, 85, 247)",
                          backgroundColor: "rgba(168, 85, 247, 0.1)",
                          borderWidth: 3,
                          tension: 0.4,
                          fill: true,
                          pointRadius: 6,
                          pointHoverRadius: 12,
                          pointBackgroundColor: "rgb(168, 85, 247)",
                          pointBorderColor: "#fff",
                          pointBorderWidth: 3,
                          pointHoverBackgroundColor: "#fff",
                          pointHoverBorderColor: "rgb(168, 85, 247)",
                          pointHoverBorderWidth: 4
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: true, position: "top", labels: { font: { size: 16, weight: "bold", family: "system-ui" }, padding: 20, color: "#374151", usePointStyle: true, pointStyle: "circle" } },
                          tooltip: { backgroundColor: "rgba(0,0,0,0.9)", padding: 16, titleFont: { size: 16, weight: "bold" }, bodyFont: { size: 15 }, borderColor: "rgb(168,85,247)", borderWidth: 2, displayColors: true, callbacks: { label: (context) => `कीमत: ₹${context.parsed.y}` } }
                        },
                        scales: {
                          y: { beginAtZero: false, grid: { color: "rgba(0,0,0,0.05)", lineWidth: 1 }, border: { display: false }, ticks: { callback: (value) => "₹" + value, font: { size: 13, weight: "600" }, color: "#6B7280", padding: 10 } },
                          x: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 13, weight: "600" }, color: "#6B7280", padding: 10 } }
                        },
                        interaction: { intersect: false, mode: "index" }
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ✅ 🔮 Predictor Button — chart ke baad, space-y-12 div ke andar */}
            <div className="flex justify-center">
              <button
                onClick={() => setShowPredictor(!showPredictor)}
                className="group relative bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 hover:from-purple-600 hover:via-pink-600 hover:to-rose-600 text-white font-bold text-xl px-12 py-6 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-500 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <span className="relative flex items-center gap-4">
                  <span className="text-3xl">{showPredictor ? "❌" : "🔮"}</span>
                  <span>{showPredictor ? "Predictor Band Karo" : "Future Price Predict Karo"}</span>
                  <span className="text-3xl">{showPredictor ? "" : "→"}</span>
                </span>
              </button>
            </div>

            {/* MandiPredictor — button click pe show */}
            {/* {showPredictor && <MandiPredictor />} */}

            {showPredictor && (
  <MandiPredictor
    stateName={state}
    districtName={district}
    commodityName={commodity}
  />
)}

          </div>
        )}
        {/* ─── RESULTS END ──────────────────────────────────── */}

        {/* Empty State */}
        {!data && !loading && (
          <div ref={emptyStateRef.elementRef} className={`backdrop-blur-xl bg-gradient-to-br from-white via-green-50 to-emerald-50 rounded-3xl shadow-2xl p-12 md:p-20 text-center border-2 border-green-300 relative overflow-hidden group transition-all duration-700 ${emptyStateRef.isVisible ? "animate-scaleIn opacity-100" : "opacity-0 scale-95"}`}>
            <div className="absolute inset-0 bg-gradient-to-br from-green-100/20 via-transparent to-emerald-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            <div className="relative z-10">
              <div className="relative inline-block mb-8">
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full blur-2xl opacity-30 animate-pulse-slow"></div>
                <div className="relative text-9xl md:text-[10rem] animate-bounce-gentle drop-shadow-2xl">🌾</div>
              </div>
              <h3 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent mb-6 animate-gradient-x">स्वागत है मंडी मूल्य दर्शक में</h3>
              <div className="h-1 w-48 mx-auto bg-gradient-to-r from-transparent via-green-500 to-transparent mb-8 animate-width-pulse"></div>
              <p className="text-gray-600 text-xl md:text-2xl mb-12 max-w-3xl mx-auto font-medium leading-relaxed">ऊपर दिए गए फॉर्म में राज्य, जिला और फसल का नाम चुनें और वास्तविक समय की मंडी कीमतें देखें</p>
              <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
                {[
                  { icon: "✅", text: "100% सटीक डेटा", gradient: "from-yellow-400 to-emerald-500", delay: 0 },
                  { icon: "⚡", text: "तुरंत परिणाम", gradient: "from-yellow-400 to-emerald-500", delay: 100 },
                  { icon: "🔒", text: "सुरक्षित", gradient: "from-yellow-400 to-emerald-500", delay: 200 }
                ].map((badge, idx) => (
                  <div key={idx} className={`flex items-center gap-3 bg-gradient-to-r ${badge.gradient} px-6 py-3 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-xl shadow-lg text-white font-bold animate-slideInUp`} style={{ animationDelay: `${badge.delay}ms` }}>
                    <span className="text-2xl">{badge.icon}</span>
                    <span className="text-base">{badge.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInUp { from { opacity: 0; transform: translateY(60px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInLeft { from { opacity: 0; transform: translateX(-60px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes slideInRight { from { opacity: 0; transform: translateX(60px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes dropdownSlide-advanced { from { opacity: 0; transform: translateY(-15px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shake-horizontal { 0%, 100% { transform: translateX(0); } 10%, 30%, 50%, 70%, 90% { transform: translateX(-8px); } 20%, 40%, 60%, 80% { transform: translateX(8px); } }
        @keyframes blob { 0%, 100% { transform: translate(0,0) scale(1); } 25% { transform: translate(30px,-50px) scale(1.15); } 50% { transform: translate(-40px,30px) scale(0.95); } 75% { transform: translate(60px,60px) scale(1.08); } }
        @keyframes float-rotate { 0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.4; } 50% { transform: translateY(-30px) rotate(180deg); opacity: 0.8; } }
        @keyframes bounce-gentle { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }
        @keyframes glow-pulse { 0%, 100% { filter: drop-shadow(0 0 10px rgba(255,255,255,0.5)); } 50% { filter: drop-shadow(0 0 25px rgba(255,255,255,0.9)); } }
        @keyframes gradient-x { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        @keyframes width-pulse { 0%, 100% { width: 8rem; } 50% { width: 12rem; } }
        @keyframes shimmer-slow { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        @keyframes text-shimmer { 0% { background-position: 0% center; } 100% { background-position: 200% center; } }
        @keyframes scanline { 0% { transform: translateY(-100%); } 100% { transform: translateY(100%); } }
        @keyframes cardReveal { from { opacity: 0; transform: translateY(30px) rotateX(-15deg); } to { opacity: 1; transform: translateY(0) rotateX(0deg); } }
        @keyframes progress-bar { 0% { width: 0%; } 100% { width: 100%; } }
        @keyframes tableRow { from { opacity: 0; transform: translateX(-30px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes pulse-slow { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }

        .animate-fadeInUp { animation: fadeInUp 0.8s ease-out; }
        .animate-slideInUp { animation: slideInUp 0.8s ease-out; }
        .animate-slideInLeft { animation: slideInLeft 0.8s ease-out; }
        .animate-slideInRight { animation: slideInRight 0.8s ease-out; }
        .animate-scaleIn { animation: scaleIn 0.7s ease-out; }
        .animate-dropdownSlide-advanced { animation: dropdownSlide-advanced 0.4s ease-out; }
        .animate-shake-horizontal { animation: shake-horizontal 0.6s ease-in-out; }
        .animate-blob { animation: blob 8s infinite; }
        .animate-float-rotate { animation: float-rotate 4s ease-in-out infinite; }
        .animate-bounce-gentle { animation: bounce-gentle 3s ease-in-out infinite; }
        .animate-glow-pulse { animation: glow-pulse 2.5s ease-in-out infinite; }
        .animate-gradient-x { animation: gradient-x 3s ease infinite; }
        .animate-width-pulse { animation: width-pulse 2s ease-in-out infinite; }
        .animate-shimmer-slow { animation: shimmer-slow 3s linear infinite; }
        .animate-text-shimmer { animation: text-shimmer 3s linear infinite; }
        .animate-scanline { animation: scanline 4s linear infinite; }
        .animate-cardReveal { animation: cardReveal 0.8s ease-out forwards; }
        .animate-progress-bar { animation: progress-bar 2s ease-out; }
        .animate-tableRow { animation: tableRow 0.5s ease-out forwards; }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }

        .bg-grid-pattern { background-image: linear-gradient(rgba(16,185,129,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.1) 1px, transparent 1px); background-size: 50px 50px; }
        .bg-scanline { background: linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%); height: 200%; }
        .bg-gradient-radial { background: radial-gradient(circle at center, var(--tw-gradient-stops)); }

        .animation-delay-100 { animation-delay: 0.1s; }
        .animation-delay-200 { animation-delay: 0.2s; }
        .animation-delay-300 { animation-delay: 0.3s; }
        .animation-delay-400 { animation-delay: 0.4s; }
        .animation-delay-1000 { animation-delay: 1s; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-3000 { animation-delay: 3s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  );
};

export default MandiDashboard;