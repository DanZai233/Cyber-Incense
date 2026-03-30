import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Wind, Zap, Shield, Clock, Play, Square, Settings2, Ghost, History, Coffee, CheckCircle, Compass, BatteryCharging, RefreshCw, Rocket, Maximize, Minimize, Volume2, VolumeX, Activity, ChevronLeft, ChevronRight } from 'lucide-react';

// --- Data Models ---

type Burner = {
  id: string;
  name: string;
  description: string;
  style: string; // CSS classes for the burner base
  glowColor: string;
};

type Incense = {
  id: string;
  name: string;
  description: string;
  duration: number; // in seconds
  buff: string;
  color: string; // CSS color for the stick
  smokeColor: string;
  icon: React.ReactNode;
};

const BURNERS: Burner[] = [
  {
    id: 'cyber-chrome',
    name: '霓虹镀铬香炉',
    description: '赛博朋克风格，采用高分子材料3D打印，内置RGB呼吸灯。',
    style: 'bg-gradient-to-b from-gray-300 to-gray-600 border-t-4 border-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.3)]',
    glowColor: 'rgba(34,211,238,0.5)',
  },
  {
    id: 'classic-bronze',
    name: '古法青铜鼎',
    description: '传统造型，沉稳厚重，镇压一切未知Bug。',
    style: 'bg-gradient-to-b from-[#8b7355] to-[#4a3b2c] border-t-4 border-[#cdaa7d] shadow-[0_0_30px_rgba(205,170,125,0.2)] rounded-sm',
    glowColor: 'rgba(205,170,125,0.4)',
  },
  {
    id: 'minimal-white',
    name: '极简白瓷盘',
    description: '大道至简，心如止水，专注于代码逻辑本身。',
    style: 'bg-gradient-to-b from-gray-100 to-gray-300 border-t-2 border-white shadow-[0_0_40px_rgba(255,255,255,0.1)] rounded-full',
    glowColor: 'rgba(255,255,255,0.3)',
  },
];

const INCENSES: Incense[] = [
  {
    id: 'no-bug',
    name: '无虫檀香',
    description: '祈求一次编译通过，永不报错。',
    duration: 5 * 60, // 5 mins
    buff: 'Code Compiles on First Try (Bug率 -99%)',
    color: '#8B4513',
    smokeColor: 'rgba(200, 180, 150, 0.6)',
    icon: <Shield className="w-4 h-4" />,
  },
  {
    id: 'server-stable',
    name: '宕机退散沉香',
    description: '安抚服务器机魂，保佑线上环境稳定运行。',
    duration: 15 * 60, // 15 mins
    buff: '99.99% Uptime Guaranteed (服务器稳定性 +100%)',
    color: '#2F4F4F',
    smokeColor: 'rgba(150, 200, 200, 0.6)',
    icon: <Wind className="w-4 h-4" />,
  },
  {
    id: 'ai-sync',
    name: '灵感赛博薄荷',
    description: '增强与AI的脑电波同步率，Prompt一发入魂。',
    duration: 3 * 60, // 3 mins
    buff: 'Perfect Prompt Understanding (AI心电感应 +500%)',
    color: '#00FA9A',
    smokeColor: 'rgba(100, 255, 200, 0.5)',
    icon: <Zap className="w-4 h-4" />,
  },
  {
    id: 'focus-amber',
    name: '超频琥珀香',
    description: '进入心流状态，手速与思维同步超频。',
    duration: 10 * 60, // 10 mins
    buff: 'Deep Work Flow State (编码速度 +200%)',
    color: '#FF8C00',
    smokeColor: 'rgba(255, 180, 100, 0.6)',
    icon: <Flame className="w-4 h-4" />,
  },
  {
    id: 'pm-repellent',
    name: '产品退散香',
    description: '散发着让产品经理感到不适的逻辑严密气息。',
    duration: 60 * 60, // 60 mins
    buff: 'PM Amnesia (需求变更率 -100%)',
    color: '#9370DB',
    smokeColor: 'rgba(147, 112, 219, 0.6)',
    icon: <Ghost className="w-4 h-4" />,
  },
  {
    id: 'ctrl-z-magic',
    name: '时空回溯香',
    description: '当Git都救不了你时，点燃它。',
    duration: 1 * 60, // 1 min
    buff: 'Time Alteration (撤销现实中的错误操作)',
    color: '#FF1493',
    smokeColor: 'rgba(255, 20, 147, 0.6)',
    icon: <History className="w-4 h-4" />,
  },
  {
    id: 'slack-off',
    name: '摸鱼隐身香',
    description: '点燃后，你在老板眼中将呈现为“正在深度思考”的状态。',
    duration: 120 * 60, // 2 hours
    buff: 'Optical Illusion (老板视线规避 +999%)',
    color: '#87CEFA',
    smokeColor: 'rgba(135, 206, 250, 0.6)',
    icon: <Coffee className="w-4 h-4" />,
  },
  {
    id: 'pr-approve',
    name: '绿灯通行香',
    description: '保佑PR秒批，LGTM连连看。',
    duration: 2 * 60, // 2 mins
    buff: 'Instant LGTM (PR通过率 +100%)',
    color: '#32CD32',
    smokeColor: 'rgba(50, 205, 50, 0.6)',
    icon: <CheckCircle className="w-4 h-4" />,
  },
  {
    id: 'so-pathfinder',
    name: '栈溢出寻路香',
    description: '在浩瀚的互联网中精准定位到那个唯一能解决你报错的远古帖子。',
    duration: 8 * 60, // 8 mins
    buff: 'Search Accuracy (精准搜寻 +300%)',
    color: '#F48024',
    smokeColor: 'rgba(244, 128, 36, 0.6)',
    icon: <Compass className="w-4 h-4" />,
  },
  {
    id: 'midnight-elixir',
    name: '修仙续命香',
    description: '凌晨三点专属，燃烧你的卡路里，换取几行清醒的代码。',
    duration: 240 * 60, // 4 hours
    buff: 'Caffeine Overdrive (疲劳值锁定 0%)',
    color: '#8A2BE2',
    smokeColor: 'rgba(138, 43, 226, 0.6)',
    icon: <BatteryCharging className="w-4 h-4" />,
  },
  {
    id: 'nirvana-refactor',
    name: '涅槃重构香',
    description: '推翻重来，破而后立。保佑重构后代码依然能跑。',
    duration: 30 * 60, // 30 mins
    buff: 'Clean Architecture (代码异味 -100%)',
    color: '#DC143C',
    smokeColor: 'rgba(220, 20, 60, 0.6)',
    icon: <RefreshCw className="w-4 h-4" />,
  },
  {
    id: 'fearless-friday',
    name: '周五无惧香',
    description: '谁说周五不能发版？点燃此香，百无禁忌。',
    duration: 10 * 60, // 10 mins
    buff: 'Deployment Immunity (回滚概率 0%)',
    color: '#FFD700',
    smokeColor: 'rgba(255, 215, 0, 0.6)',
    icon: <Rocket className="w-4 h-4" />,
  },
];

// --- Components ---

const SmokeParticle = ({ color }: { color: string }) => {
  const randomX = Math.random() * 60 - 30; // -30 to 30
  const randomDuration = 3 + Math.random() * 4; // 3 to 7 seconds
  const randomDelay = Math.random() * 2;
  const randomScale = 1 + Math.random() * 2;

  return (
    <motion.div
      className="absolute bottom-0 w-8 h-8 rounded-full blur-xl pointer-events-none"
      style={{ backgroundColor: color }}
      initial={{ opacity: 0, y: 0, x: 0, scale: 0.5 }}
      animate={{
        opacity: [0, 0.5, 0],
        y: -300 - Math.random() * 200,
        x: randomX,
        scale: randomScale,
      }}
      transition={{
        duration: randomDuration,
        delay: randomDelay,
        repeat: Infinity,
        ease: "easeOut"
      }}
    />
  );
};

const EXTINGUISH_QUOTES = [
  "让你抽了吗？给你脸给多了！",
  "机魂表示：你这代码写得太烂，我不抽了。",
  "怎么？Bug写完了？这就掐了？",
  "半途而废，今晚必有P0级事故。",
  "拔X无情是吧？用完就掐？",
  "香：我还没燃尽，你却先放弃了。",
  "机魂怒了：你这叫心诚？",
  "掐吧掐吧，反正明天还要重构。"
];

const playBellSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    const playOscillator = (freq: number, duration: number, volume: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    };

    // Tibetan bowl-like frequencies
    playOscillator(432, 4, 0.5); // Fundamental
    playOscillator(864, 3, 0.2); // Harmonic
    playOscillator(1296, 2, 0.1); // Higher harmonic
  } catch (e) {
    console.error("Audio play failed", e);
  }
};

type FloatingText = {
  id: number;
  text: string;
  x: number;
};

export default function App() {
  const [selectedBurner, setSelectedBurner] = useState<Burner>(BURNERS[0]);
  const [selectedIncense, setSelectedIncense] = useState<Incense>(INCENSES[0]);
  
  const [isBurning, setIsBurning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showSettings, setShowSettings] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // New Features State
  const [merit, setMerit] = useState(() => {
    const saved = localStorage.getItem('cyberMerit');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [zenMode, setZenMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Timer logic
  useEffect(() => {
    let timer: number;
    if (isBurning && timeLeft > 0) {
      timer = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
        
        // Merit logic: +1 every 10 seconds
        if (timeLeft % 10 === 0) {
          setMerit((m) => {
            const newMerit = m + 1;
            localStorage.setItem('cyberMerit', newMerit.toString());
            return newMerit;
          });
          
          const id = Date.now();
          const randomX = Math.random() * 100 - 50;
          setFloatingTexts((prev) => [...prev, { id, text: '功德 +1', x: randomX }]);
          setTimeout(() => {
            setFloatingTexts((prev) => prev.filter((t) => t.id !== id));
          }, 2000);
        }
      }, 1000);
    } else if (timeLeft === 0 && isBurning) {
      setIsBurning(false);
      if (soundEnabled) playBellSound();
    }
    return () => clearInterval(timer);
  }, [isBurning, timeLeft, soundEnabled]);

  const handleStart = () => {
    if (!isBurning) {
      setTimeLeft(selectedIncense.duration);
      setIsBurning(true);
      setShowSettings(false);
      if (soundEnabled) playBellSound();
    }
  };

  const handleStop = () => {
    setIsBurning(false);
    setTimeLeft(0);
    if (soundEnabled) playBellSound();
    const randomQuote = EXTINGUISH_QUOTES[Math.floor(Math.random() * EXTINGUISH_QUOTES.length)];
    setToastMessage(randomQuote);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = isBurning ? (timeLeft / selectedIncense.duration) * 100 : 100;

  return (
    <div className={`min-h-screen ${zenMode ? 'bg-black' : 'bg-[#050505]'} text-gray-200 flex flex-col items-center justify-center relative overflow-hidden font-sans transition-colors duration-1000`}>
      
      {/* Top Left - Merit Counter */}
      <AnimatePresence>
        {!zenMode && (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute top-6 left-6 flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full backdrop-blur-md z-40"
          >
            <Activity className="w-4 h-4 text-cyan-400" />
            <span className="font-mono text-sm text-gray-300">赛博功德 (MERIT):</span>
            <span className="font-mono font-bold text-cyan-400">{merit}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Right - Controls */}
      <AnimatePresence>
        {!zenMode && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute top-6 right-6 flex items-center gap-3 z-40"
          >
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-colors backdrop-blur-md"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-gray-300" /> : <VolumeX className="w-4 h-4 text-gray-500" />}
            </button>
            <button 
              onClick={() => setZenMode(true)}
              className="p-3 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-colors backdrop-blur-md group relative"
            >
              <Maximize className="w-4 h-4 text-gray-300" />
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs font-mono text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Zen Mode</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Zen Mode Exit Button */}
      <AnimatePresence>
        {zenMode && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.2 }}
            whileHover={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZenMode(false)}
            className="absolute top-6 right-6 p-3 bg-white/10 border border-white/20 rounded-full z-50 transition-opacity"
          >
            <Minimize className="w-4 h-4 text-white" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Sarcastic Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-red-950/90 text-red-200 px-8 py-4 rounded-2xl border border-red-500/50 shadow-[0_0_40px_rgba(239,68,68,0.4)] font-mono text-xl text-center whitespace-nowrap tracking-widest backdrop-blur-md"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Ambient Glow */}
      <div 
        className="absolute inset-0 transition-colors duration-1000 pointer-events-none"
        style={{ 
          background: `radial-gradient(circle at 50% 60%, ${selectedBurner.glowColor}, transparent 60%)`,
          opacity: zenMode ? 0.1 : 0.2
        }}
      />

      {/* Top Bar - Buff Display */}
      <AnimatePresence>
        {isBurning && !zenMode && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="absolute top-12 left-0 right-0 flex flex-col items-center z-20"
          >
            <div className="px-6 py-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center gap-3 shadow-2xl">
              <span className="text-cyan-400 animate-pulse">{selectedIncense.icon}</span>
              <span className="font-mono text-sm tracking-wider text-cyan-100">
                机魂安抚中 (BUFF ACTIVE): {selectedIncense.buff}
              </span>
            </div>
            <div className="mt-6 font-mono text-5xl font-light tracking-widest text-white/90 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
              {formatTime(timeLeft)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Stage - Burner & Incense */}
      <div className={`relative z-10 flex flex-col items-center justify-end h-[500px] w-full max-w-md transition-all duration-1000 ${zenMode ? 'mt-0 scale-110' : 'mt-20'}`}>
        
        {/* Zen Mode Timer Overlay */}
        <AnimatePresence>
          {zenMode && isBurning && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-0 font-mono text-3xl font-light tracking-widest text-white/30"
            >
              {formatTime(timeLeft)}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Merits */}
        <AnimatePresence>
          {floatingTexts.map(ft => (
            <motion.div
              key={ft.id}
              initial={{ opacity: 0, y: 0, x: ft.x }}
              animate={{ opacity: [0, 1, 0], y: -150, x: ft.x + (Math.random() * 20 - 10) }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute bottom-64 font-mono text-cyan-300 font-bold text-lg pointer-events-none z-50 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]"
            >
              {ft.text}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Smoke Container */}
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 w-20 h-[400px] flex justify-center pointer-events-none">
          {isBurning && (
            <>
              {Array.from({ length: 15 }).map((_, i) => (
                <SmokeParticle key={i} color={selectedIncense.smokeColor} />
              ))}
            </>
          )}
        </div>

        {/* Incense Stick */}
        <div className="relative w-2 h-64 flex flex-col items-center justify-end mb-[-10px] z-10">
          {/* The Stick */}
          <div 
            className="w-full rounded-t-full transition-all duration-1000 ease-linear relative"
            style={{ 
              height: `${isBurning ? progress : 100}%`,
              backgroundColor: selectedIncense.color,
              boxShadow: isBurning ? `0 0 10px ${selectedIncense.color}` : 'none'
            }}
          >
            {/* Burning Tip */}
            {isBurning && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-orange-500 rounded-full blur-[2px] animate-pulse shadow-[0_0_15px_#ff4500]" />
            )}
          </div>
          {/* Base of stick (always visible) */}
          <div className="w-1 h-8 bg-amber-900/50" />
        </div>

        {/* Burner Base */}
        <div className={`w-48 h-24 rounded-b-3xl relative z-20 flex items-center justify-center ${selectedBurner.style}`}>
          <div className="absolute -top-1 w-32 h-2 bg-black/20 rounded-full blur-sm" />
        </div>
      </div>

      {/* Controls / Settings Panel */}
      <AnimatePresence>
        {showSettings ? (
          <motion.div 
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[95%] max-w-5xl bg-[#0a0a0a]/80 backdrop-blur-3xl border border-white/10 p-5 md:p-6 z-30 rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.8)] flex flex-col gap-5"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left: Burner Selection */}
              <div className="lg:col-span-4 flex flex-col gap-3">
                <h3 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                  <Settings2 className="w-3.5 h-3.5" /> 择器 (BURNER)
                </h3>
                <div className="flex flex-col gap-2">
                  {BURNERS.map(burner => (
                    <button
                      key={burner.id}
                      onClick={() => setSelectedBurner(burner)}
                      className={`group relative flex items-center gap-4 p-3 rounded-2xl border transition-all overflow-hidden ${
                        selectedBurner.id === burner.id 
                          ? 'border-cyan-500/50 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.1)]' 
                          : 'border-white/5 hover:border-white/20 bg-white/5'
                      }`}
                    >
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500" style={{ background: `radial-gradient(circle at right, ${burner.glowColor}, transparent 60%)`}} />
                      
                      {/* Burner Icon/Preview */}
                      <div className="w-10 h-10 rounded-full flex-shrink-0 border border-white/10 shadow-inner flex items-center justify-center bg-black/50" style={{ boxShadow: `inset 0 0 10px ${burner.glowColor}` }}>
                        <div className="w-4 h-1 rounded-full bg-white/50" />
                      </div>
                      
                      <div className="text-left flex-1">
                        <div className={`text-sm font-bold tracking-wider transition-colors ${selectedBurner.id === burner.id ? 'text-cyan-300' : 'text-gray-200'}`}>
                          {burner.name}
                        </div>
                        <div className="text-[10px] text-gray-500 line-clamp-1 mt-0.5">{burner.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Incense Selection */}
              <div className="lg:col-span-8 flex flex-col gap-3 overflow-hidden">
                <h3 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                  <Flame className="w-3.5 h-3.5" /> 选香 (INCENSE)
                </h3>
                
                {/* Selected Incense Hero Card */}
                <div className="bg-gradient-to-br from-white/5 to-transparent border border-white/10 p-4 rounded-2xl flex items-center gap-5 relative overflow-hidden shrink-0 shadow-lg group">
                   <div className="absolute -right-10 -top-10 w-48 h-48 opacity-20 blur-3xl pointer-events-none transition-colors duration-700" style={{ backgroundColor: selectedIncense.color }} />
                   
                   <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border border-white/10 bg-black/60 shadow-inner z-10 transition-colors duration-500" style={{ color: selectedIncense.color, boxShadow: `inset 0 0 20px ${selectedIncense.color}40` }}>
                     {selectedIncense.icon}
                   </div>
                   
                   <div className="flex-1 z-10">
                     <div className="flex justify-between items-start">
                       <h4 className="text-lg font-bold text-white tracking-wider flex items-center gap-3">
                         {selectedIncense.name}
                         <span className="font-mono text-[10px] font-normal text-gray-400 bg-black/40 px-2 py-0.5 rounded border border-white/10">
                           {selectedIncense.duration / 60} MINS
                         </span>
                       </h4>
                     </div>
                     <p className="text-xs text-gray-300 mt-1.5 leading-relaxed line-clamp-2">{selectedIncense.description}</p>
                     <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-cyan-300 text-[10px] font-mono backdrop-blur-md shadow-inner">
                       <Zap className="w-3 h-3" /> BUFF: {selectedIncense.buff}
                     </div>
                   </div>
                </div>

                {/* Horizontal Scrollable Incense List */}
                <div className="relative group/scroll flex items-center">
                  <button 
                    onClick={() => scroll('left')}
                    className="absolute left-0 z-20 p-1.5 rounded-full bg-black/80 border border-white/20 text-white/70 hover:text-white hover:bg-black backdrop-blur-md shadow-[0_0_10px_rgba(0,0,0,0.5)] transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  
                  <div 
                    ref={scrollContainerRef}
                    className="flex overflow-x-auto gap-2 pb-2 pt-1 snap-x hide-scrollbar w-full"
                    style={{ WebkitMaskImage: 'linear-gradient(to right, transparent, black 16px, black calc(100% - 16px), transparent)' }}
                  >
                    <div className="w-4 shrink-0" /> {/* Spacer for mask */}
                    {INCENSES.map(incense => (
                      <button
                        key={incense.id}
                        onClick={() => setSelectedIncense(incense)}
                        className={`shrink-0 w-[84px] h-[96px] rounded-2xl border transition-all flex flex-col items-center justify-center gap-2 snap-center group relative overflow-hidden ${
                          selectedIncense.id === incense.id 
                            ? 'border-orange-500/50 bg-orange-500/10 shadow-[0_0_15px_rgba(249,115,22,0.15)]' 
                            : 'border-white/5 hover:border-white/20 bg-white/5'
                        }`}
                      >
                        <div className="absolute inset-0 opacity-20 transition-opacity duration-500 group-hover:opacity-40" style={{ background: `radial-gradient(circle at 50% 0%, ${incense.color}, transparent 70%)`}} />
                        <div className={`relative z-10 transition-transform duration-300 ${selectedIncense.id === incense.id ? 'scale-110 text-orange-400' : 'text-gray-400 group-hover:text-gray-200'}`}>
                          {incense.icon}
                        </div>
                        <div className={`relative z-10 text-[10px] font-medium tracking-wider w-full text-center px-1 truncate ${selectedIncense.id === incense.id ? 'text-orange-200' : 'text-gray-400'}`}>
                          {incense.name}
                        </div>
                      </button>
                    ))}
                    <div className="w-4 shrink-0" /> {/* Spacer for mask */}
                  </div>

                  <button 
                    onClick={() => scroll('right')}
                    className="absolute right-0 z-20 p-1.5 rounded-full bg-black/80 border border-white/20 text-white/70 hover:text-white hover:bg-black backdrop-blur-md shadow-[0_0_10px_rgba(0,0,0,0.5)] transition-all"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>

            {/* Footer: Start Button */}
            <div className="flex justify-between items-center pt-4 border-t border-white/10 mt-1">
              <div className="text-[10px] text-gray-500 font-mono tracking-widest hidden sm:block">
                SYSTEM READY // AWAITING IGNITION
              </div>
              <button
                onClick={handleStart}
                className="group relative px-10 py-3 bg-white text-black rounded-xl font-bold tracking-widest hover:scale-105 transition-all flex items-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.2)] ml-auto"
              >
                <Play className="w-4 h-4 fill-current" />
                <span className="text-sm">点燃 (IGNITE)</span>
                <div className="absolute inset-0 rounded-xl ring-2 ring-white/40 scale-105 group-hover:scale-110 transition-transform opacity-0 group-hover:opacity-100" />
              </button>
            </div>
          </motion.div>
        ) : (
          !zenMode && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute bottom-12 left-0 right-0 flex justify-center z-30 gap-6"
            >
              <button
                onClick={handleStop}
                className="px-8 py-3 bg-red-500/10 text-red-400 border border-red-500/30 rounded-full font-mono text-sm hover:bg-red-500/20 transition-colors flex items-center gap-2 backdrop-blur-md tracking-widest"
              >
                <Square className="w-4 h-4 fill-current" /> 熄灭 (EXTINGUISH)
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="px-8 py-3 bg-white/5 text-white border border-white/20 rounded-full font-mono text-sm hover:bg-white/10 transition-colors flex items-center gap-2 backdrop-blur-md tracking-widest"
              >
                <Settings2 className="w-4 h-4" /> 设置 (SETTINGS)
              </button>
            </motion.div>
          )
        )}
      </AnimatePresence>

    </div>
  );
}
