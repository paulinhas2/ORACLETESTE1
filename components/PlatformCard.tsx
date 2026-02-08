import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Timer, ExternalLink, CheckCircle, Crosshair } from 'lucide-react';
import { Platform, Language } from '../types';
import { TranslationMap } from '../translations';

interface PlatformCardProps {
  platform: Platform;
  isScanning?: boolean;
  t: TranslationMap;
  language: Language;
}

const PlatformCard: React.FC<PlatformCardProps> = ({ platform, isScanning, t, language }) => {
  const [countdown, setCountdown] = useState<string>('');
  
  const isHighProb = (platform.rtp || 0) > 90;

  useEffect(() => {
    let interval: any;
    if (platform.status === 'unlocked' && platform.cooldownEnd) {
      const updateTimer = () => {
        const now = Date.now();
        const diff = platform.cooldownEnd! - now;
        
        if (diff <= 0) {
          setCountdown('00:00:00');
        } else {
          const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
          const m = Math.floor((diff / (1000 * 60)) % 60);
          const s = Math.floor((diff / 1000) % 60);
          setCountdown(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
        }
      };
      updateTimer();
      interval = setInterval(updateTimer, 1000);
    }
    return () => clearInterval(interval);
  }, [platform.status, platform.cooldownEnd]);

  const openLink = () => {
    if (platform.status === 'unlocked') {
      window.open(platform.url, '_blank');
    }
  };

  // Date Formatting Logic
  const formatDate = (dateStr: string) => {
    // Assuming dateStr comes in as DD/MM/YYYY from constants
    if (!dateStr) return '--/--/----';
    const parts = dateStr.split('/');
    if (parts.length !== 3) return dateStr;

    const [day, month, year] = parts;

    if (language === 'en-US') {
      return `${month}/${day}/${year}`;
    }
    return `${day}/${month}/${year}`;
  };

  const displayDate = formatDate(platform.lastUpdate);

  return (
    <motion.div 
      id={`platform-${platform.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`relative w-full border-b py-4 px-3 transition-all duration-100 
        ${isScanning ? 'bg-emerald-950/40 border-emerald-500/50 z-10 scale-[1.02]' : 'bg-transparent border-zinc-900'}
        ${platform.status === 'unlocked' ? 'bg-emerald-950/10' : ''}
      `}
    >
      {isScanning && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 animate-pulse"></div>
      )}

      {/* Header Info Row */}
      <div className="flex justify-between items-center mb-2">
        <div className="flex flex-col">
          <span className={`text-[10px] font-mono uppercase tracking-widest mb-1 ${isScanning ? 'text-emerald-400' : 'text-zinc-600'}`}>
            {isScanning ? t.dashboard.targeting : t.dashboard.target_id}
          </span>
          <span className={`text-sm font-bold font-mono tracking-wide ${platform.status === 'unlocked' || isScanning ? 'text-emerald-400' : 'text-zinc-300'}`}>
            {platform.name}
          </span>
        </div>
        
        <div className="flex gap-4 text-right">
           <div className="flex flex-col items-end">
              <span className="text-[10px] text-zinc-600 uppercase font-mono tracking-widest">{t.dashboard.date}</span>
              <span className="text-xs font-mono text-zinc-400 flex items-center gap-1">
                {displayDate}
              </span>
           </div>
           <div className="flex flex-col items-end min-w-[50px]">
              <span className="text-[10px] text-zinc-600 uppercase font-mono tracking-widest">{t.dashboard.rtp}</span>
              <span className={`text-sm font-mono font-bold ${isHighProb || isScanning ? 'text-emerald-600' : 'text-red-700'} ${platform.status === 'locked' && !isScanning ? 'blur-[4px] opacity-40 select-none' : ''}`}>
                {isScanning ? t.dashboard.scan : (platform.status === 'locked' ? '99.9%' : `${platform.rtp}%`)}
              </span>
           </div>
        </div>
      </div>

      {/* Link Row */}
      <div 
        onClick={openLink}
        className={`relative mt-2 p-3 flex items-center overflow-hidden transition-all group ${
          platform.status === 'unlocked' 
            ? 'bg-emerald-950/20 border border-emerald-900/30 cursor-pointer hover:bg-emerald-900/20' 
            : isScanning
              ? 'bg-emerald-900/20 border border-emerald-500/30'
              : 'bg-zinc-950/50 border border-zinc-900/50 cursor-not-allowed'
        }`}
      >
         <span className={`text-[10px] font-mono mr-2 select-none ${isScanning ? 'text-emerald-500' : 'text-zinc-600'}`}>{t.dashboard.url}:</span>
         
         {platform.status === 'unlocked' ? (
           <>
             <span className="font-mono text-xs text-emerald-500 truncate flex-1 tracking-tighter">
               {platform.url}
             </span>
             <ExternalLink size={12} className="text-emerald-600 ml-2" />
           </>
         ) : (
           <>
             <span className={`font-mono text-xs truncate flex-1 tracking-tighter filter blur-[6px] select-none ${isScanning ? 'text-emerald-700 opacity-80' : 'text-zinc-500 opacity-30'}`}>
               {platform.url}
             </span>
             {isScanning ? (
               <Crosshair size={12} className="text-emerald-500 animate-spin" />
             ) : (
               <Lock size={12} className="text-zinc-700 ml-2" />
             )}
           </>
         )}
      </div>
      
      {platform.status === 'unlocked' && (
         <div className="flex justify-between items-center mt-2 px-1">
            <span className="text-[9px] font-mono text-emerald-700 flex items-center gap-1">
              <CheckCircle size={10} /> {t.dashboard.decrypted}
            </span>
            <span className="text-[9px] font-mono text-zinc-500 flex items-center gap-1">
              <Timer size={10} /> {countdown}
            </span>
         </div>
      )}
    </motion.div>
  );
};

export default PlatformCard;