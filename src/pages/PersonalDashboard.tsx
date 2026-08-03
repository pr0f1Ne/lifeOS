import { useState, useEffect, useRef } from 'react';
import { 
  Sun, ShoppingBag, 
  Coins, TrendingDown, TrendingUp, AlertTriangle,
  RefreshCw, CheckCircle2, Lock, TreeDeciduous, 
  Gamepad2, Timer, Play, Volume2, VolumeX, Sparkles, Activity, Flame
} from 'lucide-react';

// ==========================================
// ĐỊNH NGHĨA TYPES & INTERFACES
// ==========================================
interface ShopItem {
  id: string;
  name: string;
  price: number;
  icon: string;
  unlocked: boolean;
  equipped: boolean;
  type: string;
}

interface Seed {
  id: string;
  name: string;
  fruitIcon: string;
  desc: string;
}

interface Stage {
  level: number;
  name: string;
  visual: string;
  minXP: number;
}

interface HistoryLog {
  id: number;
  action: string;
  type: string;
  xp: string;
  time: string;
}

// ==========================================
// 1. DATA CÂY TRỒNG & CỬA HÀNG
// ==========================================
const SEEDS: Seed[] = [
  { id: 'apple', name: 'Táo Đỏ', fruitIcon: '🍎', desc: 'Ngọt ngào như những task xong sớm.' },
  { id: 'orange', name: 'Cam Vàng', fruitIcon: '🍊', desc: 'Tràn đầy năng lượng cho ngày dài.' },
  { id: 'tomato', name: 'Cà Chua', fruitIcon: '🍅', desc: 'Sức mạnh của Pomodoro đích thực!' },
  { id: 'sakura', name: 'Hoa Anh Đào', fruitIcon: '🌸', desc: 'Đẹp rực rỡ nhưng cần chăm bẵm kỹ.' },
];

const STAGES: Stage[] = [
  { level: 1, name: 'Hạt giống', visual: '🌰', minXP: 0 },
  { level: 2, name: 'Lên mầm', visual: '🌱', minXP: 20 },
  { level: 3, name: 'Cây nhỏ', visual: '🪴', minXP: 40 },
  { level: 4, name: 'Cây lớn', visual: '🌳', minXP: 70 },
  { level: 5, name: 'Thu hoạch', visual: 'FRUIT', minXP: 100 }, 
];

const INITIAL_SHOP_ITEMS: ShopItem[] = [
  { id: 'theme-default', name: 'Mặc định', price: 0, icon: '🌙', unlocked: true, equipped: true, type: 'theme' },
  { id: 'theme-pink', name: 'Sakura Theme', price: 150, icon: '🌸', unlocked: false, equipped: false, type: 'theme' },
  { id: 'medal-streak', name: 'Huy Chương Kiên Trì', price: 5000, icon: '🏅', unlocked: false, equipped: false, type: 'item' },
  { id: 'bg-rain', name: 'Hiệu ứng Mưa rơi', price: 200, icon: '🌧️', unlocked: false, equipped: false, type: 'theme' },
];

export default function PersonalDashboard() {
  const [activeTab, setActiveTab] = useState<'garden' | 'shop' | 'game'>('garden');
  const [selectedSeed, setSelectedSeed] = useState<Seed>(SEEDS[2]); 
  const [growthXP, setGrowthXP] = useState<number>(45); 
  const [playsLeft, setPlaysLeft] = useState<number>(5);
  
  // STATE: Quản lý âm thanh chung cho Themes
  const [isThemeMuted, setIsThemeMuted] = useState<boolean>(false);

  // ==========================================
  // LOGIC POPUP THÔNG BÁO MƯỢT MÀ
  // ==========================================
  const [popup, setPopup] = useState<{show: boolean, message: string, type: 'success' | 'error' | 'info'}>({ show: false, message: '', type: 'info' });
  const popupTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showPopup = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    if (popupTimeoutRef.current) clearTimeout(popupTimeoutRef.current);
    setPopup({ show: true, message, type });
    popupTimeoutRef.current = setTimeout(() => {
      setPopup(prev => ({ ...prev, show: false }));
    }, 3000); 
  };

  // ==========================================
  // KHÔI PHỤC DATA TỪ LOCAL STORAGE
  // ==========================================
  const [coins, setCoins] = useState<number>(() => {
    const savedCoins = localStorage.getItem('lifeos_coins');
    return savedCoins !== null ? parseInt(savedCoins, 10) : 350;
  });

  const [shopItems, setShopItems] = useState<ShopItem[]>(() => {
    const savedItems = localStorage.getItem('lifeos_shopItems');
    return savedItems ? (JSON.parse(savedItems) as ShopItem[]) : INITIAL_SHOP_ITEMS;
  });

  const [streak, setStreak] = useState<number>(() => {
    const saved = localStorage.getItem('lifeos_streak');
    return saved ? parseInt(saved, 10) : 1; 
  });

  const [lastLogin, setLastLogin] = useState<string>(() => {
    const saved = localStorage.getItem('lifeos_lastLogin');
    return saved || new Date().toDateString();
  });

  useEffect(() => {
    const today = new Date();
    const todayStr = today.toDateString();
    
    if (lastLogin !== todayStr) {
      const lastDate = new Date(lastLogin);
      today.setHours(0, 0, 0, 0);
      lastDate.setHours(0, 0, 0, 0);
      
      const diffTime = Math.abs(today.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (diffDays === 1) {
        setStreak(prev => prev + 1); 
      } else {
        setStreak(1); 
      }
      setLastLogin(todayStr);
    }
  }, [lastLogin]);

  useEffect(() => {
    localStorage.setItem('lifeos_coins', coins.toString());
  }, [coins]);

  useEffect(() => {
    localStorage.setItem('lifeos_shopItems', JSON.stringify(shopItems));
  }, [shopItems]);

  useEffect(() => {
    localStorage.setItem('lifeos_streak', streak.toString());
    localStorage.setItem('lifeos_lastLogin', lastLogin);
  }, [streak, lastLogin]);

  const [history, setHistory] = useState<HistoryLog[]>([
    { id: 1, action: 'Hệ thống: Hoàn thành Task', type: 'good', xp: '+20', time: '2 giờ trước' },
    { id: 2, action: 'Hệ thống: Quá hạn Deadline', type: 'bad', xp: '-40', time: 'Hôm qua' },
  ]);

  // LOGIC KHU VƯỜN
  const currentStage = STAGES.slice().reverse().find((s: Stage) => growthXP >= s.minXP) || STAGES[0];
  const nextStage = STAGES.find((s: Stage) => s.level === currentStage.level + 1);
  const progressPercent = nextStage 
    ? ((growthXP - currentStage.minXP) / (nextStage.minXP - currentStage.minXP)) * 100 
    : 100;
  const displayVisual = currentStage.visual === 'FRUIT' ? selectedSeed.fruitIcon : currentStage.visual;

  const getStreakVisual = (days: number) => {
    if (days < 3) return '🌰'; 
    if (days < 7) return '🌱'; 
    if (days < 14) return '🪴'; 
    if (days < 30) return '🌳'; 
    return '🌲✨'; 
  };
  const streakVisual = getStreakVisual(streak);

  const simulateTaskComplete = () => {
    setGrowthXP((prev: number) => Math.min(prev + 20, 120));
    setHistory((prev: HistoryLog[]) => [{ id: Date.now(), action: 'Hoàn thành Task 🚀', type: 'good', xp: '+20', time: 'Vừa xong' }, ...prev].slice(0, 6));
  };

  const simulateTaskOverdue = () => {
    setGrowthXP((prev: number) => Math.max(prev - 40, 0));
    setHistory((prev: HistoryLog[]) => [{ id: Date.now(), action: 'Trễ Deadline 🥀', type: 'bad', xp: '-40', time: 'Vừa xong' }, ...prev].slice(0, 6));
  };

  const handleHarvest = () => {
    if (currentStage.level === 5) {
      setCoins((prev: number) => prev + 100);
      setGrowthXP(20); 
      setHistory((prev: HistoryLog[]) => [{ id: Date.now(), action: `Thu hoạch ${selectedSeed.name} 🎁`, type: 'good', xp: 'Reset', time: 'Vừa xong' }, ...prev].slice(0, 6));
      showPopup('Đã thu hoạch thành công! Bạn nhận được +100 Xu.', 'success');
    }
  };

  const handleGameOver = (score: number) => {
    setCoins((prev: number) => prev + score);
    setPlaysLeft((prev: number) => prev - 1);
  };

  const handleShopAction = (item: ShopItem) => {
    if (!item.unlocked) {
      if (coins >= item.price) {
        setCoins((c: number) => c - item.price);
        setShopItems((prev: ShopItem[]) => prev.map((i: ShopItem) => i.id === item.id ? { ...i, unlocked: true, equipped: true } : (i.type === item.type ? { ...i, equipped: false } : i)));
        showPopup(`🎉 Mở khóa thành công: ${item.name}!`, 'success');
      } else {
        showPopup('Bạn không đủ Xu! Hãy làm task hoặc chơi minigame.', 'error');
      }
    } else {
      setShopItems((prev: ShopItem[]) => prev.map((i: ShopItem) => {
        if (i.id === item.id) return { ...i, equipped: true };
        if (i.type === item.type) return { ...i, equipped: false };
        return i;
      }));
      showPopup(`Đã trang bị: ${item.name}`, 'info');
    }
  };

  const isSakuraActive = shopItems.find((i: ShopItem) => i.id === 'theme-pink')?.equipped;
  const isRainActive = shopItems.find((i: ShopItem) => i.id === 'bg-rain')?.equipped;

  // LOGIC: THƯỞNG XP KHI ONLINE THEO GIỜ
  // ==========================================
  const onlineSecondsRef = useRef<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      onlineSecondsRef.current += 1;

      // 3600 giây = 1 giờ. (Mẹo: Bạn có thể đổi số 3600 thành 60 để test thử 1 phút)
      if (onlineSecondsRef.current >= 3600) {
        onlineSecondsRef.current = 0; // Reset đếm lại từ đầu

        // Điểm gốc là +20 XP. Nếu có theme mưa thì x1.5 = +30 XP
        const earnedXP = isRainActive ? 30 : 20; 

        setGrowthXP((prev: number) => Math.min(prev + earnedXP, 120));
        setHistory((prev: HistoryLog[]) => [{ 
          id: Date.now(), 
          action: `Chăm chỉ online 1h ${isRainActive ? '(Mưa x1.5)' : ''} ⏳`, 
          type: 'good', 
          xp: `+${earnedXP}`, 
          time: 'Vừa xong' 
        }, ...prev].slice(0, 6));

        showPopup(`Thưởng online 1 giờ! Nhận được ${earnedXP} XP.`, 'success');
      }
    }, 1000); // Chạy mỗi 1 giây

    // Dọn dẹp interval khi component unmount hoặc trạng thái mưa thay đổi
    return () => clearInterval(timer);
  }, [isRainActive]); // Đưa isRainActive vào mảng phụ thuộc để hệ số XP luôn được cập nhật chính xác
  
  return (
    <>
      {isSakuraActive && <SakuraThemeEffect isMuted={isThemeMuted} />}
      {isRainActive && <RainThemeEffect isMuted={isThemeMuted} />}

      {/* FLOATING BUTTON: QUẢN LÝ NHẠC CHO THEMES */}
      {(isSakuraActive || isRainActive) && (
        <button
          onClick={() => setIsThemeMuted(!isThemeMuted)}
          className="fixed bottom-6 right-6 z-[10000] p-4 rounded-full bg-slate-900/80 dark:bg-slate-800/80 text-white backdrop-blur-md shadow-2xl border border-slate-700 transition-all hover:scale-110 flex items-center justify-center group"
          title="Bật/Tắt nhạc nền Theme"
        >
          {isThemeMuted ? <VolumeX size={24} className="text-rose-400 group-hover:text-rose-300"/> : <Volume2 size={24} className="text-emerald-400 group-hover:text-emerald-300"/>}
        </button>
      )}

      {/* POPUP THÔNG BÁO CUSTOM */}
      {popup.show && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[9999] animate-in slide-in-from-top-5 fade-in duration-300">
          <div className={`px-5 py-3 rounded-2xl shadow-2xl border flex items-center gap-3 font-bold text-sm backdrop-blur-md ${
            popup.type === 'success' 
              ? 'bg-emerald-100/90 text-emerald-700 border-emerald-300 dark:bg-emerald-900/80 dark:text-emerald-300 dark:border-emerald-700' 
              : popup.type === 'error' 
              ? 'bg-rose-100/90 text-rose-700 border-rose-300 dark:bg-rose-900/80 dark:text-rose-300 dark:border-rose-700' 
              : 'bg-white/90 text-slate-700 border-slate-200 dark:bg-slate-800/90 dark:text-slate-200 dark:border-slate-700'
          }`}>
            {popup.type === 'success' ? <CheckCircle2 size={18} /> : popup.type === 'error' ? <AlertTriangle size={18} /> : <Sparkles size={18} />}
            {popup.message}
          </div>
        </div>
      )}

      <div className={`relative min-h-full rounded-2xl overflow-hidden flex flex-col font-sans transition-colors duration-500 ${
        isSakuraActive 
          ? 'bg-gradient-to-br from-white to-pink-100 dark:from-slate-900 dark:to-pink-950 text-pink-950 dark:text-pink-100 border-2 border-pink-300 shadow-pink-200/50' 
          : isRainActive
          ? 'bg-gradient-to-br from-slate-900 to-slate-800 text-slate-200 border-2 border-slate-700 shadow-slate-900/50'
          : 'bg-[#FE9EC7]/5 dark:bg-slate-950 text-slate-800 dark:text-white'
      }`}>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-5 mix-blend-multiply dark:opacity-10 dark:mix-blend-normal transition-opacity duration-500"></div>

        <div className="relative z-10 flex flex-col h-full h-[calc(100vh-100px)] overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          {/* HEADER & TABS */}
          <div className={`backdrop-blur-xl border rounded-2xl p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors ${
            isSakuraActive ? 'bg-white/90 dark:bg-slate-900/80 border-pink-300' : isRainActive ? 'bg-slate-900/80 border-slate-700' : 'bg-white/80 dark:bg-slate-900/60 border-[#FE9EC7]/50 dark:border-slate-800'
          }`}>
            <div>
              <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400 flex items-center gap-2">
                <TreeDeciduous size={28} className="text-emerald-500"/> Life Garden {isSakuraActive && '🌸'} {isRainActive && '⛈️'}
              </h1>
              <p className={`text-sm mt-1 ${isRainActive ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'}`}>Làm việc chăm chỉ, tích lũy điểm XP, và thu hoạch!</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* STREAK WIDGET */}
              <div 
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border shadow-sm transition-all hover:scale-105 cursor-help ${isRainActive ? 'bg-slate-800/80 border-slate-700' : 'bg-orange-100 dark:bg-orange-500/20 border-orange-200 dark:border-orange-500/30'}`}
                title={`Bạn đã liên tục vào app ${streak} ngày!\nChuỗi càng dài cây càng phát triển: 🌰 🌱 🪴 🌳 🌲✨`}
              >
                <div className="relative">
                  <Flame size={18} className="text-orange-500" />
                  <span className="absolute -top-3 -right-2 text-sm">{streakVisual}</span>
                </div>
                <span className="font-black text-orange-600 dark:text-orange-400 pl-2">{streak} Ngày</span>
              </div>

              {/* COIN WIDGET */}
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border shadow-sm ${isRainActive ? 'bg-slate-800/80 border-slate-700' : 'bg-amber-100 dark:bg-amber-500/20 border-amber-200 dark:border-amber-500/30'}`}>
                <Coins size={18} className="text-amber-500" />
                <span className="font-black text-amber-600 dark:text-amber-400">{coins} Xu</span>
              </div>
              
              <div className={`flex p-1 rounded-xl shadow-inner ml-2 ${isRainActive ? 'bg-slate-800' : 'bg-slate-100 dark:bg-slate-800'}`}>
                <button onClick={() => setActiveTab('garden')} className={`px-4 py-1.5 text-sm font-bold rounded-lg transition-colors ${activeTab === 'garden' ? (isRainActive ? 'bg-slate-700 text-emerald-400' : 'bg-white dark:bg-slate-600 shadow-sm text-emerald-600 dark:text-emerald-400') : 'text-slate-500 hover:text-slate-300'}`}>Khu Vườn</button>
                <button onClick={() => setActiveTab('shop')} className={`px-4 py-1.5 text-sm font-bold rounded-lg transition-colors ${activeTab === 'shop' ? (isRainActive ? 'bg-slate-700 text-pink-400' : 'bg-white dark:bg-slate-600 shadow-sm text-pink-600 dark:text-pink-400') : 'text-slate-500 hover:text-slate-300'}`}>Cửa Hàng</button>
                <button onClick={() => setActiveTab('game')} className={`flex items-center gap-1 px-4 py-1.5 text-sm font-bold rounded-lg transition-colors ${activeTab === 'game' ? (isRainActive ? 'bg-slate-700 text-rose-400' : 'bg-white dark:bg-slate-600 shadow-sm text-rose-500 dark:text-rose-400') : 'text-slate-500 hover:text-slate-300'}`}>
                  <Gamepad2 size={16}/> Minigame
                </button>
              </div>
            </div>
          </div>

          {/* TAB 1: KHU VƯỜN */}
          {activeTab === 'garden' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
              <div className={`lg:col-span-2 border rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden shadow-inner group ${isRainActive ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-slate-700' : 'bg-gradient-to-b from-sky-100 to-emerald-50 dark:from-slate-900 dark:to-slate-800/80 border-emerald-100 dark:border-slate-700'}`}>
                <div className={`absolute top-6 left-6 animate-spin-slow ${isRainActive ? 'text-slate-600' : 'text-yellow-400'}`}>
                  <Sun size={48} />
                </div>
                <div className="w-full max-w-md mb-12 relative z-10">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">{currentStage.name}</span>
                    <span className="text-xs font-bold text-slate-500">XP: {growthXP}/100</span>
                  </div>
                  <div className={`w-full h-4 rounded-full overflow-hidden border shadow-inner relative ${isRainActive ? 'bg-slate-800 border-slate-700' : 'bg-white/50 dark:bg-slate-950 border-white dark:border-slate-700'}`}>
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ease-out ${currentStage.level === 5 ? 'bg-gradient-to-r from-amber-400 to-yellow-500 animate-pulse' : 'bg-gradient-to-r from-emerald-400 to-green-500'}`}
                      style={{ width: `${Math.min(progressPercent, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between mt-2 px-1 text-[10px] font-bold text-slate-400">
                    {STAGES.map((s: Stage) => (
                      <span key={s.level} className={growthXP >= s.minXP ? 'text-emerald-500' : ''}>{s.visual === 'FRUIT' ? '🍎' : s.visual}</span>
                    ))}
                  </div>
                </div>
                <div className="relative w-64 h-64 flex items-end justify-center mb-8">
                  <div className={`absolute bottom-0 w-48 h-12 rounded-[100%] blur-sm ${isRainActive ? 'bg-black/60' : 'bg-amber-900/40 dark:bg-amber-950/60'}`}></div>
                  <div 
                    onClick={currentStage.level === 5 ? handleHarvest : () => showPopup('Cây chưa đủ lớn để thu hoạch.', 'info')}
                    className={`relative z-10 text-[130px] leading-none transition-transform duration-500 filter drop-shadow-2xl origin-bottom ${currentStage.level === 5 ? 'animate-bounce cursor-pointer hover:scale-110' : 'group-hover:rotate-2 cursor-pointer'}`} 
                    title={`Giai đoạn: ${currentStage.name}`}
                  >
                    {displayVisual}
                  </div>
                  {currentStage.level === 5 && <div className="absolute inset-0 bg-yellow-400/20 rounded-full blur-3xl animate-pulse -z-10"></div>}
                </div>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <button onClick={simulateTaskComplete} className={`flex items-center gap-2 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg hover:-translate-y-1 ${isRainActive ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/50' : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30'}`}>
                    <CheckCircle2 size={18} /> Hoàn thành Task (+20 XP)
                  </button>
                  <button onClick={simulateTaskOverdue} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all border ${isRainActive ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-rose-900/50 hover:text-rose-400' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-400 border-slate-200 dark:border-slate-700'}`}>
                    <AlertTriangle size={18} /> Trễ Task (-40 XP)
                  </button>
                </div>
              </div>

              <div className="lg:col-span-1 space-y-6 flex flex-col">
                <div className={`border rounded-3xl p-6 shadow-sm transition-colors ${isSakuraActive ? 'bg-white/90 dark:bg-slate-900 border-pink-200' : isRainActive ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 dark:bg-slate-900/60 border-[#FE9EC7]/50 dark:border-slate-800'}`}>
                  <h3 className={`font-black mb-4 ${isRainActive ? 'text-white' : 'text-slate-800 dark:text-white'}`}>Loại Hạt Giống</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {SEEDS.map((seed: Seed) => (
                      <button 
                        key={seed.id}
                        onClick={() => { 
                          if(confirm('Đổi giống sẽ reset tiến trình cây hiện tại về 0. Bắt đầu lại?')) {
                            setSelectedSeed(seed); setGrowthXP(0); 
                            showPopup(`Đã gieo mầm ${seed.name}!`, 'success');
                          }
                        }}
                        className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${
                          selectedSeed.id === seed.id 
                            ? (isRainActive ? 'border-emerald-500 bg-emerald-900/30 scale-105 shadow-md' : 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 scale-105 shadow-md')
                            : (isRainActive ? 'border-slate-700 bg-slate-800 hover:border-emerald-500' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 hover:border-emerald-200')
                        }`}
                      >
                        <span className="text-3xl">{seed.fruitIcon}</span>
                        <span className={`text-xs font-bold text-center ${selectedSeed.id === seed.id ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>{seed.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`border rounded-3xl p-6 shadow-sm flex-1 overflow-hidden flex flex-col transition-colors ${isSakuraActive ? 'bg-white/90 dark:bg-slate-900 border-pink-200' : isRainActive ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 dark:bg-slate-900/60 border-[#FE9EC7]/50 dark:border-slate-800'}`}>
                  <h3 className={`font-black mb-4 flex items-center gap-2 ${isRainActive ? 'text-white' : 'text-slate-800 dark:text-white'}`}>
                    <Activity size={18} className="text-blue-500"/> Hoạt Động (Auto Sync)
                  </h3>
                  <div className="space-y-4 overflow-y-auto custom-scrollbar pr-2 flex-1">
                    {history.map((item: HistoryLog) => (
                      <div key={item.id} className="flex justify-between items-center animate-in slide-in-from-right-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${item.type === 'good' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'}`}>
                            {item.type === 'good' ? <TrendingUp size={14}/> : <TrendingDown size={14}/>}
                          </div>
                          <div>
                            <p className={`text-sm font-bold truncate max-w-[140px] ${isRainActive ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'}`}>{item.action}</p>
                            <p className="text-[10px] font-medium text-slate-400">{item.time}</p>
                          </div>
                        </div>
                        <span className={`text-sm font-black whitespace-nowrap ${item.type === 'good' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {item.xp}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CỬA HÀNG THEME */}
          {activeTab === 'shop' && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <div className={`border rounded-3xl p-8 mb-8 text-center relative overflow-hidden ${isRainActive ? 'bg-slate-800 border-slate-700' : 'bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/40 dark:to-orange-900/40 border-amber-200 dark:border-amber-500/30'}`}>
                <div className="absolute top-0 right-0 p-8 text-amber-500/20 rotate-12"><Sparkles size={120} /></div>
                <ShoppingBag size={48} className="mx-auto text-amber-500 mb-4 relative z-10" />
                <h2 className={`text-2xl font-black mb-2 relative z-10 ${isRainActive ? 'text-amber-500' : 'text-amber-700 dark:text-amber-400'}`}>Tiệm Tạp Hóa LifeOS</h2>
                <p className={`text-sm max-w-lg mx-auto font-medium relative z-10 ${isRainActive ? 'text-slate-400' : 'text-amber-600/80 dark:text-amber-500/80'}`}>
                  Tích lũy Xu từ việc hoàn thành tiến độ cây trồng. 
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {shopItems.map((item: ShopItem) => (
                  <div key={item.id} className={`border rounded-3xl p-6 shadow-sm flex flex-col justify-between group hover:-translate-y-1 transition-all hover:shadow-lg ${
                    isSakuraActive ? 'bg-white/90 dark:bg-slate-900 border-pink-200' : isRainActive ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 dark:bg-slate-900/60 border-[#FE9EC7]/50 dark:border-slate-800'
                  }`}>
                    <div>
                      <div className="text-5xl mb-4 group-hover:scale-110 transition-transform text-center">{item.icon}</div>
                      <h3 className={`text-lg font-bold text-center mb-1 ${isRainActive ? 'text-white' : 'text-slate-800 dark:text-white'}`}>{item.name}</h3>
                    </div>
                    
                    <div className="mt-6">
                      {item.equipped ? (
                        <button className="w-full py-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black rounded-xl flex items-center justify-center gap-2 cursor-default border border-emerald-500/20">
                          <CheckCircle2 size={18} /> Đang trang bị
                        </button>
                      ) : item.unlocked ? (
                        <button 
                          onClick={() => handleShopAction(item)}
                          className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-black rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 transition-all"
                        >
                          <RefreshCw size={18} /> Sử dụng
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleShopAction(item)}
                          className={`w-full py-3 font-black rounded-xl flex items-center justify-center gap-2 transition-all ${coins >= item.price ? 'bg-amber-400 hover:bg-amber-500 text-amber-950 shadow-lg shadow-amber-400/30' : (isRainActive ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed')}`}
                        >
                          {coins >= item.price ? 'Mua ngay' : <Lock size={16}/>} 
                          <span>{item.price} Xu</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: MINIGAME HỨNG CÀ CHUA */}
          {activeTab === 'game' && (
            <TomatoGame 
              onGameOver={handleGameOver} 
              playsLeft={playsLeft} 
              onShowPopup={showPopup}
            />
          )}

        </div>
      </div>
    </>
  );
}

// ==========================================
// COMPONENT: SAKURA THEME EFFECT
// ==========================================
function SakuraThemeEffect({ isMuted }: { isMuted: boolean }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Điền ID của video YouTube "1nonly bunny girl beat" vào đây
  // Ví dụ link: https://www.youtube.com/watch?v=mC1iTjD2TzU -> ID là: mC1iTjD2TzU
  const videoId = "mC1iTjD2TzU"; 

  // Xử lý bật/tắt nhạc mượt mà thông qua YouTube API ẩn
  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      const command = isMuted ? 'mute' : 'unMute';
      iframeRef.current.contentWindow.postMessage(JSON.stringify({
        event: 'command',
        func: command,
        args: []
      }), '*');
    }
  }, [isMuted]);

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden">
      
      {/* TRÌNH PHÁT YOUTUBE ẨN TÀNG HÌNH */}
      <iframe
        ref={iframeRef}
        width="0"
        height="0"
        src={`https://www.youtube.com/embed/T88j_gs7Kec?autoplay=1&loop=1&playlist=T88j_gs7Kec&enablejsapi=1`}
        allow="autoplay"
        className="hidden"
        title="BGM"
      ></iframe>

      <div className="absolute inset-0 bg-pink-300/15 mix-blend-multiply dark:bg-pink-950/30 transition-all duration-1000"></div>
      
      <style>{`
        .petal {
          position: absolute;
          background: linear-gradient(135deg, #ffb7c5 0%, #ff6b8b 100%);
          border-radius: 15px 15px 15px 0;
          box-shadow: 0 0 10px rgba(255, 183, 197, 0.6);
          opacity: 0.85;
          animation: fall linear infinite;
        }
        @keyframes fall {
          0% { transform: translateY(-10vh) translateX(0) rotate(0deg) scale(0.5); opacity: 0; }
          10% { opacity: 0.85; }
          90% { opacity: 0.85; }
          100% { transform: translateY(110vh) translateX(25vw) rotate(360deg) scale(1.1); opacity: 0; }
        }
      `}</style>

      {Array.from({ length: 45 }).map((_, i) => {
        const left = Math.random() * 100;
        const animDuration = 6 + Math.random() * 8; 
        const animDelay = Math.random() * 10;
        const scale = 0.4 + Math.random() * 0.6;
        
        return (
          <div
            key={i}
            className="petal"
            style={{
              left: `${left}vw`,
              width: `${14 * scale}px`,
              height: `${14 * scale}px`,
              animationDuration: `${animDuration}s`,
              animationDelay: `-${animDelay}s`,
            }}
          />
        );
      })}
    </div>
  );
}

// ==========================================
// COMPONENT: RAIN THEME EFFECT
// ==========================================
function RainThemeEffect({ isMuted }: { isMuted: boolean }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Điền ID của video YouTube nhạc "W/n - 2 4" vào đây
  const videoId = "xxxxxxxxxxx"; 

  // Xử lý bật/tắt nhạc mượt mà thông qua YouTube API ẩn
  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      const command = isMuted ? 'mute' : 'unMute';
      iframeRef.current.contentWindow.postMessage(JSON.stringify({
        event: 'command',
        func: command,
        args: []
      }), '*');
    }
  }, [isMuted]);

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden">
      
      {/* TRÌNH PHÁT YOUTUBE ẨN TÀNG HÌNH */}
      <iframe
        ref={iframeRef}
        width="0"
        height="0"
        src={`https://www.youtube.com/embed/uEQ7fH7ViXo?autoplay=1&loop=1&playlist=uEQ7fH7ViXo&enablejsapi=1`}
        allow="autoplay"
        className="hidden"
        title="BGM Rain"
      ></iframe>

      {/* Lớp phủ màn hình u ám nhẹ */}
      <div className="absolute inset-0 bg-slate-900/40 mix-blend-multiply transition-all duration-1000"></div>
      
      {/* Tia sét (Giảm độ sáng và tần suất chớp để không làm chói mắt) */}
      <div className="absolute inset-0 bg-white opacity-0 lightning-flash"></div>

      <style>{`
        .raindrop {
          position: absolute;
          /* Hạt mưa mờ hơn, nhỏ liti */
          background: linear-gradient(to bottom, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.4));
          width: 1.5px;
          height: 20px;
          border-radius: 2px;
          animation: rain linear infinite;
        }
        @keyframes rain {
          /* Rơi thẳng nhẹ nhàng */
          0% { transform: translateY(-50px); opacity: 0; }
          10% { opacity: 0.8; }
          90% { opacity: 0.8; }
          100% { transform: translateY(110vh); opacity: 0; }
        }
        @keyframes flash {
          0%, 95%, 98%, 100% { opacity: 0; }
          96%, 99% { opacity: 0.2; } /* Chớp rất mờ */
        }
        .lightning-flash {
          animation: flash 15s infinite; /* Lâu lâu mới chớp 1 lần */
        }
      `}</style>

      {/* Tăng số lượng hạt mưa lên 90 nhưng rải đều hơn */}
      {Array.from({ length: 90 }).map((_, i) => {
        const left = Math.random() * 100; 
        const animDuration = 2 + Math.random() * 2.5; // Rơi rất từ từ (từ 2s đến 4.5s)
        const animDelay = Math.random() * 5;
        
        return (
          <div
            key={i}
            className="raindrop"
            style={{
              left: `${left}vw`,
              animationDuration: `${animDuration}s`,
              animationDelay: `-${animDelay}s`,
            }}
          />
        );
      })}
    </div>
  );
}

// ==========================================
// COMPONENT: TOMATO MINIGAME
// ==========================================
function TomatoGame({ 
  onGameOver, 
  playsLeft, 
  onShowPopup 
}: { 
  onGameOver: (s: number) => void, 
  playsLeft: number,
  onShowPopup: (msg: string, type: 'error' | 'success') => void 
}) {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [score, setScore] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  
  type ItemType = 'tomato' | 'bomb';
  interface GameItem {
    id: number;
    x: number;
    y: number;
    type: ItemType;
  }

  const [items, setItems] = useState<GameItem[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const basketDivRef = useRef<HTMLDivElement>(null);
  const basketXRef = useRef<number>(50); 
  const startTimeRef = useRef<number>(0);
  
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const popRef = useRef<HTMLAudioElement | null>(null);
  const bombSfxRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    bgmRef.current = new Audio('https://cdn.pixabay.com/download/audio/2022/02/10/audio_fc8627b4cb.mp3?filename=fun-life-112188.mp3');
    bgmRef.current.loop = true;
    bgmRef.current.volume = 0.2;
    
    popRef.current = new Audio('https://cdn.pixabay.com/download/audio/2021/08/04/audio_0625c1539c.mp3?filename=pop-39222.mp3');
    popRef.current.volume = 0.6;

    bombSfxRef.current = new Audio('https://cdn.pixabay.com/download/audio/2021/08/04/audio_c6ccf3232f.mp3?filename=negative_beeps-6008.mp3');
    bombSfxRef.current.volume = 0.8;
    
    return () => {
      bgmRef.current?.pause();
      document.exitPointerLock?.();
    }
  }, []);

  const playSfx = (type: 'pop' | 'bomb') => {
    if (!isMuted) {
      if (type === 'pop' && popRef.current) {
        popRef.current.currentTime = 0;
        popRef.current.play().catch(() => {});
      } else if (type === 'bomb' && bombSfxRef.current) {
        bombSfxRef.current.currentTime = 0;
        bombSfxRef.current.play().catch(() => {});
      }
    }
  };

  const startGame = async () => {
    if (playsLeft <= 0) {
      onShowPopup("Bạn đã hết lượt chơi hôm nay!", 'error');
      return;
    }
    setGameState('playing');
    setTimeLeft(30);
    setScore(0);
    setItems([]);
    if (!isMuted) bgmRef.current?.play().catch(() => {});
    
    if (containerRef.current) {
      try {
        await containerRef.current.requestPointerLock();
      } catch (err) {
        console.warn("Trình duyệt không hỗ trợ Pointer Lock hoặc bị từ chối.");
      }
    }
  };

  const handleContainerClick = () => {
    if (gameState === 'playing' && document.pointerLockElement !== containerRef.current) {
      containerRef.current?.requestPointerLock().catch(() => {});
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (gameState !== 'playing' || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();

      if (document.pointerLockElement === containerRef.current) {
        const delta = (e.movementX / rect.width) * 100 * 1.5; 
        basketXRef.current = Math.max(5, Math.min(95, basketXRef.current + delta));
      } 
      else {
        let x = ((e.clientX - rect.left) / rect.width) * 100;
        basketXRef.current = Math.max(5, Math.min(95, x));
      }

      if (basketDivRef.current) {
        basketDivRef.current.style.left = `${basketXRef.current}%`;
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [gameState]);

  useEffect(() => {
    let spawnAccumulator = 0;
    let physicsTimer: ReturnType<typeof setInterval>;
    let clockTimer: ReturnType<typeof setInterval>;

    if (gameState === 'playing') {
      startTimeRef.current = Date.now();

      clockTimer = setInterval(() => {
        setTimeLeft((prev: number) => {
          if (prev <= 1) {
            setGameState('gameover');
            document.exitPointerLock?.(); 
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      physicsTimer = setInterval(() => {
        const elapsed = Math.min(30, (Date.now() - startTimeRef.current) / 1000);
        
        const fallSpeed = 1.5 + (elapsed / 30) * 2.5; 
        const spawnInterval = 600 - (elapsed / 30) * 400; 

        setItems((prev: GameItem[]) => {
          let next = prev.map((t: GameItem) => ({ ...t, y: t.y + fallSpeed })).filter((t: GameItem) => t.y < 100);
          
          next = next.filter((t: GameItem) => {
            if (t.y >= 80 && t.y <= 95 && Math.abs(t.x - basketXRef.current) < 12) {
              if (t.type === 'tomato') {
                setScore((s: number) => s + 1);
                playSfx('pop');
              } else if (t.type === 'bomb') {
                setScore((s: number) => Math.max(0, s - 3)); 
                playSfx('bomb');
              }
              return false; 
            }
            return true;
          });

          spawnAccumulator += 30;
          if (spawnAccumulator >= spawnInterval) {
            spawnAccumulator = 0;
            const type: ItemType = Math.random() > 0.15 ? 'tomato' : 'bomb'; 
            next.push({ id: Math.random(), x: Math.random() * 90 + 5, y: -10, type });
          }
          return next;
        });
      }, 30);
    }

    return () => {
      clearInterval(clockTimer);
      clearInterval(physicsTimer);
    };
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'gameover') {
      bgmRef.current?.pause();
      onGameOver(score);
      if (score > 0) {
        onShowPopup(`Chúc mừng! Bạn đã kiếm được ${score} Xu từ Minigame.`, 'success');
      }
    }
  }, [gameState]);

  return (
    <div className="flex-1 flex flex-col animate-in fade-in zoom-in-95 duration-300 min-h-[750px] h-[calc(100vh-160px)]">
      {/* Header Game */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-rose-200 dark:border-rose-900/50 rounded-t-3xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 z-10 relative">
        <div>
          <h2 className="text-2xl font-black text-rose-500 dark:text-rose-400 flex items-center gap-2">
            <Gamepad2 size={28}/> Tomato Catcher
          </h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">Bấm Bắt đầu để khóa chuột. Hứng 🍅 (+1 Xu) - Né 💣 (-3 Xu)</p>
        </div>
        
        <div className="flex items-center gap-4 bg-slate-100 dark:bg-slate-800 p-2 rounded-2xl shadow-inner">
          <div className="bg-amber-100 text-amber-600 dark:bg-amber-500/20 px-4 py-2 rounded-xl font-bold">
            Lượt: {playsLeft}/5
          </div>
          <div className="bg-rose-100 text-rose-600 dark:bg-rose-500/20 px-4 py-2 rounded-xl font-bold flex items-center gap-1 w-24 justify-center">
            <Timer size={16}/> {timeLeft}s
          </div>
          <button 
            onClick={() => {
              setIsMuted(!isMuted);
              if (bgmRef.current) bgmRef.current.muted = !isMuted;
            }}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            {isMuted ? <VolumeX size={20}/> : <Volume2 size={20}/>}
          </button>
        </div>
      </div>

      {/* Sân Chơi */}
      <div 
        ref={containerRef}
        onClick={handleContainerClick}
        className="flex-1 relative w-full bg-cover bg-bottom rounded-b-3xl overflow-hidden shadow-2xl border-x border-b border-rose-200 dark:border-rose-900/50 cursor-none select-none touch-none"
        style={{ 
          backgroundImage: "url('https://i.pinimg.com/736x/20/e9/cf/20e9cf219337614640886180cc5d1c34.jpg')", 
          imageRendering: 'pixelated' 
        }}
      >
        <div className="absolute inset-0 bg-black/10"></div>

        {gameState === 'playing' && (
          <div className="absolute top-6 right-6 bg-white/20 backdrop-blur-md border border-white/30 text-white font-black px-6 py-3 rounded-2xl text-3xl z-20 shadow-xl flex items-center gap-2">
            🍅 {score}
          </div>
        )}

        {items.map((t: GameItem) => (
          <div 
            key={t.id} 
            className="absolute text-5xl z-10 filter drop-shadow-xl pointer-events-none"
            style={{ left: `${t.x}%`, top: `${t.y}%`, transform: 'translateX(-50%)' }}
          >
            {t.type === 'bomb' ? '💣' : '🍅'}
          </div>
        ))}

        {gameState === 'playing' && (
          <div 
            ref={basketDivRef}
            className="absolute bottom-6 text-7xl z-20 filter drop-shadow-2xl pointer-events-none"
            style={{ left: '50%', transform: 'translateX(-50%)' }}
          >
            🧺
          </div>
        )}

        {gameState !== 'playing' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-10 rounded-[3rem] text-center max-w-sm w-full shadow-2xl animate-in zoom-in-95">
              {gameState === 'gameover' ? (
                <div className="mb-8">
                  <div className="text-7xl mb-4 animate-bounce">🏆</div>
                  <h3 className="text-3xl font-black text-white mb-2 tracking-tight">Hết Giờ!</h3>
                  <p className="text-slate-200 font-medium mb-4">Bạn đã kiếm được <strong className="text-rose-400 text-2xl">{score}</strong> Xu.</p>
                  <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 font-black py-3 rounded-2xl">
                    + {score} Xu vào ví!
                  </div>
                </div>
              ) : (
                <div className="mb-8">
                  <div className="text-7xl mb-4">🍅</div>
                  <h3 className="text-2xl font-black text-white mb-2">Sẵn sàng chưa?</h3>
                  <p className="text-slate-300 text-sm">Hứng 🍅 (+1) và Né 💣 (-3). Bấm bắt đầu để khóa chuột vào game.</p>
                </div>
              )}
              
              <button 
                onClick={startGame}
                disabled={playsLeft <= 0}
                className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-white font-black px-8 py-4 rounded-2xl text-lg shadow-lg shadow-rose-500/30 transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                <Play size={24} className="fill-current"/> 
                {gameState === 'gameover' ? 'Chơi Lại' : 'Bắt Đầu Chơi'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}