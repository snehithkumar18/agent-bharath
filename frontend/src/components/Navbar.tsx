import React from 'react';
import { Mic, ShieldCheck, Sparkles, PhoneCall } from 'lucide-react';

interface NavbarProps {
  activeTab: 'creator' | 'sandbox' | 'reporting';
  setActiveTab: (tab: 'creator' | 'sandbox' | 'reporting') => void;
  schemaLoaded: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, schemaLoaded }) => {
  return (
    <header className="border-b border-slate-800/80 bg-[#090a0f]/90 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
          <Mic className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 via-indigo-200 to-white bg-clip-text text-transparent tracking-tight">
              AGENT BHARAT
            </h1>
            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-violet-950/70 text-violet-300 border border-violet-800/50">
              Round 2 Prototype
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium tracking-wide">
            Universal Zero-Prompting Voice Agent Factory
          </p>
        </div>
      </div>

      {/* Navigation Pills */}
      <nav className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1 rounded-2xl text-xs font-semibold">
        <button
          onClick={() => setActiveTab('creator')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'creator'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          1. Voice Setup Studio
        </button>

        <button
          onClick={() => setActiveTab('sandbox')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'sandbox'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          2. Judge Sandbox
          {schemaLoaded && (
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping ml-1" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('reporting')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'reporting'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <PhoneCall className="w-3.5 h-3.5" />
          3. WhatsApp Hub & Debrief
        </button>
      </nav>

      {/* Status Badge */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs">
        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-slate-300 font-medium">Wispr Flow Ready</span>
      </div>
    </header>
  );
};
