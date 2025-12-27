
import React, { useState, useEffect, useCallback } from 'react';
import { 
  StoryboardConfig, 
  CameraShot, 
  GeneratedFrame, 
  VisualStyle, 
  AspectRatio 
} from './types';
import { 
  DAILY_LIMIT, 
  STORAGE_KEY_USAGE, 
  STORAGE_KEY_DATE, 
  DEFAULT_CONFIG,
  LENS_OPTIONS
} from './constants';
import { generateStoryboardFrame } from './services/geminiService';

const App: React.FC = () => {
  const [config, setConfig] = useState<StoryboardConfig>(DEFAULT_CONFIG);
  const [frames, setFrames] = useState<GeneratedFrame[]>([]);
  const [loading, setLoading] = useState(false);
  const [remaining, setRemaining] = useState(DAILY_LIMIT);
  const [currentShotIndex, setCurrentShotIndex] = useState(-1);

  // Initialize usage limits
  useEffect(() => {
    const today = new Date().toDateString();
    const storedDate = localStorage.getItem(STORAGE_KEY_DATE);
    const storedUsage = localStorage.getItem(STORAGE_KEY_USAGE);

    if (storedDate !== today) {
      localStorage.setItem(STORAGE_KEY_DATE, today);
      localStorage.setItem(STORAGE_KEY_USAGE, '0');
      setRemaining(DAILY_LIMIT);
    } else {
      const used = parseInt(storedUsage || '0');
      setRemaining(Math.max(0, DAILY_LIMIT - used));
    }
  }, []);

  const updateUsage = (count: number) => {
    const used = parseInt(localStorage.getItem(STORAGE_KEY_USAGE) || '0') + count;
    localStorage.setItem(STORAGE_KEY_USAGE, used.toString());
    setRemaining(Math.max(0, DAILY_LIMIT - used));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setConfig(prev => ({ ...prev, referenceImage: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const generateStoryboard = async () => {
    if (!config.character || !config.scene) {
      alert("يرجى إدخال وصف الشخصية والمشهد أولاً.");
      return;
    }

    if (remaining < 4) {
      alert("لقد وصلت إلى الحد اليومي المسموح به.");
      return;
    }

    setLoading(true);
    setFrames([]);
    const shots = [
      CameraShot.WIDE,
      CameraShot.MEDIUM,
      CameraShot.CLOSEUP,
      CameraShot.DYNAMIC
    ];

    const newFrames: GeneratedFrame[] = [];
    
    try {
      for (let i = 0; i < shots.length; i++) {
        setCurrentShotIndex(i);
        const frame = await generateStoryboardFrame(config, shots[i]);
        newFrames.push(frame);
        // Incremental update for better UX
        setFrames(prev => [...prev, frame]);
      }
      updateUsage(4);
    } catch (err) {
      alert("حدث خطأ أثناء توليد القصة. يرجى المحاولة لاحقاً.");
    } finally {
      setLoading(false);
      setCurrentShotIndex(-1);
    }
  };

  const copyPrompt = (frame: GeneratedFrame) => {
    const text = `Character: ${config.character}\nScene: ${config.scene}\nShot: ${frame.shotType}`;
    navigator.clipboard.writeText(text);
    alert("تم نسخ الوصف!");
  };

  return (
    <div className="min-h-screen pb-20 px-4 md:px-8">
      {/* Header */}
      <header className="py-12 text-center">
        <h1 className="text-5xl md:text-7xl font-black mb-2 gold-gradient-text tracking-tighter">
          MUBHIR AI STUDIO
        </h1>
        <p className="text-gray-400 text-lg tracking-widest uppercase opacity-70">
          Advanced Storyboard Engine
        </p>
        <div className="mt-4 inline-block px-4 py-1 rounded-full border border-yellow-900/50 bg-yellow-900/10 text-yellow-500 text-sm font-bold">
          <i className="fas fa-bolt ml-2"></i>
          المتبقي اليوم: {remaining} صورة
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Controls Panel */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-zinc-900/50 border gold-border rounded-3xl p-6 backdrop-blur-xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <i className="fas fa-pen-nib text-yellow-500"></i>
              توصيف المشهد
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2 font-bold">وصف الشخصية</label>
                <textarea 
                  value={config.character}
                  onChange={e => setConfig(prev => ({ ...prev, character: e.target.value }))}
                  placeholder="مثال: رجل في الأربعين، يرتدي معطفاً طويلاً، ملامح حادة..."
                  className="w-full h-32 bg-black border-2 gold-border rounded-2xl p-4 focus:outline-none custom-scrollbar resize-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2 font-bold">وصف المشهد</label>
                <textarea 
                  value={config.scene}
                  onChange={e => setConfig(prev => ({ ...prev, scene: e.target.value }))}
                  placeholder="مثال: يركض في زقاق مظلم تحت المطر، أضواء النيون تنعكس..."
                  className="w-full h-32 bg-black border-2 gold-border rounded-2xl p-4 focus:outline-none custom-scrollbar resize-none"
                />
              </div>
            </div>
          </section>

          <section className="bg-zinc-900/50 border gold-border rounded-3xl p-6 backdrop-blur-xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <i className="fas fa-sliders text-yellow-500"></i>
              إعدادات متقدمة
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">النمط البصري</label>
                <select 
                  value={config.style}
                  onChange={e => setConfig(prev => ({ ...prev, style: e.target.value as VisualStyle }))}
                  className="w-full bg-black border-2 gold-border rounded-xl p-2 focus:outline-none text-sm"
                >
                  <option value={VisualStyle.CINEMATIC}>سينمائي واقعي</option>
                  <option value={VisualStyle.PIXAR}>Pixar (3D)</option>
                  <option value={VisualStyle.ANIME}>Anime</option>
                  <option value={VisualStyle.STYLIZED_3D}>Stylized 3D</option>
                  <option value={VisualStyle.DARK_THRILLER}>Dark Thriller</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">العدسة</label>
                <select 
                  value={config.lens}
                  onChange={e => setConfig(prev => ({ ...prev, lens: e.target.value }))}
                  className="w-full bg-black border-2 gold-border rounded-xl p-2 focus:outline-none text-sm"
                >
                  {LENS_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">نسبة الأبعاد</label>
                <select 
                  value={config.ratio}
                  onChange={e => setConfig(prev => ({ ...prev, ratio: e.target.value as AspectRatio }))}
                  className="w-full bg-black border-2 gold-border rounded-xl p-2 focus:outline-none text-sm"
                >
                  <option value={AspectRatio.SQUARE}>1:1</option>
                  <option value={AspectRatio.LANDSCAPE}>16:9</option>
                  <option value={AspectRatio.PORTRAIT}>9:16</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">صورة مرجعية</label>
                <div className="relative">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  />
                  <div className={`w-full bg-black border-2 gold-border rounded-xl p-2 text-center text-xs truncate ${config.referenceImage ? 'text-yellow-500' : 'text-gray-400'}`}>
                    {config.referenceImage ? 'تم الاختيار ✓' : 'اختر صورة'}
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={generateStoryboard}
              disabled={loading}
              className={`w-full mt-8 py-4 rounded-2xl font-black text-xl flex items-center justify-center gap-3 transition-all ${
                loading 
                ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' 
                : 'bg-gradient-to-r from-yellow-600 to-yellow-400 text-black hover:scale-[1.02] active:scale-95 shadow-[0_0_20px_rgba(212,175,55,0.3)]'
              }`}
            >
              {loading ? (
                <>
                  <i className="fas fa-circle-notch fa-spin"></i>
                  جاري التوليد...
                </>
              ) : (
                <>
                  <i className="fas fa-clapperboard"></i>
                  توليد الستوريبورد
                </>
              )}
            </button>
            
            {config.referenceImage && (
              <button 
                onClick={() => setConfig(prev => ({ ...prev, referenceImage: undefined }))}
                className="w-full mt-2 text-red-500 text-xs py-1"
              >
                حذف الصورة المرجعية
              </button>
            )}
          </section>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-8">
          {frames.length === 0 && !loading && (
            <div className="h-[600px] border-2 border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-zinc-700">
              <i className="fas fa-film text-6xl mb-4"></i>
              <p className="text-xl">ابدأ بكتابة وصف المشهد لتوليد لوحة القصة</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {frames.map((frame, index) => (
              <div 
                key={frame.id} 
                className="group relative bg-zinc-900 border gold-border rounded-3xl overflow-hidden animate-in fade-in zoom-in duration-500"
              >
                <div className="aspect-video bg-black overflow-hidden">
                  <img 
                    src={frame.imageUrl} 
                    alt={frame.shotType} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>
                <div className="p-4 flex justify-between items-center bg-black/80 backdrop-blur-md">
                  <div>
                    <span className="text-xs text-yellow-500 font-bold uppercase tracking-widest">{frame.shotType}</span>
                    <p className="text-[10px] text-gray-500">FRAME #{index + 1}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => copyPrompt(frame)}
                      className="p-2 hover:text-yellow-500 transition-colors" title="نسخ البرومبت"
                    >
                      <i className="fas fa-copy"></i>
                    </button>
                    <a 
                      href={frame.imageUrl} 
                      download={`frame_${index + 1}.png`}
                      className="p-2 hover:text-yellow-500 transition-colors" title="تحميل"
                    >
                      <i className="fas fa-download"></i>
                    </a>
                  </div>
                </div>
              </div>
            ))}
            
            {loading && frames.length < 4 && (
              <div className="aspect-video bg-zinc-900/50 border-2 border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center animate-pulse">
                <i className="fas fa-camera-retro text-4xl mb-2 text-zinc-700"></i>
                <p className="text-xs text-zinc-600 font-bold uppercase">Generating {Object.values(CameraShot)[currentShotIndex]}</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-20 py-8 border-t border-zinc-900 text-center">
        <p className="text-zinc-600 text-sm">
          Designed & Engineered by <span className="text-yellow-500 font-bold">Saber Aliwa</span>
        </p>
        <p className="text-[10px] text-zinc-800 mt-1">MUBHIR AI STUDIO © 2025</p>
      </footer>
    </div>
  );
};

export default App;
