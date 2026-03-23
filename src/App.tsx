import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Heart, 
  Clock, 
  Menu, 
  X, 
  ChevronRight, 
  Info, 
  AlertCircle, 
  BookOpen, 
  Calculator as CalcIcon,
  Activity,
  TrendingUp,
  ShieldAlert,
  ArrowLeft,
  Share2,
  HelpCircle,
  User,
  Edit3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip 
} from 'recharts';
import { calculators } from './data/calculators';
import { Calculator, CalculatorInput } from './types/calculator';
import { db, auth } from './firebase';
import { MEDICAL_TERMS } from './constants/medicalTerms';
import { 
  collection, 
  addDoc, 
  doc, 
  setDoc, 
  updateDoc, 
  increment, 
  getDocs, 
  query, 
  orderBy, 
  limit,
  getDoc
} from 'firebase/firestore';

// --- Analytics Service ---

const logCalculatorUsage = async (calc: Calculator) => {
  try {
    const timestamp = new Date().toISOString();
    
    // 1. Log individual usage
    await addDoc(collection(db, 'usage_logs'), {
      calculatorId: calc.id,
      calculatorName: calc.name,
      timestamp,
      userId: auth.currentUser?.uid || 'anonymous'
    });

    // 2. Update aggregated stats
    const statsRef = doc(db, 'calculator_stats', calc.id);
    const statsDoc = await getDoc(statsRef);

    if (statsDoc.exists()) {
      await updateDoc(statsRef, {
        useCount: increment(1),
        lastUsed: timestamp
      });
    } else {
      await setDoc(statsRef, {
        calculatorId: calc.id,
        useCount: 1,
        lastUsed: timestamp
      });
    }
  } catch (error) {
    console.error('Error logging usage:', error);
  }
};

// --- Components ---

const MedicalTooltip = ({ text, children }: { text: string, children: React.ReactNode }) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div 
      className="relative inline-block group" 
      onMouseEnter={() => setIsVisible(true)} 
      onMouseLeave={() => setIsVisible(false)}
      onClick={(e) => {
        e.stopPropagation();
        setIsVisible(!isVisible);
      }}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute z-[100] bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-800 text-white text-xs rounded-xl shadow-xl border border-white/10"
          >
            <div className="relative">
              {text}
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45 -mb-1 border-r border-b border-white/10"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ResultChart = ({ value, label, color }: { value: number, label: string, color: string }) => {
  const data = [
    { name: label, value: value },
    { name: 'Khác', value: Math.max(0, 100 - value) }
  ];

  return (
    <div className="h-40 w-full mt-4 flex flex-col items-center justify-center">
      <div className="h-32 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="100%"
              startAngle={180}
              endAngle={0}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="#334155" />
            </Pie>
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
              itemStyle={{ color: '#fff' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="text-center -mt-8">
        <span className="text-3xl font-bold" style={{ color }}>{value}%</span>
        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{label}</p>
      </div>
    </div>
  );
};

const Header = ({ onSearch, onOpenMenu }: { onSearch: (q: string) => void, onOpenMenu: () => void }) => (
  <header className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm">
    <div className="flex items-center gap-3">
      <button onClick={onOpenMenu} className="p-1 hover:bg-slate-100 rounded-lg lg:hidden">
        <Menu className="w-6 h-6 text-slate-600" />
      </button>
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.hash = ''}>
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <CalcIcon className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-xl tracking-tight text-slate-800 hidden sm:inline">VietCalc</span>
      </div>
    </div>
    
    <div className="flex-1 max-w-md mx-2 sm:mx-4 relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
      <input 
        type="text" 
        placeholder="Tìm kiếm..." 
        className="w-full bg-slate-100 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none sm:placeholder:text-slate-400 placeholder:text-transparent"
        onChange={(e) => onSearch(e.target.value)}
      />
    </div>

    <div className="flex items-center gap-2">
      <button className="p-2 hover:bg-slate-100 rounded-full text-slate-600" onClick={() => window.location.hash = 'favorites'}>
        <Heart className="w-5 h-5" />
      </button>
    </div>
  </header>
);

interface CalculatorCardProps {
  key?: React.Key;
  calc: Calculator;
  isFavorite: boolean;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onClick: () => void;
}

const CalculatorCard = ({ calc, isFavorite, onToggleFavorite, onClick }: CalculatorCardProps) => (
  <div 
    onClick={onClick}
    className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group relative"
  >
    <button 
      onClick={(e) => onToggleFavorite(calc.id, e)}
      className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors ${isFavorite ? 'text-red-500 bg-red-50' : 'text-slate-300 hover:text-slate-400 hover:bg-slate-50'}`}
    >
      <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
    </button>
    <div className="mb-2 pr-8">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
        {calc.category}
      </span>
    </div>
    <h3 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors mb-1">{calc.shortName}</h3>
    <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">{calc.name}</p>
    <div className="mt-3 flex items-center text-blue-600 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
      Sử dụng ngay <ChevronRight className="w-3 h-3 ml-1" />
    </div>
  </div>
);

const CalculatorView = ({ calc, onBack }: { calc: Calculator, onBack: () => void }) => {
  const [values, setValues] = useState<Record<string, any>>({});
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const res = calc.calculate(values);
    setResult(res);
  }, [values, calc]);

  useEffect(() => {
    // Log usage when the calculator view is opened
    logCalculatorUsage(calc);
  }, [calc.id]);

  const handleInputChange = (id: string, val: any) => {
    setValues(prev => ({ ...prev, [id]: val }));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto p-4 pb-24"
    >
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 p-4 bg-white/80 backdrop-blur-lg border-t border-slate-200 shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kết quả nhanh</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-slate-900">{result?.score ?? '--'}</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase">điểm</span>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-sm font-bold truncate max-w-[150px] ${result?.colorClass || 'text-slate-900'}`}>
              {result?.interpretation || 'Đang tính...'}
            </p>
            <button 
              onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
              className="text-[10px] font-bold text-blue-600 uppercase"
            >
              Xem chi tiết
            </button>
          </div>
        </div>
      </div>

      <button 
        onClick={onBack} 
        className="mb-6 flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 text-slate-600 hover:text-slate-900 text-sm font-semibold shadow-sm transition-all active:scale-95"
      >
        <ArrowLeft className="w-4 h-4" /> Quay lại
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">{calc.name}</h1>
        <p className="text-slate-500 text-sm mb-4">{calc.description}</p>
        <div className="flex flex-wrap gap-3">
          {calc.creator && (
            <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <User className="w-3 h-3" /> Tác giả: {calc.creator}
            </div>
          )}
          <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <Edit3 className="w-3 h-3" /> Đóng góp: {calc.contributor || 'tritnq'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {calc.inputs.map((input) => {
            // Find if any part of the label matches a medical term
            const termMatch = Object.keys(MEDICAL_TERMS).find(term => input.label.includes(term));
            const helpText = input.helpText || (termMatch ? MEDICAL_TERMS[termMatch] : null);

            return (
              <div key={input.id} className="space-y-3">
                <div className="flex items-center gap-2">
                  <label className="block text-sm font-semibold text-slate-700">{input.label}</label>
                  {helpText && (
                    <MedicalTooltip text={helpText}>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help hover:text-blue-500 transition-colors" />
                    </MedicalTooltip>
                  )}
                </div>
                
                {input.type === 'radio' && (
                  <div className="grid grid-cols-1 gap-2">
                    {input.options?.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => handleInputChange(input.id, opt.value)}
                        className={`text-left px-4 py-3 rounded-xl border text-sm transition-all ${
                          values[input.id] === opt.value 
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-medium' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {input.type === 'boolean' && (
                  <div className="flex gap-2">
                    {[
                      { label: 'Có', value: true },
                      { label: 'Không', value: false }
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => handleInputChange(input.id, opt.value)}
                        className={`flex-1 px-4 py-3 rounded-xl border text-sm transition-all ${
                          values[input.id] === opt.value 
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-medium' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {input.type === 'number' && (
                  <div className="relative">
                    <input
                      type="number"
                      placeholder={input.placeholder}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      onChange={(e) => handleInputChange(input.id, e.target.value)}
                    />
                    {input.unit && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                        {input.unit}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6">
            <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-2xl overflow-hidden relative border border-white/10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full -ml-24 -mb-24 blur-3xl"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest">Kết quả chẩn đoán</h4>
                  <div className="flex gap-2">
                    <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                      <Share2 className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-6 mb-8">
                  <div className="flex-1">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-6xl font-black tracking-tighter">{result?.score ?? '--'}</span>
                      <span className="text-slate-500 text-sm font-bold uppercase">điểm</span>
                    </div>
                    {calc.maxScore && (
                      <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(Number(result?.score || 0) / calc.maxScore) * 100}%` }}
                          className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                        />
                      </div>
                    )}
                  </div>
                  
                  <div className="w-px h-16 bg-white/10 hidden sm:block"></div>
                  
                  <div className="flex-1 hidden sm:block">
                    <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase mb-2">
                      <Activity className="w-3 h-3" /> Trạng thái
                    </div>
                    <p className={`text-lg font-bold leading-tight ${result?.colorClass?.replace('text-', 'text-') || 'text-white'}`}>
                      {result?.interpretation}
                    </p>
                  </div>
                </div>

                <div className="sm:hidden mb-6">
                  <p className={`text-xl font-bold leading-tight ${result?.colorClass || 'text-white'}`}>
                    {result?.interpretation}
                  </p>
                </div>

                {result?.riskValue !== undefined && (
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/5 mb-6">
                    <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase mb-2">
                      <TrendingUp className="w-3 h-3" /> Biểu đồ nguy cơ
                    </div>
                    <ResultChart 
                      value={result.riskValue} 
                      label="Xác suất / Nguy cơ" 
                      color={result.colorClass?.includes('red') ? '#ef4444' : result.colorClass?.includes('yellow') ? '#eab308' : '#22c55e'} 
                    />
                  </div>
                )}

                {result?.recommendation && (
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-5 flex gap-4">
                    <ShieldAlert className="w-6 h-6 text-blue-400 shrink-0" />
                    <div>
                      <h5 className="text-blue-400 text-xs font-bold uppercase mb-1">Khuyến nghị lâm sàng</h5>
                      <p className="text-sm text-slate-200 leading-relaxed font-medium">
                        {result.recommendation}
                      </p>
                    </div>
                  </div>
                )}

                {calc.id === 'gcs' && result?.score !== undefined && Number(result.score) <= 8 && (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mt-6 bg-red-500/20 border border-red-500/40 rounded-2xl p-5 flex gap-4 items-center animate-pulse"
                  >
                    <AlertCircle className="w-8 h-8 text-red-500 shrink-0" />
                    <div>
                      <h5 className="text-red-500 text-xs font-bold uppercase mb-1">Cảnh báo khẩn cấp</h5>
                      <p className="text-lg font-black text-white leading-tight">
                        Chấn thương nặng - Cần đặt nội khí quản
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <section className="bg-white p-4 rounded-xl border border-slate-200">
                <h5 className="flex items-center text-sm font-bold text-slate-800 mb-2">
                  <Info className="w-4 h-4 mr-2 text-blue-500" /> Khi nào sử dụng
                </h5>
                <p className="text-sm text-slate-600 leading-relaxed">{calc.whenToUse}</p>
              </section>

              <section className="bg-white p-4 rounded-xl border border-slate-200">
                <h5 className="flex items-center text-sm font-bold text-slate-800 mb-2">
                  <AlertCircle className="w-4 h-4 mr-2 text-amber-500" /> Lưu ý & Cảnh báo
                </h5>
                <ul className="text-sm text-slate-600 space-y-2">
                  {calc.pearls.map((p, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-amber-500">•</span> {p}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="bg-white p-4 rounded-xl border border-slate-200">
                <h5 className="flex items-center text-sm font-bold text-slate-800 mb-2">
                  <BookOpen className="w-4 h-4 mr-2 text-slate-500" /> Tài liệu tham khảo
                </h5>
                <ul className="text-xs text-slate-500 space-y-1 italic">
                  {calc.references.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCalc, setSelectedCalc] = useState<Calculator | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('vietcalc_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [recent, setRecent] = useState<string[]>(() => {
    const saved = localStorage.getItem('vietcalc_recent');
    return saved ? JSON.parse(saved) : [];
  });
  const [view, setView] = useState<'home' | 'favorites' | 'recent' | 'admin'>('home');
  const [popularIds, setPopularIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        const q = query(collection(db, 'calculator_stats'), orderBy('useCount', 'desc'), limit(4));
        const snapshot = await getDocs(q);
        const ids = snapshot.docs.map(doc => doc.id);
        setPopularIds(ids);
      } catch (error) {
        console.error('Error fetching popular calcs:', error);
      }
    };
    fetchPopular();
  }, []);

  useEffect(() => {
    localStorage.setItem('vietcalc_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('vietcalc_recent', JSON.stringify(recent));
  }, [recent]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const addToRecent = (id: string) => {
    setRecent(prev => {
      const filtered = prev.filter(rid => rid !== id);
      return [id, ...filtered].slice(0, 10); // Keep last 10
    });
  };

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'favorites') setView('favorites');
      else if (hash === 'recent') setView('recent');
      else if (hash === 'admin') setView('admin');
      else {
        setView('home');
        if (!window.location.hash.includes('calc-')) {
          setSelectedCalc(null);
        }
      }
    };
    window.addEventListener('hashchange', handleHash);
    handleHash();
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const getDisplayCalculators = () => {
    if (view === 'favorites') return calculators.filter(c => favorites.includes(c.id));
    if (view === 'recent') return recent.map(id => calculators.find(c => c.id === id)).filter(Boolean) as Calculator[];
    return calculators;
  };

  const displayCalculators = getDisplayCalculators();

  const filteredCalculators = displayCalculators.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.specialty.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const categories = Array.from(new Set(calculators.map(c => c.category)));

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header onSearch={setSearchQuery} onOpenMenu={() => {}} />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {selectedCalc ? (
          <CalculatorView 
            calc={selectedCalc} 
            onBack={() => {
              setSelectedCalc(null);
              window.location.hash = '';
            }} 
          />
        ) : (
          <div className="space-y-12">
            {/* Hero Section */}
            <section className="text-center py-12">
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                Công cụ hỗ trợ <span className="text-blue-600">quyết định lâm sàng</span>
              </h2>
              <p className="text-slate-500 max-w-2xl mx-auto text-lg">
                Truy cập nhanh chóng các thang điểm, công cụ tính toán y khoa chính xác, 
                giúp tối ưu hóa quy trình chẩn đoán và điều trị.
              </p>
            </section>

            {/* Popular Calculators */}
            {popularIds.length > 0 && view === 'home' && !searchQuery && (
              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" /> Phổ biến nhất
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {popularIds.map(id => {
                    const calc = calculators.find(c => c.id === id);
                    if (!calc) return null;
                    return (
                      <CalculatorCard 
                        key={calc.id}
                        calc={calc}
                        isFavorite={favorites.includes(calc.id)}
                        onToggleFavorite={toggleFavorite}
                        onClick={() => {
                          setSelectedCalc(calc);
                          addToRecent(calc.id);
                          window.scrollTo(0, 0);
                        }}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {/* Categories & List */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Mobile Category Scroll */}
              <div className="lg:hidden -mx-4 px-4 overflow-x-auto no-scrollbar flex gap-2 pb-4">
                <button 
                  onClick={() => setSearchQuery('')}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${!searchQuery ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-500 border border-slate-200'}`}
                >
                  Tất cả
                </button>
                {categories.map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setSearchQuery(cat)}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${searchQuery === cat ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-500 border border-slate-200'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <aside className="hidden lg:block lg:col-span-1 space-y-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Danh mục</h4>
                  <nav className="space-y-1">
                    <button 
                      onClick={() => window.location.hash = ''}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${view === 'home' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-white hover:text-blue-600'}`}
                    >
                      Tất cả công cụ
                    </button>
                    <button 
                      onClick={() => window.location.hash = 'favorites'}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${view === 'favorites' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-white hover:text-blue-600'}`}
                    >
                      Yêu thích ({favorites.length})
                    </button>
                    <button 
                      onClick={() => window.location.hash = 'recent'}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${view === 'recent' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-white hover:text-blue-600'}`}
                    >
                      Gần đây ({recent.length})
                    </button>
                  </nav>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Chuyên khoa</h4>
                  <nav className="space-y-1">
                    {categories.map(cat => (
                      <button 
                        key={cat}
                        onClick={() => setSearchQuery(cat)}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-white hover:text-blue-600 transition-all"
                      >
                        {cat}
                      </button>
                    ))}
                  </nav>
                </div>

                <div className="p-4 bg-slate-800 rounded-2xl text-white shadow-lg">
                  <h5 className="font-bold mb-2 text-sm">Quản trị viên</h5>
                  <p className="text-[10px] text-slate-400 mb-4 leading-relaxed">
                    Dành cho quản trị viên hệ thống để thêm/sửa công cụ.
                  </p>
                  <button 
                    onClick={() => window.location.hash = 'admin'}
                    className="w-full bg-slate-700 text-white py-2 rounded-xl text-xs font-bold hover:bg-slate-600 transition-colors"
                  >
                    Vào trang Admin
                  </button>
                </div>
              </aside>

              <div className="lg:col-span-3">
                {view === 'admin' ? (
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center">
                    <h3 className="text-2xl font-bold mb-4">Hệ thống quản trị</h3>
                    <p className="text-slate-500 mb-8">Tính năng này đang được phát triển. Vui lòng liên hệ bộ phận kỹ thuật.</p>
                    <button onClick={() => window.location.hash = ''} className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold">Quay lại</button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-bold text-slate-800">
                        {view === 'favorites' ? 'Công cụ yêu thích' : view === 'recent' ? 'Sử dụng gần đây' : searchQuery ? `Kết quả cho "${searchQuery}"` : 'Công cụ phổ biến'}
                      </h3>
                      <span className="text-sm text-slate-400">{filteredCalculators.length} công cụ</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {filteredCalculators.map(calc => (
                        <CalculatorCard 
                          key={calc.id} 
                          calc={calc} 
                          isFavorite={favorites.includes(calc.id)}
                          onToggleFavorite={toggleFavorite}
                          onClick={() => {
                            setSelectedCalc(calc);
                            addToRecent(calc.id);
                          }} 
                        />
                      ))}
                    </div>

                    {filteredCalculators.length === 0 && (
                      <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                        <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                        <p className="text-slate-500">Không tìm thấy công cụ nào phù hợp.</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer / Disclaimer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                  <CalcIcon className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-lg text-slate-800">VietCalc</span>
              </div>
              <p className="text-sm text-slate-500 max-w-md leading-relaxed">
                Nền tảng hỗ trợ quyết định lâm sàng hàng đầu tại Việt Nam. 
                Được thiết kế để giúp bác sĩ đưa ra quyết định dựa trên bằng chứng nhanh hơn.
              </p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h5 className="flex items-center text-sm font-bold text-slate-800 mb-2">
                <AlertCircle className="w-4 h-4 mr-2 text-red-500" /> Miễn trừ trách nhiệm
              </h5>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ứng dụng chỉ mang tính chất tham khảo, không thay thế chẩn đoán và quyết định điều trị của bác sĩ. 
                Người dùng nên tham khảo ý kiến chuyên gia y tế trước khi đưa ra bất kỳ quyết định y khoa nào.
              </p>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-slate-400">Bản quyền © 2026 thuộc về tritnq. Bảo lưu mọi quyền.</p>
            <div className="flex gap-6">
              <a href="#" className="text-xs text-slate-400 hover:text-blue-600">Điều khoản</a>
              <a href="#" className="text-xs text-slate-400 hover:text-blue-600">Bảo mật</a>
              <a href="#" className="text-xs text-slate-400 hover:text-blue-600">Liên hệ</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
