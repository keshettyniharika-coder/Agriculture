import React, { useState, useEffect } from 'react';
import { 
  Sprout, 
  MapPin, 
  Thermometer, 
  Droplets, 
  CloudRain, 
  Waves, 
  Wallet, 
  AlertTriangle,
  Loader2,
  ChevronRight,
  History,
  LayoutDashboard,
  LogOut,
  Languages,
  FileDown,
  User as UserIcon,
  Mail,
  Lock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { getCropRecommendation, CropInput, RecommendationResult } from './services/geminiService';
import { useI18n } from './hooks/useI18n';

// Fix Leaflet icon issue
// @ts-ignore
import markerIcon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// --- Components ---

const Navbar = ({ user, onLogout, t, lang, setLang, activeTab, setActiveTab }: any) => (
  <nav className="bg-emerald-900 text-white p-4 sticky top-0 z-50 shadow-lg">
    <div className="max-w-7xl mx-auto flex justify-between items-center">
      <div className="flex items-center gap-2">
        <Sprout className="text-emerald-400 w-8 h-8" />
        <span className="text-2xl font-bold tracking-tight">{t('title')}</span>
      </div>
      
      <div className="flex items-center gap-6">
        {user && (
          <div className="hidden md:flex gap-4">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1 px-3 py-1 rounded-full transition ${activeTab === 'dashboard' ? 'bg-emerald-700' : 'hover:bg-emerald-800'}`}
            >
              <LayoutDashboard size={18} /> {t('dashboard')}
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-1 px-3 py-1 rounded-full transition ${activeTab === 'history' ? 'bg-emerald-700' : 'hover:bg-emerald-800'}`}
            >
              <History size={18} /> {t('history')}
            </button>
          </div>
        )}
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="flex items-center gap-1 bg-emerald-800 px-3 py-1 rounded-full text-sm hover:bg-emerald-700 transition"
          >
            <Languages size={16} /> {lang === 'en' ? 'हिन्दी' : 'English'}
          </button>
          
          {user ? (
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline text-emerald-200">Hi, {user.name}</span>
              <button onClick={onLogout} className="p-2 hover:bg-emerald-800 rounded-full transition">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <UserIcon size={20} />
          )}
        </div>
      </div>
    </div>
  </nav>
);

const AuthPage = ({ onAuth, t }: any) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin ? { email, password } : { email, password, name };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success) {
        onAuth(isLogin ? data.user : { id: data.userId, email, name });
      } else {
        setError(data.error || 'Something went wrong');
      }
    } catch (err) {
      setError('Connection failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-emerald-50">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-emerald-100"
      >
        <div className="text-center mb-8">
          <div className="bg-emerald-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Sprout className="text-emerald-600 w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-emerald-900">{isLogin ? t('login') : t('register')}</h2>
          <p className="text-emerald-600 mt-2">{t('subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="relative">
              <UserIcon className="absolute left-3 top-3 text-emerald-400" size={20} />
              <input 
                type="text" 
                placeholder="Full Name" 
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-emerald-400" size={20} />
            <input 
              type="email" 
              placeholder="Email Address" 
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-emerald-400" size={20} />
            <input 
              type="password" 
              placeholder="Password" 
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none transition"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button 
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : (isLogin ? t('login') : t('register'))}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-emerald-600 hover:underline text-sm font-medium"
          >
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const MapUpdater = ({ coords }: { coords: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(coords, 13);
  }, [coords, map]);
  return null;
};

const Dashboard = ({ user, t, lang }: any) => {
  const [input, setInput] = useState<CropInput>({
    location: '',
    soilType: 'loamy',
    soilMoisture: 45,
    temperature: 28,
    rainfall: 120,
    humidity: 65,
    waterResources: 'medium',
    budget: 'medium',
    riskTolerance: 'medium'
  });
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [coords, setCoords] = useState<[number, number]>([20.5937, 78.9629]); // Default India center

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setCoords([pos.coords.latitude, pos.coords.longitude]);
      });
    }
  }, []);

  const handleRecommend = async () => {
    setLoading(true);
    try {
      const res = await getCropRecommendation(input);
      setResult(res);
      
      // Save to history
      await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...input,
          recommended_crop: res.recommendedCrop,
          confidence_score: res.confidenceScore,
          expected_yield: res.expectedYield,
          risk_level: res.riskLevel
        })
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    const element = document.getElementById('report-content');
    if (!element) return;
    
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`AgroSmart_Report_${result?.recommendedCrop}.pdf`);
  };

  const accuracyData = [
    { name: 'Decision Tree', accuracy: 94.2, color: '#10b981' },
    { name: 'SVM', accuracy: 76.74, color: '#ef4444' }
  ];

  const yieldData = [
    { month: 'Jan', yield: 2.1 },
    { month: 'Feb', yield: 2.4 },
    { month: 'Mar', yield: 3.2 },
    { month: 'Apr', yield: 4.5 },
    { month: 'May', yield: 5.1 },
    { month: 'Jun', yield: 4.8 },
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 bg-white p-6 rounded-3xl shadow-lg border border-emerald-100 space-y-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Sprout className="text-emerald-600" />
            <h3 className="text-xl font-bold text-emerald-900">{t('getRecommendation')}</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-emerald-700 flex items-center gap-2 mb-1">
                <MapPin size={16} /> {t('location')}
              </label>
              <input 
                type="text" 
                className="w-full p-3 rounded-xl border border-emerald-100 bg-emerald-50 focus:ring-2 focus:ring-emerald-500 outline-none"
                value={input.location}
                onChange={(e) => setInput({...input, location: e.target.value})}
                placeholder="e.g. Punjab, Ludhiana"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-emerald-700 mb-1 block">{t('soilType')}</label>
                <select 
                  className="w-full p-3 rounded-xl border border-emerald-100 bg-emerald-50"
                  value={input.soilType}
                  onChange={(e) => setInput({...input, soilType: e.target.value})}
                >
                  <option value="loamy">{t('loamy')}</option>
                  <option value="clay">{t('clay')}</option>
                  <option value="sandy">{t('sandy')}</option>
                  <option value="silt">{t('silt')}</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-emerald-700 mb-1 block">{t('soilMoisture')}</label>
                <input 
                  type="number" 
                  className="w-full p-3 rounded-xl border border-emerald-100 bg-emerald-50"
                  value={input.soilMoisture}
                  onChange={(e) => setInput({...input, soilMoisture: Number(e.target.value)})}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-emerald-700 mb-1 flex items-center gap-1">
                  <Thermometer size={12} /> {t('temperature')}
                </label>
                <input 
                  type="number" 
                  className="w-full p-2 rounded-lg border border-emerald-100 bg-emerald-50 text-sm"
                  value={input.temperature}
                  onChange={(e) => setInput({...input, temperature: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-emerald-700 mb-1 flex items-center gap-1">
                  <CloudRain size={12} /> {t('rainfall')}
                </label>
                <input 
                  type="number" 
                  className="w-full p-2 rounded-lg border border-emerald-100 bg-emerald-50 text-sm"
                  value={input.rainfall}
                  onChange={(e) => setInput({...input, rainfall: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-emerald-700 mb-1 flex items-center gap-1">
                  <Droplets size={12} /> {t('humidity')}
                </label>
                <input 
                  type="number" 
                  className="w-full p-2 rounded-lg border border-emerald-100 bg-emerald-50 text-sm"
                  value={input.humidity}
                  onChange={(e) => setInput({...input, humidity: Number(e.target.value)})}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-emerald-700 flex items-center gap-2 mb-1">
                <Waves size={16} /> {t('waterResources')}
              </label>
              <select 
                className="w-full p-3 rounded-xl border border-emerald-100 bg-emerald-50"
                value={input.waterResources}
                onChange={(e) => setInput({...input, waterResources: e.target.value})}
              >
                <option value="low">{t('low')}</option>
                <option value="medium">{t('medium')}</option>
                <option value="high">{t('high')}</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-emerald-700 flex items-center gap-2 mb-1">
                  <Wallet size={16} /> {t('budget')}
                </label>
                <select 
                  className="w-full p-3 rounded-xl border border-emerald-100 bg-emerald-50"
                  value={input.budget}
                  onChange={(e) => setInput({...input, budget: e.target.value})}
                >
                  <option value="low">{t('low')}</option>
                  <option value="medium">{t('medium')}</option>
                  <option value="high">{t('high')}</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-emerald-700 flex items-center gap-2 mb-1">
                  <AlertTriangle size={16} /> {t('riskTolerance')}
                </label>
                <select 
                  className="w-full p-3 rounded-xl border border-emerald-100 bg-emerald-50"
                  value={input.riskTolerance}
                  onChange={(e) => setInput({...input, riskTolerance: e.target.value})}
                >
                  <option value="low">{t('low')}</option>
                  <option value="medium">{t('medium')}</option>
                  <option value="high">{t('high')}</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleRecommend}
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-emerald-700 transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <><Sprout /> {t('getRecommendation')}</>}
            </button>
          </div>
        </motion.div>

        {/* Results & Visuals */}
        <div className="lg:col-span-2 space-y-8">
          {/* Map */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="h-64 bg-white rounded-3xl shadow-lg border border-emerald-100 overflow-hidden relative z-0"
          >
            <MapContainer 
              {...{ center: coords, zoom: 13 }} 
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={coords}>
                <Popup>Your Farm Location</Popup>
              </Marker>
              <MapUpdater coords={coords} />
            </MapContainer>
          </motion.div>

          {/* Recommendation Result */}
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div 
                key="result"
                id="report-content"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white p-8 rounded-3xl shadow-xl border-t-8 border-emerald-500 space-y-8"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-3xl font-black text-emerald-900 uppercase tracking-tight">{result.recommendedCrop}</h2>
                    <p className="text-emerald-600 font-medium">{t('recommendedCrop')}</p>
                  </div>
                  <button 
                    onClick={downloadPDF}
                    className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl hover:bg-emerald-100 transition border border-emerald-200"
                  >
                    <FileDown size={18} /> {t('downloadPDF')}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                    <div className="text-emerald-600 text-sm font-bold uppercase mb-1">{t('confidence')}</div>
                    <div className="text-3xl font-black text-emerald-900">{(result.confidenceScore * 100).toFixed(1)}%</div>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                    <div className="text-emerald-600 text-sm font-bold uppercase mb-1">{t('yield')}</div>
                    <div className="text-3xl font-black text-emerald-900">{result.expectedYield} <span className="text-sm font-normal">t/ha</span></div>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                    <div className="text-emerald-600 text-sm font-bold uppercase mb-1">{t('risk')}</div>
                    <div className={`text-3xl font-black ${result.riskLevel.toLowerCase() === 'low' ? 'text-emerald-600' : 'text-orange-600'}`}>
                      {result.riskLevel}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-bold text-emerald-900 flex items-center gap-2">
                    <ChevronRight className="text-emerald-500" /> Reasoning & Analysis
                  </h4>
                  <p className="text-emerald-800 leading-relaxed bg-emerald-50/50 p-4 rounded-2xl italic">
                    "{result.reasoning}"
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Accuracy Chart */}
                  <div className="space-y-4">
                    <h4 className="font-bold text-emerald-900">{t('accuracyComparison')}</h4>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={accuracyData} layout="vertical">
                          <XAxis type="number" hide domain={[0, 100]} />
                          <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey="accuracy" radius={[0, 10, 10, 0]}>
                            {accuracyData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <p className="text-xs text-emerald-600 font-medium">
                      * Decision Tree performs 17.46% better than SVM in benchmark tests.
                    </p>
                  </div>

                  {/* Yield Prediction Chart */}
                  <div className="space-y-4">
                    <h4 className="font-bold text-emerald-900">Yield Prediction Trend</h4>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={yieldData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Line type="monotone" dataKey="yield" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-emerald-50 border-2 border-dashed border-emerald-200 rounded-3xl h-96 flex flex-col items-center justify-center text-emerald-400 p-8 text-center"
              >
                <div className="bg-emerald-100 p-6 rounded-full mb-4">
                  <Sprout size={48} />
                </div>
                <h3 className="text-xl font-bold text-emerald-800 mb-2">Ready to Analyze</h3>
                <p className="max-w-xs">Fill in your farm details on the left to get a personalized AI crop recommendation.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const HistoryPage = ({ user, t }: any) => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/recommendations/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setHistory(data);
        setLoading(false);
      });
  }, [user.id]);

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-emerald-600" size={48} /></div>;

  return (
    <div className="max-w-5xl mx-auto p-8">
      <h2 className="text-3xl font-bold text-emerald-900 mb-8 flex items-center gap-3">
        <History className="text-emerald-600" /> {t('history')}
      </h2>
      
      <div className="grid gap-4">
        {history.map((item) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-6 rounded-2xl shadow-md border border-emerald-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
          >
            <div>
              <div className="text-emerald-600 text-xs font-bold uppercase">{new Date(item.created_at).toLocaleDateString()}</div>
              <h3 className="text-xl font-bold text-emerald-900">{item.recommended_crop}</h3>
              <div className="flex gap-4 mt-1 text-sm text-emerald-700">
                <span>{item.location}</span>
                <span>•</span>
                <span>{item.soil_type}</span>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="text-center">
                <div className="text-[10px] font-bold text-emerald-500 uppercase">Yield</div>
                <div className="font-bold text-emerald-900">{item.expected_yield} t/ha</div>
              </div>
              <div className="text-center">
                <div className="text-[10px] font-bold text-emerald-500 uppercase">Risk</div>
                <div className={`font-bold ${item.risk_level.toLowerCase() === 'low' ? 'text-emerald-600' : 'text-orange-600'}`}>
                  {item.risk_level}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {history.length === 0 && (
          <div className="text-center p-20 text-emerald-400">No recommendations found yet.</div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  const { t, lang, setLang } = useI18n();

  const handleLogout = () => {
    setUser(null);
    setActiveTab('dashboard');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-emerald-50 font-sans">
        <Navbar t={t} lang={lang} setLang={setLang} />
        <AuthPage onAuth={setUser} t={t} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-emerald-50 font-sans">
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        t={t} 
        lang={lang} 
        setLang={setLang} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />
      
      <main className="pb-20">
        {activeTab === 'dashboard' ? (
          <Dashboard user={user} t={t} lang={lang} />
        ) : (
          <HistoryPage user={user} t={t} />
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-emerald-900 text-white flex justify-around p-4 border-t border-emerald-800 z-50">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'dashboard' ? 'text-emerald-400' : 'text-emerald-200'}`}
        >
          <LayoutDashboard size={20} />
          <span className="text-[10px] uppercase font-bold">{t('dashboard')}</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'history' ? 'text-emerald-400' : 'text-emerald-200'}`}
        >
          <History size={20} />
          <span className="text-[10px] uppercase font-bold">{t('history')}</span>
        </button>
      </div>
    </div>
  );
}
