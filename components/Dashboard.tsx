import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Lock, Unlock, Radio, Server, Timer, CalendarClock } from 'lucide-react';
import { Platform, Language } from '../types';
import PlatformCard from './PlatformCard';
import { TranslationMap } from '../translations';

interface DashboardProps {
  platforms: Platform[];
  onUpdatePlatform: (id: string, updates: Partial<Platform>) => void;
  onRequestDecrypt: () => void;
  onLogout: () => void;
  isScanningGlobal: boolean;
  scanningCurrentId: string | null;
  language: Language;
  globalCooldown: number;
  sessionExpiresAt?: string;
  t: TranslationMap;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  platforms, 
  onUpdatePlatform, 
  onRequestDecrypt, 
  onLogout,
  isScanningGlobal,
  scanningCurrentId,
  language,
  globalCooldown,
  sessionExpiresAt,
  t
}) => {
  
  const lockedCount = platforms.filter(p => p.status === 'locked').length;
  const [time, setTime] = useState(new Date());
  const [cooldownRemaining, setCooldownRemaining] = useState<string | null>(null);

  useEffect(() => {
    // Immediate check on mount
    const checkTimer = () => {
        setTime(new Date());
        if (globalCooldown > 0) {
            const now = Date.now();
            const diff = globalCooldown - now;
            if (diff > 0) {
              const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
              const m = Math.floor((diff / (1000 * 60)) % 60);
              const s = Math.floor((diff / 1000) % 60);
              setCooldownRemaining(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
            } else {
              setCooldownRemaining(null);
            }
        } else {
            setCooldownRemaining(null);
        }
    };
    
    checkTimer();
    const timer = setInterval(checkTimer, 1000);
    return () => clearInterval(timer);
  }, [globalCooldown]);

  const formattedExpiry = sessionExpiresAt 
    ? new Date(sessionExpiresAt).toLocaleDateString(language === 'pt-BR' ? 'pt-BR' : 'en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }) 
    : '--/--';

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen pb-20 bg-black text-white"
    >
      {/* Minimal Header */}
      <header className="sticky top-0 z-40 bg-black/95 backdrop-blur-md border-b border-zinc-900 px-4 py-4">
        <div className="flex justify-between items-center max-w-2xl mx-auto">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <img src="https://iili.io/fbL5z8P.png" alt="Oracle Bet" className="w-8 h-8 object-contain" />
            <span className="text-xs font-mono font-bold tracking-[0.2em] text-zinc-400">
              ORACLE_BET_<span className="text-emerald-800">{t.dashboard.header_title_suffix}</span>
            </span>
          </div>

          {/* Right Side: Expiration & Status */}
          <div className="flex items-center gap-4">
            
            {/* Expiration Date Display */}
            <div className="flex items-center gap-2 border-r border-zinc-800 pr-4">
              <CalendarClock size={12} className="text-zinc-500" />
              <div className="flex flex-col items-end">
                <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-wide">{t.dashboard.expiration}</span>
                <span className="text-[10px] font-mono font-bold text-emerald-500">
                  {formattedExpiry}
                </span>
              </div>
            </div>

            {/* Online Status */}
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></div>
               <span className="text-[9px] font-mono text-emerald-900 uppercase hidden sm:block">{t.dashboard.online}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 mt-6">
        
        {/* Centralized Decrypt Action */}
        <div className="mb-8 flex flex-col items-center sticky top-20 z-30 bg-black/50 backdrop-blur-sm py-4">
          <button
            onClick={onRequestDecrypt}
            disabled={isScanningGlobal || lockedCount === 0 || cooldownRemaining !== null}
            className="group relative w-full max-w-sm h-14 bg-zinc-950 border border-zinc-800 overflow-hidden flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-80 disabled:cursor-not-allowed hover:border-emerald-900/50"
          >
            {isScanningGlobal ? (
              <span className="font-mono font-bold text-emerald-500 tracking-[0.2em] text-xs flex items-center gap-3">
                 <Radio size={14} className="animate-ping" /> {t.dashboard.scanning}
              </span>
            ) : cooldownRemaining ? (
              <span className="font-mono font-bold text-red-500 tracking-[0.2em] text-xs flex items-center gap-3">
                 <Timer size={14} /> {t.dashboard.button_cooldown} {cooldownRemaining}
              </span>
            ) : (
              <>
                <Unlock size={14} className="text-zinc-600 group-hover:text-emerald-500 transition-colors" />
                <span className="font-mono font-bold text-zinc-400 text-xs tracking-[0.2em] group-hover:text-emerald-500 transition-colors">
                  {t.dashboard.decrypt_button}
                </span>
              </>
            )}
            
            {/* Corner decorations */}
            <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-zinc-700"></div>
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-zinc-700"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-zinc-700"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-zinc-700"></div>
          </button>
          
          <p className="mt-2 text-[9px] text-zinc-700 font-mono uppercase tracking-widest">
            {lockedCount} {t.dashboard.nodes_detected}
          </p>
        </div>

        {/* Raw List - Unified with Partitions */}
        <div className="space-y-1 pb-10">
          {platforms.map((platform, index) => {
            const showPartitionHeader = index % 60 === 0;
            const partNumber = Math.floor(index / 60) + 1;
            
            return (
              <React.Fragment key={platform.id}>
                {showPartitionHeader && (
                  <div className="py-6 mt-4 mb-2 border-b border-zinc-900 flex items-center gap-4 opacity-50">
                    <Server size={14} className="text-zinc-600" />
                    <span className="text-xs font-mono font-bold text-zinc-600 tracking-[0.2em]">
                      {t.dashboard.partition}{partNumber.toString().padStart(2, '0')}
                    </span>
                    <div className="h-[1px] bg-zinc-900 flex-1"></div>
                  </div>
                )}
                <PlatformCard 
                  platform={platform}
                  isScanning={scanningCurrentId === platform.id}
                  t={t}
                  language={language}
                />
              </React.Fragment>
            );
          })}
        </div>
      </main>

      {/* Floating Logout - Minimal */}
      <div className="fixed bottom-6 right-6 z-40">
        <button 
          onClick={onLogout}
          className="w-10 h-10 bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600 hover:text-red-500 hover:border-red-900 transition-all"
        >
          <LogOut size={14} />
        </button>
      </div>
    </motion.div>
  );
};

export default Dashboard;