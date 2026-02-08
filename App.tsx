import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import Background from './components/Background';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { Platform, UserSession, Language } from './types';
import { INITIAL_PLATFORMS, COOLDOWN_DURATION_MS } from './constants';
import { translations } from './translations';
import { supabase } from './lib/supabase';

const App: React.FC = () => {
  const [session, setSession] = useState<UserSession>({ isAuthenticated: false, username: '', vipStatus: false });
  const [platforms, setPlatforms] = useState<Platform[]>(INITIAL_PLATFORMS);
  const [language, setLanguage] = useState<Language>('en-US');
  const [globalCooldown, setGlobalCooldown] = useState<number>(0);
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  
  // Animation State
  const [isScanningGlobal, setIsScanningGlobal] = useState(false);
  const [scanningCurrentId, setScanningCurrentId] = useState<string | null>(null);

  const t = translations[language];

  // --- 1. SESSION & COOLDOWN RESTORATION LOGIC ---
  const fetchUserStatus = async (userId: string) => {
    try {
      const { data: logs, error } = await supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;

      if (logs && logs.length > 0) {
        const lastLog = logs[0];
        const lastActionTime = new Date(lastLog.created_at).getTime();
        const now = Date.now();
        const diff = now - lastActionTime;

        if (diff < COOLDOWN_DURATION_MS) {
          // Cooldown is still active
          const cooldownEnd = lastActionTime + COOLDOWN_DURATION_MS;
          setGlobalCooldown(cooldownEnd);

          // Restore the unlocked status of the platform
          if (lastLog.platform_id) {
            updatePlatform(lastLog.platform_id, {
              status: 'unlocked',
              cooldownEnd: cooldownEnd
            });
          }
        }
      }
    } catch (err) {
      console.error('Error fetching logs:', err);
    }
  };

  const handleLogin = async (key: string): Promise<boolean | string> => {
    try {
      // Check Supabase for the key
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('access_key', key)
        .single();

      if (error || !user) {
        return false;
      }

      // 1. Check if expires_at is null
      if (!user.expires_at) {
        return `⛔ ${t.login.awaiting_activation}`;
      }

      // 2. Check if expired
      const now = new Date();
      const expires = new Date(user.expires_at);

      if (expires < now) {
        const formattedDate = expires.toLocaleDateString(language === 'pt-BR' ? 'pt-BR' : 'en-US');
        return `⛔ ${t.login.access_expired} ${formattedDate}.`;
      }

      // 3. Success
      const userSession: UserSession = {
        isAuthenticated: true,
        dbId: user.id,
        username: user.username || 'Agent',
        vipStatus: user.vip_status || false,
        expiresAt: user.expires_at
      };

      setSession(userSession);
      
      // Fetch status (cooldowns) after successful login
      await fetchUserStatus(user.id);
      
      return true;
    } catch (err) {
      console.error('Login error:', err);
      return false;
    }
  };

  const handleLogout = () => {
    setSession({ isAuthenticated: false, username: '', vipStatus: false });
    setGlobalCooldown(0);
    // Reset platforms to initial state visually
    setPlatforms(INITIAL_PLATFORMS);
  };

  const updatePlatform = (id: string, updates: Partial<Platform>) => {
    setPlatforms(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  // Called when user clicks "DECRYPT LINK" in Dashboard
  const handleRequestDecrypt = () => {
    setModalOpen(true);
  };

  // Called when user clicks "CONFIRM" in the Modal
  const confirmUnlock = () => {
    setModalOpen(false);
    startScanningSequence();
  };

  const startScanningSequence = () => {
    setIsScanningGlobal(true);
    
    // Get all locked platforms to "scan" through
    const lockedPlatforms = platforms.filter(p => p.status === 'locked');
    if (lockedPlatforms.length === 0) {
      setIsScanningGlobal(false);
      return;
    }

    // --- SMART HUNTING ALGORITHM ---
    const parseDate = (str: string) => {
      const parts = str.split('/');
      if (parts.length !== 3) return 0;
      return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
    }

    const sortedCandidates = [...lockedPlatforms].sort((a, b) => {
        const rtpA = a.rtp || 0;
        const rtpB = b.rtp || 0;
        const dateA = parseDate(a.lastUpdate);
        const dateB = parseDate(b.lastUpdate);

        if (Math.abs(rtpA - rtpB) > 1.5) {
            return rtpB - rtpA; 
        }
        return dateB - dateA;
    });

    const eliteCandidates = sortedCandidates.slice(0, 5);
    const winner = eliteCandidates[Math.floor(Math.random() * eliteCandidates.length)];

    let steps = 0;
    const maxSteps = 40; 
    const initialSpeed = 40;

    const runStep = () => {
      const randomIdx = Math.floor(Math.random() * lockedPlatforms.length);
      const randomId = lockedPlatforms[randomIdx].id;
      
      setScanningCurrentId(randomId);

      const element = document.getElementById(`platform-${randomId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'auto', block: 'center' });
      }

      steps++;

      if (steps < maxSteps) {
        setTimeout(runStep, initialSpeed + (steps * 2)); 
      } else {
        // Finish scan on the winner
        setScanningCurrentId(winner.id);
        const winElement = document.getElementById(`platform-${winner.id}`);
        if (winElement) winElement.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Small pause before unlocking & persisting
        setTimeout(async () => {
          const now = Date.now();
          const cooldownEnd = now + COOLDOWN_DURATION_MS;

          // 1. Save to Supabase
          if (session.dbId) {
            const { error } = await supabase.from('activity_logs').insert({
              user_id: session.dbId,
              platform_id: winner.id,
              action: 'unlock'
            });

            if (error) {
              console.error('Failed to log activity:', error);
            }
          }

          // 2. Update UI
          updatePlatform(winner.id, {
            status: 'unlocked',
            cooldownEnd: cooldownEnd
          });
          setGlobalCooldown(cooldownEnd);
          setScanningCurrentId(null);
          setIsScanningGlobal(false);
        }, 800);
      }
    };

    runStep();
  };

  return (
    <>
      <Background />
      <AnimatePresence mode="wait">
        {!session.isAuthenticated ? (
          <Login 
            key="login" 
            onLogin={handleLogin} 
            t={t} 
            language={language}
            setLanguage={setLanguage}
          />
        ) : (
          <Dashboard 
            key="dashboard"
            platforms={platforms}
            onUpdatePlatform={updatePlatform}
            onRequestDecrypt={handleRequestDecrypt} // Opens modal
            onLogout={handleLogout}
            isScanningGlobal={isScanningGlobal}
            scanningCurrentId={scanningCurrentId}
            language={language}
            globalCooldown={globalCooldown}
            sessionExpiresAt={session.expiresAt}
            t={t}
          />
        )}
      </AnimatePresence>

      {/* Global Confirmation Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#050505] border border-zinc-800 w-full max-w-sm p-6 shadow-2xl relative overflow-hidden"
            >
              {/* Scanline decoration */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none"></div>
              
              <div className="flex flex-col items-center text-center relative z-10">
                <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6">
                  <AlertTriangle size={32} className="text-emerald-500" />
                </div>
                
                <h3 className="text-lg font-mono font-bold text-white mb-4 tracking-widest">{t.modal.title}</h3>
                <p className="text-zinc-500 font-mono text-xs mb-8 leading-relaxed">
                  {t.modal.body_1}<br/><br/>
                  {t.modal.body_2}<br/>
                  <span className="text-emerald-500 font-bold block mt-2">{t.modal.cooldown_label}</span>
                </p>

                <div className="flex gap-0 w-full border border-zinc-800">
                  <button 
                    onClick={() => setModalOpen(false)}
                    className="flex-1 py-4 bg-black text-zinc-500 font-mono text-xs font-bold uppercase tracking-widest hover:bg-zinc-900 transition-colors border-r border-zinc-800"
                  >
                    {t.modal.cancel}
                  </button>
                  <button 
                    onClick={confirmUnlock}
                    className="flex-1 py-4 bg-emerald-950/20 text-emerald-500 font-mono text-xs font-bold uppercase tracking-widest hover:bg-emerald-900/40 transition-colors"
                  >
                    {t.modal.confirm}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default App;