import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, ShieldAlert, Globe } from 'lucide-react';
import { TranslationMap } from '../translations';
import { Language } from '../types';

interface LoginProps {
  onLogin: (key: string) => Promise<boolean | string>;
  t: TranslationMap;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, t, language, setLanguage }) => {
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    // Artificial delay for effect + Network request time
    const minDelay = new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      // @ts-ignore
      const [result] = await Promise.all([onLogin(key), minDelay]);
      
      if (result === true) {
        // Success handled by parent
      } else {
        setLoading(false);
        // Use returned error message or fallback to generic translation
        setErrorMessage(typeof result === 'string' ? result : t.login.error);
      }
    } catch (err) {
      setLoading(false);
      setErrorMessage(t.login.error);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'pt-BR' ? 'en-US' : 'pt-BR');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-black text-white font-mono selection:bg-green-900 selection:text-white relative">
      
      {/* Language Toggle - Top Right */}
      <div className="absolute top-6 right-6 z-20">
        <button 
          onClick={toggleLanguage}
          className="flex items-center gap-2 text-[10px] font-mono font-bold text-zinc-500 hover:text-emerald-500 transition-colors border border-zinc-800 px-3 py-1.5 bg-zinc-950/50 backdrop-blur-sm"
        >
          <Globe size={12} />
          {language === 'pt-BR' ? 'PT-BR' : 'EN-US'}
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center mb-4">
            <img src="https://iili.io/fbL5z8P.png" alt="Oracle Bet Logo" className="w-32 h-32 object-contain drop-shadow-[0_0_25px_rgba(16,185,129,0.6)]" />
          </div>
          <h1 className="text-3xl font-bold tracking-[0.2em] text-zinc-100">
            ORACLE<span className="text-emerald-600">_BET</span>
          </h1>
          <p className="text-xs text-zinc-600 uppercase tracking-widest">
            {t.login.subtitle}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6 mt-12">
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-zinc-500 ml-1">
              {t.login.enter_key_label}
            </label>
            <div className="relative">
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                className="w-full bg-zinc-950 border-l-2 border-zinc-800 text-emerald-500 p-4 focus:outline-none focus:border-emerald-600 focus:bg-zinc-900/50 font-mono tracking-widest placeholder-zinc-800 transition-all"
                placeholder={t.login.placeholder}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <Lock size={14} className="text-zinc-700" />
              </div>
            </div>
          </div>

          {errorMessage && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-red-600 text-xs flex items-center gap-2 bg-red-950/10 p-2 border-l-2 border-red-800"
            >
              <ShieldAlert size={12} />
              <span>{errorMessage}</span>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-500 hover:border-emerald-500/50 p-4 text-xs font-bold tracking-[0.15em] transition-all uppercase flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin block w-2 h-2 border-2 border-emerald-500 border-t-transparent rounded-full"></span>
                {t.login.decrypting}
              </>
            ) : (
              t.login.button
            )}
          </button>
        </form>

        <div className="pt-20 text-center space-y-2">
          <p className="text-[9px] text-zinc-800 font-mono">
            {t.login.warning}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;