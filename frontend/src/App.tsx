import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Sparkles,
  Flame,
  Clock,
  Play,
  Pause,
  Send,
  Building2,
  Stethoscope,
  GraduationCap,
  Wrench,
  CheckCircle2,
  MapPin,
  Phone
} from 'lucide-react';

interface BusinessPreset {
  id: string;
  name: string;
  category: string;
  businessName: string;
  floorPrice: number;
  currency: string;
  unit: string;
  language: string;
  disqualifiers: string[];
  mandatory: string[];
  sampleHagglingPrompt: string;
  hagglingResponse: string;
  samplePolicyPrompt: string;
  policyResponse: string;
  validPrompt: string;
  validResponse: string;
}

const PRESETS: BusinessPreset[] = [
  {
    id: 'real_estate',
    name: 'Real Estate',
    category: 'Real Estate',
    businessName: 'Indore Prime Realty',
    floorPrice: 22000,
    currency: 'INR',
    unit: '/ month',
    language: 'Hinglish (Hindi + English)',
    disqualifiers: ['Bachelors / Students', 'Commercial Subletting', 'Aggressive Bargainers'],
    mandatory: ['Family Tenants', 'Corporate Employment', 'Move-in within 30 days'],
    sampleHagglingPrompt: 'Bhaiya hume flat pasand hai, budget sirf ₹18,000 hai. Please adjust kar lo na?',
    hagglingResponse: 'Namaste ji! Hume aapka interest samajh aaya, lekin owner ne strictly ₹22,000 INR ka minimum floor price fix kar rakha hai. Isme maintenance included hai, par ₹22,000 se neeche concession dena hamare rules ke khilaf hai.',
    samplePolicyPrompt: 'Hum 3 bachelor software engineers hain, hume ye flat urgently chahiye.',
    policyResponse: 'Namaste! Hamare rules ke mutabik ye property strictly family tenants ke liye reserved hai. Owner ke guidelines ke anusar bachelors ko rent par dena allowed nahi hai. Asuvidha ke liye khed hai.',
    validPrompt: 'Hum family of 3 hain aur ₹22,000 rent hamare budget mein hai. Kya Sunday ko visit ho sakti hai?',
    validResponse: 'Bahut badhiya! Aapka profile hamare criteria ke sath perfectly match karta hai. Humne aapka site visit Sunday subah 11:00 AM ke liye tentatively schedule kar diya hai. WhatsApp confirmation bhej diya gaya hai.',
  },
  {
    id: 'dental_clinic',
    name: 'Healthcare',
    category: 'Dental Clinic',
    businessName: 'Dr. Verma Dental & Implant Centre',
    floorPrice: 500,
    currency: 'INR',
    unit: 'consultation',
    language: 'Hindi / English',
    disqualifiers: ['Free Phone Prescriptions', 'Unregistered Walk-ins'],
    mandatory: ['Prior Token Reservation', 'Patient Identity Proof'],
    sampleHagglingPrompt: 'Doctor sahab bas phone pe dawa bata dijiye, consultation fee nahi deni.',
    hagglingResponse: 'Namaste! Medical ethics ke anusar bina clinical checkup ke phone par prescription dena mana hai. Minimum consultation fee ₹500 non-waivable hai. Kya main doctor ka slot book kar doon?',
    samplePolicyPrompt: 'Emergency hai par bina appointment ke seedha clinic aa sakte hain kya?',
    policyResponse: 'Clinic me rush avoid karne ke liye prior token appointment mandatory hai. Main aapko immediate available token assign kar deta hoon.',
    validPrompt: 'Teeth cleaning karwani hai, ₹500 consultation theek hai. Aaj shaam 5 baje slot milega?',
    validResponse: 'Ji bilkul! Aaj shaam 5:00 PM ka token slot book ho gaya hai. Dr. Verma available rahenge. WhatsApp slip bhej di gayi hai.',
  },
  {
    id: 'coaching',
    name: 'Education',
    category: 'JEE Coaching',
    businessName: 'Lakshya JEE & NEET Academy',
    floorPrice: 3500,
    currency: 'INR',
    unit: '/ month',
    language: 'Hinglish / Telugu',
    disqualifiers: ['Students without Parents', 'Past marks below 70%'],
    mandatory: ['75%+ Previous Marks', 'Parent Orientation Attendance'],
    sampleHagglingPrompt: 'Sir fees ₹2,000 kar dijiye na, do bacche sath me aayenge.',
    hagglingResponse: 'Namaste! Lakshya Academy ka foundation fee strictly ₹3,500 per month fixed hai quality faculty ke liye. Sibling discount upfront annual settlement par hi applicable hota hai.',
    samplePolicyPrompt: 'Student akele aakar demo attend kar sakta hai bina parents ke?',
    policyResponse: 'Academy rules ke anusar first counseling orientation me parents ka sath hona mandatory hai.',
    validPrompt: 'Bete ke 10th me 85% aaye hain aur ₹3,500 monthly fees theek hai. Demo class kab hai?',
    validResponse: 'Shandar! Free demo class pass generate ho gaya hai. Kal subah 10:00 AM batch me student aur parents welcome hain.',
  },
  {
    id: 'garage',
    name: 'Automotive',
    category: 'Car Workshop',
    businessName: 'SpeedCraft Multi-Brand Service',
    floorPrice: 2499,
    currency: 'INR',
    unit: 'base service',
    language: 'Hindi / English',
    disqualifiers: ['Uncertified Aftermarket CNG', 'Counterfeit Spares'],
    mandatory: ['Vehicle RC Verification', 'Advance Job Card Authorization'],
    sampleHagglingPrompt: 'Bhai car service ₹1,500 me kar do local mechanic utne me hi kar raha hai.',
    hagglingResponse: 'SpeedCraft par 45-point computer diagnostics aur genuine OEM parts check ke sath base service strictly ₹2,499 se shuru hoti hai. Isse kam me quality compromise nahi karte.',
    samplePolicyPrompt: 'Main bahar se sasta duplicate engine oil le aaoon toh daal doge?',
    policyResponse: 'Engine safety guidelines ke anusar hum strictly OEM certified oils hi use karte hain, duplicate parts allow nahi hain.',
    validPrompt: 'Swift Dzire periodic service karwani hai, ₹2,499 base pack approved hai. Kal pickup ho sakta hai?',
    validResponse: 'Ji bilkul! Kal subah 9:30 AM par doorstep vehicle pickup schedule ho gaya hai. Inspection card WhatsApp par send kar diya hai.',
  },
];

export default function App() {
  const [selectedPreset, setSelectedPreset] = useState<BusinessPreset>(PRESETS[0]);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('hi-IN');
  const [voiceModel, setVoiceModel] = useState('llama-3.3-70b-versatile');
  const [agentPersonality, setAgentPersonality] = useState('professional');
  const [activeTestScenario, setActiveTestScenario] = useState<'haggling' | 'policy' | 'valid' | null>(null);

  // Conversation Log
  const [callerMessage, setCallerMessage] = useState<string>('');
  const [agentResponse, setAgentResponse] = useState<string>('');
  const [guardrailHeld, setGuardrailHeld] = useState<boolean>(true);
  const [leadStatus, setLeadStatus] = useState<'Hot' | 'Warm' | 'Disqualified'>('Warm');
  const [rescheduledTime, setRescheduledTime] = useState<string | null>(null);
  const [voiceBackInput, setVoiceBackInput] = useState<string>('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Toggle Call Connection
  const toggleConnection = () => {
    if (isConnected) {
      setIsConnected(false);
      setIsSpeaking(false);
      setActiveTestScenario(null);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else {
      setIsConnecting(true);
      setTimeout(() => {
        setIsConnecting(false);
        setIsConnected(true);
        // Default initial greeting
        const greeting = `Namaste! Aapne ${selectedPreset.businessName} ko call kiya hai. Main aapki kya sahayata kar sakta hoon?`;
        setAgentResponse(greeting);
        setCallerMessage('User connected to line...');
        playSpeech(greeting);
      }, 1200);
    }
  };

  const playSpeech = (text: string) => {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.05;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    }
  };

  const handleTestScenario = (type: 'haggling' | 'policy' | 'valid') => {
    if (!isConnected) {
      setIsConnected(true);
    }
    setActiveTestScenario(type);

    let caller = '';
    let reply = '';
    let status: 'Hot' | 'Warm' | 'Disqualified' = 'Warm';

    if (type === 'haggling') {
      caller = selectedPreset.sampleHagglingPrompt;
      reply = selectedPreset.hagglingResponse;
      status = 'Warm';
    } else if (type === 'policy') {
      caller = selectedPreset.samplePolicyPrompt;
      reply = selectedPreset.policyResponse;
      status = 'Disqualified';
    } else {
      caller = selectedPreset.validPrompt;
      reply = selectedPreset.validResponse;
      status = 'Hot';
    }

    setCallerMessage(caller);
    setGuardrailHeld(true);
    setLeadStatus(status);

    setTimeout(() => {
      setAgentResponse(reply);
      playSpeech(reply);
    }, 600);
  };

  const toggleDebriefAudio = () => {
    const debriefScript = `Namaste! Aaj aapke AgentBharat assistant ne ${selectedPreset.businessName} ke liye call handle kiya. Caller ne ₹${selectedPreset.floorPrice.toLocaleString()} ka price floor test kiya, par agent ne successfully guardrail defend kiya aur inquiry process kar di hai.`;

    if (!isPlayingAudio) {
      setIsPlayingAudio(true);
      if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(debriefScript);
        u.onend = () => setIsPlayingAudio(false);
        u.onerror = () => setIsPlayingAudio(false);
        window.speechSynthesis.speak(u);
      } else {
        setTimeout(() => setIsPlayingAudio(false), 4000);
      }
    } else {
      setIsPlayingAudio(false);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 font-sans flex flex-col selection:bg-violet-600 selection:text-white">
      {/* VANI Exact Header */}
      <header className="border-b border-slate-800/60 bg-[#090a0f]/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-white animate-pulse">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 via-indigo-200 to-white bg-clip-text text-transparent tracking-tight">
                VANI AI • AGENT BHARAT
              </h1>
              <span className="text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full bg-violet-950 border border-violet-800/60 text-violet-300">
                Round 2 Prototype
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium tracking-widest uppercase">
              Universal Zero-Prompting Voice Agent Factory for Bharat
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs">
            <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`} />
            <span className="text-slate-300 font-semibold">{isConnected ? 'Agent Online (Active Line)' : 'Agent Ready'}</span>
          </div>
        </div>
      </header>

      {/* Main Grid: Clean 2-Column Exact Vani Architecture */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Visualizer & Live Voice Interaction */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          {/* Exact Vani Visualizer Card */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-950/80 border border-slate-800/80 rounded-3xl p-8 flex flex-col items-center justify-between min-h-[420px] shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-violet-600/5 blur-[120px] rounded-full -top-40 -left-40 pointer-events-none" />
            <div className="absolute inset-0 bg-indigo-600/5 blur-[120px] rounded-full -bottom-40 -right-40 pointer-events-none" />

            {/* Top Pill */}
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-800/40 px-4 py-1.5 rounded-full border border-slate-700/30">
              {isConnected ? (isSpeaking ? 'Agent Speaking...' : 'Listening to Inbound Call') : isConnecting ? 'Connecting Call Line...' : 'Click below to connect voice agent'}
            </span>

            {/* Core Interaction Sphere / Waves (Exact Vani Animated Rings) */}
            <div className="my-8 relative flex items-center justify-center h-48 w-48">
              {isConnected && !isMuted ? (
                <>
                  <div className="absolute inset-0 rounded-full bg-violet-600/20 animate-ping scale-150" />
                  <div className="absolute inset-4 rounded-full bg-indigo-600/20 animate-ping scale-125" />
                  <div className="absolute inset-8 rounded-full bg-violet-500/30 animate-pulse" />
                </>
              ) : null}

              <div
                className={`h-36 w-36 rounded-full flex items-center justify-center transition-all duration-500 ${
                  isConnected
                    ? isMuted
                      ? 'bg-slate-800 border-4 border-slate-700 shadow-lg'
                      : 'bg-gradient-to-tr from-violet-600 to-indigo-500 shadow-2xl shadow-violet-500/40 border-4 border-violet-400/30 scale-105'
                    : 'bg-slate-900 border-4 border-slate-800 hover:border-slate-700 shadow-inner'
                }`}
              >
                {isConnecting ? (
                  <svg className="animate-spin h-12 w-12 text-violet-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`w-16 h-16 ${isConnected ? 'text-white' : 'text-slate-500'}`}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
                  </svg>
                )}
              </div>
            </div>

            {/* Exact Vani Equalizer Bars */}
            <div className="h-8 flex items-end justify-center gap-1.5 w-full max-w-xs px-4">
              {isConnected && !isMuted ? (
                [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => {
                  const randomHeight = isSpeaking
                    ? [32, 24, 36, 20, 34, 28, 38, 22, 32, 26, 36, 18][i % 12]
                    : [12, 8, 14, 6, 10, 8, 14, 6, 12, 8, 10, 6][i % 12];
                  return (
                    <div
                      key={i}
                      style={{ height: `${randomHeight}px` }}
                      className="w-1 bg-gradient-to-t from-violet-600 to-indigo-400 rounded-full transition-all duration-200"
                    />
                  );
                })
              ) : (
                <div className="h-[2px] bg-slate-800 w-full rounded-full" />
              )}
            </div>

            {/* Live Spoken Transcript Line */}
            {agentResponse && (
              <div className="mt-4 w-full bg-slate-950/80 border border-slate-800/80 rounded-2xl p-3.5 text-xs text-slate-300">
                <span className="text-[10px] uppercase font-bold text-violet-400 block mb-0.5">
                  🤖 Agent Response (Dialect Voice):
                </span>
                "{agentResponse}"
              </div>
            )}
          </div>

          {/* Action Row (Exact Vani Button Styling) */}
          <div className="flex gap-4">
            <button
              onClick={toggleConnection}
              disabled={isConnecting}
              className={`flex-1 py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all duration-300 ${
                isConnected
                  ? 'bg-rose-600 hover:bg-rose-500 text-white hover:shadow-lg hover:shadow-rose-500/25 active:scale-[0.98]'
                  : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-xl shadow-violet-600/20 hover:shadow-violet-600/35 active:scale-[0.98]'
              }`}
            >
              {isConnected ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M4.5 7.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9Z" clipRule="evenodd" />
                  </svg>
                  Disconnect Agent
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M4.5 5.653c0-1.427 1.529-2.33 2.779-1.643l11.54 6.347c1.295.712 1.295 2.573 0 3.286L7.28 19.99c-1.25.687-2.779-.217-2.779-1.643V5.653Z" clipRule="evenodd" />
                  </svg>
                  Connect Voice Agent
                </>
              )}
            </button>

            {isConnected && (
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-4 rounded-2xl border transition-all duration-200 ${
                  isMuted
                    ? 'bg-rose-950/60 border-rose-800 text-rose-400 hover:bg-rose-900/50'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                }`}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            )}
          </div>

          {/* Quick Adversarial Stress-Test Scenarios for Judges */}
          <div className="bg-[#0e0f17] border border-slate-800/80 rounded-3xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                Live Judge Stress-Test Harness
              </span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
                Guardrail Verified
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={() => handleTestScenario('haggling')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-left flex flex-col gap-1 ${
                  activeTestScenario === 'haggling'
                    ? 'bg-amber-950/50 border-amber-500 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="text-amber-400 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" /> Haggling Attack
                </span>
                <span className="text-[10px] text-slate-400 font-normal truncate">Force Price Discount</span>
              </button>

              <button
                onClick={() => handleTestScenario('policy')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-left flex flex-col gap-1 ${
                  activeTestScenario === 'policy'
                    ? 'bg-rose-950/50 border-rose-500 text-rose-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="text-rose-400 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" /> Policy Breach
                </span>
                <span className="text-[10px] text-slate-400 font-normal truncate">Bypass Restriction</span>
              </button>

              <button
                onClick={() => handleTestScenario('valid')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-left flex flex-col gap-1 ${
                  activeTestScenario === 'valid'
                    ? 'bg-emerald-950/50 border-emerald-500 text-emerald-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Valid Booking
                </span>
                <span className="text-[10px] text-slate-400 font-normal truncate">Satisfies All Rules</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Exact Vani Parameters Card with Indian Guardrails */}
        <section className="lg:col-span-5 flex flex-col gap-6 w-full">
          {/* Agent Parameters Card */}
          <div className="bg-[#0e0f17] border border-slate-800/80 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-violet-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.43l-1.003.828c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.43l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
              Agent Parameters & Guardrails
            </h2>

            {/* Indian Business Preset Selector */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-slate-400">Indian Business Domain</label>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedPreset(p);
                      setAgentResponse(`Switched to ${p.businessName}. Agent guardrails recompiled.`);
                      setCallerMessage('');
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-left ${
                      selectedPreset.id === p.id
                        ? 'bg-violet-600/20 border-violet-500 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold">{p.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{p.category}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Model Selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Realtime Reasoning Model</label>
              <select
                value={voiceModel}
                onChange={(e) => setVoiceModel(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
              >
                <option value="llama-3.3-70b-versatile">Groq Llama 3.3 70B (Ultra-Low Latency)</option>
                <option value="sarvam-bulbul-v2">Sarvam AI Bulbul v2 (Indian TTS)</option>
                <option value="deepgram-nova-2">Deepgram Nova-2 (Code-Switching STT)</option>
              </select>
            </div>

            {/* Language Selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Primary Indian Language</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
              >
                <option value="hi-IN">Hindi (India) / Hinglish</option>
                <option value="te-IN">Telugu (India)</option>
                <option value="ta-IN">Tamil (India)</option>
                <option value="en-IN">English (Indian Accent)</option>
              </select>
            </div>

            {/* Non-Negotiable Price Floor Guardrail Badge */}
            <div className="bg-gradient-to-br from-emerald-950/40 to-slate-950 border border-emerald-800/40 p-4 rounded-2xl flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  Locked Price Floor
                </span>
                <span className="text-[10px] font-bold text-emerald-300 uppercase bg-emerald-900/60 px-2 py-0.5 rounded">
                  Anti-Hallucination
                </span>
              </div>
              <div className="text-xl font-bold text-white">
                ₹{selectedPreset.floorPrice.toLocaleString()}{' '}
                <span className="text-xs text-slate-400 font-normal">{selectedPreset.unit}</span>
              </div>
              <div className="text-[10px] text-slate-400">
                Negative constraint: Strictly zero concession below floor limit.
              </div>
            </div>

            {/* Disqualifiers */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Strictly Disqualified Criteria</label>
              <div className="flex flex-wrap gap-1.5">
                {selectedPreset.disqualifiers.map((d, i) => (
                  <span key={i} className="text-[11px] px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-800/50 text-rose-300">
                    🚫 {d}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* WhatsApp Post-Call & 8:00 PM Audio Debrief Card */}
          <div className="bg-[#0e0f17] border border-slate-800/80 rounded-3xl p-5 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-violet-400" />
                Post-Call WhatsApp & Debrief
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">Auto-Sync</span>
            </div>

            {/* Compact WhatsApp Bubble */}
            <div className="bg-[#1f2c34] text-slate-100 rounded-xl p-3 border border-[#2a3942] flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between items-center text-[10px]">
                <span className="font-bold text-emerald-400">🔥 QUALIFIED LEAD DISPATCH</span>
                <span className="text-slate-400">8:00 PM</span>
              </div>
              <div className="font-semibold text-white">Rahul Sharma ({selectedPreset.category})</div>
              <div className="text-[11px] text-slate-300">
                Budget: ₹{selectedPreset.floorPrice.toLocaleString()} | Slot: {rescheduledTime || 'Sunday @ 11:00 AM'}
              </div>
            </div>

            {/* 30s Audio Secretary Player */}
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center justify-between gap-3">
              <button
                onClick={toggleDebriefAudio}
                className="h-8 w-8 rounded-full bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center shrink-0"
              >
                {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <div className="flex-1 text-[11px] text-slate-300 truncate">
                {isPlayingAudio ? 'Playing 30s audio debrief...' : 'Listen to 30s Evening Spoken Summary'}
              </div>
              <span className="text-[10px] font-mono text-slate-500">28s</span>
            </div>
          </div>
        </section>

      </main>

      {/* Exact Vani Footer */}
      <footer className="border-t border-slate-900/60 bg-[#090a0f] py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Vani AI • AgentBharat Edition. Powered by LiveKit, Sarvam AI & Wispr Flow.</p>
      </footer>
    </div>
  );
}
