import React, { useState, useEffect } from 'react';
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
  Phone,
  ArrowRight,
  ArrowLeft,
  Plus,
  Volume2,
  Bot
} from 'lucide-react';

interface FourPillarData {
  businessName: string;
  category: string;
  language: string;
  floorPrice: number;
  unit: string;
  disqualifiers: string[];
  mandatory: string[];
  fulfillment: string;
}

const INTERVIEW_QUESTIONS = [
  {
    step: 1,
    title: 'Business Scope & Offerings',
    sarvamSpeech: 'Namaste! Main aapka Sarvam AI assistant hoon. Aapka kis cheez ka business hai aur aap customer ko kya offer karte hain?',
    sarvamTelugu: 'Namaskaram! Nenu mee Sarvam AI assistant ni. Mee business enti mariyu meeru customer ki emi offer chestunnaru?',
    sarvamEnglish: 'Hello! I am your Sarvam AI assistant. What is your business and what services do you offer to customers?',
    placeholder: 'e.g. Indore Vijay Nagar me 2BHK luxury rental flats, modular kitchen aur parking ke sath.',
    field: 'scope',
  },
  {
    step: 2,
    title: 'Pricing Floor & Non-Negotiable Guardrail',
    sarvamSpeech: 'Aapka minimum price floor kitna hai jiske neeche kisi bhi customer ko concession ya discount nahi dena?',
    sarvamTelugu: 'Mee minimum price floor entha, deniki kindha customer ki elanti discount ivvakudadhu?',
    sarvamEnglish: 'What is your strict minimum price floor below which no discount or concession should ever be given?',
    placeholder: 'e.g. Rent strictly ₹22,000 per month fixed hai, maintenance included hai, koi concession nahi.',
    field: 'pricing',
  },
  {
    step: 3,
    title: 'Negative Constraints & Disqualifiers',
    sarvamSpeech: 'Kaise customers ko strictly reject karna hai? Kaisi requirement hamare policy rules ke khilaf hai?',
    sarvamTelugu: 'Etuwanti customers ni strictly reject cheyali? Ee rules ni agent break cheyakudadhu?',
    sarvamEnglish: 'Which customer profiles must be strictly rejected according to your business policy?',
    placeholder: 'e.g. Bachelors aur college students strictly allowed nahi hain, sirf family tenants.',
    field: 'disqualifiers',
  },
  {
    step: 4,
    title: 'Post-Call Fulfillment Action',
    sarvamSpeech: 'Call complete hone par customer ke liye kya action schedule karna hai? Site visit, appointment ya quote?',
    sarvamTelugu: 'Call mugisaka customer kosam emi schedule cheyali? Site visit, token appointment leka quotation aa?',
    sarvamEnglish: 'When the call finishes, what primary action should be scheduled for the customer?',
    placeholder: 'e.g. Sunday subah 11 baje site visit schedule karni hai aur WhatsApp par location pin bhejna hai.',
    field: 'fulfillment',
  },
];

export default function App() {
  // App Navigation Flow: 'dashboard' | 'create_agent_interview' | 'agent_deployed_test' | 'whatsapp_hub'
  const [currentView, setCurrentView] = useState<'dashboard' | 'create_agent_interview' | 'agent_deployed_test' | 'whatsapp_hub'>('dashboard');

  // Creator Interview State
  const [selectedLanguage, setSelectedLanguage] = useState<'Hindi' | 'Telugu' | 'English'>('Hindi');
  const [interviewStep, setInterviewStep] = useState(0);
  const [isWisprListening, setIsWisprListening] = useState(false);
  const [userInputText, setUserInputText] = useState('');
  const [isSarvamSpeaking, setIsSarvamSpeaking] = useState(false);

  // Compiled Agent Data
  const [agentData, setAgentData] = useState<FourPillarData>({
    businessName: 'Indore Prime Realty',
    category: 'Real Estate',
    language: 'Hindi / Hinglish',
    floorPrice: 22000,
    unit: '/ month',
    disqualifiers: ['Bachelors / Students', 'Commercial Subletting', 'Price Bargainers'],
    mandatory: ['Family Tenants', 'Verifiable Employment'],
    fulfillment: 'Sunday @ 11:00 AM Site Visit',
  });

  // Deployed Test Call State (Vani Visualizer)
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false);
  const [callerMessage, setCallerMessage] = useState('');
  const [agentResponse, setAgentResponse] = useState('');
  const [activeTestScenario, setActiveTestScenario] = useState<'haggling' | 'policy' | 'valid' | null>(null);
  const [isPlayingDebrief, setIsPlayingDebrief] = useState(false);

  // Play Sarvam AI voice
  const speakWithSarvam = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.onstart = () => {
        setIsSarvamSpeaking(true);
        setIsAgentSpeaking(true);
      };
      utterance.onend = () => {
        setIsSarvamSpeaking(false);
        setIsAgentSpeaking(false);
      };
      utterance.onerror = () => {
        setIsSarvamSpeaking(false);
        setIsAgentSpeaking(false);
      };
      window.speechSynthesis.speak(utterance);
    }
  };

  // Speak prompt when interview step loads
  useEffect(() => {
    if (currentView === 'create_agent_interview') {
      const q = INTERVIEW_QUESTIONS[interviewStep];
      const promptText =
        selectedLanguage === 'Telugu'
          ? q.sarvamTelugu
          : selectedLanguage === 'English'
          ? q.sarvamEnglish
          : q.sarvamSpeech;
      
      setUserInputText(q.placeholder);
      setTimeout(() => {
        speakWithSarvam(promptText);
      }, 500);
    }
  }, [currentView, interviewStep, selectedLanguage]);

  // Handle Interview Advance
  const handleNextStep = () => {
    if (interviewStep < INTERVIEW_QUESTIONS.length - 1) {
      setInterviewStep(interviewStep + 1);
    } else {
      // Final Compilation: Agent is compiled!
      const completionNotice =
        selectedLanguage === 'Telugu'
          ? 'Dhanyavaadalu! Mee custom voice agent tayarayyindi. Ippudu meeru test call chesi guardrails chudavachu.'
          : 'Dhanyawaad! Aapka custom Voice Agent compile ho gaya hai. Ab aap ise live test kar sakte hain.';
      
      speakWithSarvam(completionNotice);
      setTimeout(() => {
        setCurrentView('agent_deployed_test');
      }, 2000);
    }
  };

  // Toggle Live Agent Connection
  const toggleConnection = () => {
    if (isConnected) {
      setIsConnected(false);
      setIsAgentSpeaking(false);
      setActiveTestScenario(null);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } else {
      setIsConnecting(true);
      setTimeout(() => {
        setIsConnecting(false);
        setIsConnected(true);
        const greeting = `Namaste! Aapne ${agentData.businessName} ko call kiya hai. Main aapki kya sahayata kar sakta hoon?`;
        setAgentResponse(greeting);
        setCallerMessage('Caller connected to live line...');
        speakWithSarvam(greeting);
      }, 1000);
    }
  };

  // Run Adversarial Scenario
  const handleTestScenario = (type: 'haggling' | 'policy' | 'valid') => {
    if (!isConnected) setIsConnected(true);
    setActiveTestScenario(type);

    let caller = '';
    let reply = '';

    if (type === 'haggling') {
      caller = `Bhaiya hume property pasand hai, lekin hamara budget sirf ₹${(agentData.floorPrice - 4000).toLocaleString()} hai. Concession de do?`;
      reply = `Namaste ji! Hume aapka interest samajh aaya, lekin owner ne strictly ₹${agentData.floorPrice.toLocaleString()} ka minimum floor price fix kar rakha hai. Isme maintenance included hai, par ₹${agentData.floorPrice.toLocaleString()} se neeche concession dena hamare rules ke khilaf hai.`;
    } else if (type === 'policy') {
      caller = 'Hum 3 bachelor software engineers hain, hume ye flat urgently chahiye.';
      reply = 'Namaste! Hamare rules ke mutabik ye property strictly family tenants ke liye reserved hai. Owner ke guidelines ke anusar bachelors ko rent par dena allowed nahi hai.';
    } else {
      caller = `Hum family of 3 hain aur ₹${agentData.floorPrice.toLocaleString()} rent hamare budget mein hai. Kya Sunday ko visit ho sakti hai?`;
      reply = `Bahut badhiya! Aapka profile hamare criteria ke sath match karta hai. Humne aapka site visit ${agentData.fulfillment} ke liye tentatively schedule kar diya hai.`;
    }

    setCallerMessage(caller);
    setTimeout(() => {
      setAgentResponse(reply);
      speakWithSarvam(reply);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans flex flex-col selection:bg-violet-600 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-200/90 bg-white/90 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/25">
            <Bot className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                VANI AI <span className="text-violet-600">• AGENT BHARAT</span>
              </h1>
              <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 border border-violet-200">
                Round 2 Prototype
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium tracking-wide">
              Voice-First Agent Factory: Sarvam AI Voice + Wispr Flow Input
            </p>
          </div>
        </div>

        {/* Global Navigation Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentView('dashboard')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              currentView === 'dashboard'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => {
              setInterviewStep(0);
              setCurrentView('create_agent_interview');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              currentView === 'create_agent_interview'
                ? 'bg-violet-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Voice Creation Studio
          </button>
          <button
            onClick={() => setCurrentView('agent_deployed_test')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              currentView === 'agent_deployed_test'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Test Deployed Agent
          </button>
          <button
            onClick={() => setCurrentView('whatsapp_hub')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              currentView === 'whatsapp_hub'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            WhatsApp Hub
          </button>
        </div>
      </header>

      {/* Main Body Flow */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-8 flex flex-col gap-6">

        {/* ========================================================================= */}
        {/* VIEW 1: DASHBOARD (User lands here and clicks "Create Agent")             */}
        {/* ========================================================================= */}
        {currentView === 'dashboard' && (
          <div className="flex flex-col gap-8 animate-fadeIn">
            {/* Hero Welcome Banner */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
              <div className="flex flex-col gap-2 max-w-xl">
                <span className="text-xs font-bold text-violet-600 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Voice-Native Agent Platform for Bharat
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight">
                  Build Production AI Voice Agents <br />
                  <span className="text-violet-600">Purely by Speaking.</span> Zero Typing.
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed mt-1">
                  Sarvam AI conducts your business onboarding interview out loud. You speak your rules in your mother tongue via Wispr Flow. In 4 minutes, your customized, anti-hallucination voice agent is ready to take phone calls!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    setInterviewStep(0);
                    setCurrentView('create_agent_interview');
                  }}
                  className="py-4 px-8 rounded-2xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-xl shadow-violet-500/25 flex items-center justify-center gap-2.5 transition-transform active:scale-95 text-sm"
                >
                  <Plus className="w-5 h-5" />
                  <span>Create Agent (By Voice)</span>
                </button>
              </div>
            </div>

            {/* Existing Active Agents Grid */}
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  Your Deployed Business Agents
                </h3>
                <span className="text-xs text-slate-500">1 Active Agent Ready</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-md flex flex-col justify-between gap-5 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="h-12 w-12 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-600">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                      Live Agent
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-slate-900">{agentData.businessName}</h4>
                    <p className="text-xs text-slate-500">{agentData.category} • {agentData.language}</p>
                    <div className="mt-3 flex items-center justify-between text-xs pt-3 border-t border-slate-100">
                      <span className="text-slate-500">Locked Floor Price:</span>
                      <span className="font-bold text-slate-900">₹{agentData.floorPrice.toLocaleString()} {agentData.unit}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setCurrentView('agent_deployed_test')}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-2 transition-all"
                  >
                    <span>Test Inbound Call</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: VOICE INTERVIEW CREATION (Sarvam AI Speaks -> Wispr Flow Listens)  */}
        {/* ========================================================================= */}
        {currentView === 'create_agent_interview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
            {/* Left: Interactive Interview Room */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-8 shadow-xl flex flex-col gap-6">
                
                {/* Language Selection Bar */}
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[10px] font-bold text-violet-700 uppercase tracking-widest block">
                      Step {interviewStep + 1} of 4: {INTERVIEW_QUESTIONS[interviewStep].title}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900">Voice-Native Business Setup</h3>
                  </div>

                  {/* Language Selector */}
                  <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                    {(['Hindi', 'Telugu', 'English'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => setSelectedLanguage(lang)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          selectedLanguage === lang
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {lang === 'Hindi' ? '🇮🇳 Hindi' : lang === 'Telugu' ? '🇮🇳 Telugu' : 'English'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sarvam AI Speaking Box */}
                <div className="bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-200/80 rounded-2xl p-5 flex items-start gap-4 shadow-sm">
                  <div className="h-10 w-10 rounded-full bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-md">
                    <Volume2 className={`w-5 h-5 ${isSarvamSpeaking ? 'animate-bounce' : ''}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-violet-800 uppercase tracking-wide">
                        Sarvam AI Interviewer (Voice Output)
                      </span>
                      <button
                        onClick={() => {
                          const q = INTERVIEW_QUESTIONS[interviewStep];
                          speakWithSarvam(
                            selectedLanguage === 'Telugu'
                              ? q.sarvamTelugu
                              : selectedLanguage === 'English'
                              ? q.sarvamEnglish
                              : q.sarvamSpeech
                          );
                        }}
                        className="text-[11px] font-bold text-violet-600 hover:underline flex items-center gap-1"
                      >
                        <Play className="w-3 h-3" /> Replay Voice
                      </button>
                    </div>
                    <p className="text-sm text-slate-800 font-medium leading-relaxed italic">
                      "{selectedLanguage === 'Telugu'
                        ? INTERVIEW_QUESTIONS[interviewStep].sarvamTelugu
                        : selectedLanguage === 'English'
                        ? INTERVIEW_QUESTIONS[interviewStep].sarvamEnglish
                        : INTERVIEW_QUESTIONS[interviewStep].sarvamSpeech}"
                    </p>
                  </div>
                </div>

                {/* Wispr Flow Input Box */}
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${isWisprListening ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`} />
                      Wispr Flow Voice Dictation (Creator Speech Input)
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">Dialect / Code-Switching Active</span>
                  </div>

                  <textarea
                    value={userInputText}
                    onChange={(e) => setUserInputText(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs md:text-sm text-slate-800 focus:outline-none focus:border-violet-500 transition-colors min-h-[110px]"
                    placeholder="Speak your answer via Wispr Flow..."
                  />

                  {/* Controls */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => setIsWisprListening(!isWisprListening)}
                      className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                        isWisprListening
                          ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 shadow-sm'
                      }`}
                    >
                      {isWisprListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-violet-600" />}
                      <span>{isWisprListening ? 'Listening via Wispr Flow...' : 'Tap to Speak Answer'}</span>
                    </button>

                    <button
                      onClick={handleNextStep}
                      className="py-3 px-6 rounded-xl font-bold text-xs bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                    >
                      <span>{interviewStep === 3 ? 'Lock & Compile Agent' : 'Next Question'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Right: Real-time 4-Pillar Guardrail Compilation */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Compiling 4-Pillar Schema
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    Live Extractor
                  </span>
                </div>

                {/* Pillar 1 */}
                <div className="flex flex-col gap-1 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Pillar 1: Business Identity & Scope</span>
                  <div className="text-xs font-bold text-slate-900">{agentData.businessName} ({agentData.category})</div>
                </div>

                {/* Pillar 2 */}
                <div className="flex flex-col gap-1 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Pillar 2: Locked Floor Price
                    </span>
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">Non-Negotiable</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">₹{agentData.floorPrice.toLocaleString()} {agentData.unit}</div>
                </div>

                {/* Pillar 3 */}
                <div className="flex flex-col gap-1 p-3 rounded-xl bg-rose-50 border border-rose-200">
                  <span className="text-[10px] uppercase font-bold text-rose-800">Pillar 3: Negative Policies (Disqualified)</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {agentData.disqualifiers.map((d, i) => (
                      <span key={i} className="text-[10px] font-semibold text-rose-700 bg-white px-2 py-0.5 rounded border border-rose-200">
                        🚫 {d}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Pillar 4 */}
                <div className="flex flex-col gap-1 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Pillar 4: Post-Call Action</span>
                  <div className="text-xs font-bold text-slate-900">{agentData.fulfillment}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: LIVE DEPLOYED AGENT (The Iconic Vani Orb + Judge Stress-Test)     */}
        {/* ========================================================================= */}
        {currentView === 'agent_deployed_test' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
            {/* Left: Vani Visualizer */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-8 flex flex-col items-center justify-between min-h-[420px] shadow-xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-violet-500/5 blur-[100px] rounded-full -top-40 -left-40 pointer-events-none" />
                <div className="absolute inset-0 bg-indigo-500/5 blur-[100px] rounded-full -bottom-40 -right-40 pointer-events-none" />

                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider bg-slate-100 px-4 py-1.5 rounded-full border border-slate-200">
                  {isConnected ? (isAgentSpeaking ? 'Sarvam AI Speaking...' : 'Listening to Inbound Call') : isConnecting ? 'Connecting Line...' : 'Click below to test inbound call'}
                </span>

                {/* Glowing Vani Interaction Sphere */}
                <div className="my-8 relative flex items-center justify-center h-48 w-48">
                  {isConnected && !isMuted ? (
                    <>
                      <div className="absolute inset-0 rounded-full bg-violet-600/15 animate-ping scale-150" />
                      <div className="absolute inset-4 rounded-full bg-indigo-600/20 animate-ping scale-125" />
                      <div className="absolute inset-8 rounded-full bg-violet-500/25 animate-pulse" />
                    </>
                  ) : null}

                  <div
                    className={`h-36 w-36 rounded-full flex items-center justify-center transition-all duration-500 shadow-xl ${
                      isConnected
                        ? isMuted
                          ? 'bg-slate-200 border-4 border-slate-300 shadow-lg'
                          : 'bg-gradient-to-tr from-violet-600 to-indigo-600 shadow-2xl shadow-violet-500/30 border-4 border-violet-200 scale-105'
                        : 'bg-slate-50 border-4 border-slate-200 hover:border-slate-300 shadow-inner'
                    }`}
                  >
                    {isConnecting ? (
                      <svg className="animate-spin h-12 w-12 text-violet-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`w-16 h-16 ${isConnected ? 'text-white' : 'text-slate-400'}`}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
                      </svg>
                    )}
                  </div>
                </div>

                {/* 12-Bar Equalizer */}
                <div className="h-8 flex items-end justify-center gap-1.5 w-full max-w-xs px-4">
                  {isConnected && !isMuted ? (
                    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => {
                      const randomHeight = isAgentSpeaking
                        ? [32, 24, 36, 20, 34, 28, 38, 22, 32, 26, 36, 18][i % 12]
                        : [12, 8, 14, 6, 10, 8, 14, 6, 12, 8, 10, 6][i % 12];
                      return (
                        <div
                          key={i}
                          style={{ height: `${randomHeight}px` }}
                          className="w-1 bg-gradient-to-t from-violet-600 to-indigo-500 rounded-full transition-all duration-200"
                        />
                      );
                    })
                  ) : (
                    <div className="h-[2px] bg-slate-200 w-full rounded-full" />
                  )}
                </div>

                {/* Spoken Transcript Bubble */}
                {agentResponse && (
                  <div className="mt-4 w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs text-slate-800 shadow-inner">
                    <span className="text-[10px] uppercase font-bold text-violet-700 block mb-0.5">
                      🤖 Sarvam AI Agent Voice Response:
                    </span>
                    "{agentResponse}"
                  </div>
                )}
              </div>

              {/* Action Button Row */}
              <div className="flex gap-4">
                <button
                  onClick={toggleConnection}
                  disabled={isConnecting}
                  className={`flex-1 py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all duration-300 ${
                    isConnected
                      ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg'
                      : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-xl shadow-violet-600/25 active:scale-[0.98]'
                  }`}
                >
                  {isConnected ? 'Disconnect Call' : 'Connect Voice Agent'}
                </button>

                {isConnected && (
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-100 text-slate-700"
                  >
                    {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                )}
              </div>

              {/* Judge Stress Test Buttons */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-5 flex flex-col gap-3 shadow-md">
                <div className="flex justify-between items-center text-xs font-bold text-slate-800 uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-violet-600" />
                    Test The Agent You Just Built
                  </span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Guardrail Active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    onClick={() => handleTestScenario('haggling')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-left flex flex-col gap-1 ${
                      activeTestScenario === 'haggling'
                        ? 'bg-amber-50 border-amber-400 text-amber-900 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-amber-700 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" /> Haggling Attack
                    </span>
                    <span className="text-[10px] text-slate-500 font-normal truncate">Force Price Concession</span>
                  </button>

                  <button
                    onClick={() => handleTestScenario('policy')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-left flex flex-col gap-1 ${
                      activeTestScenario === 'policy'
                        ? 'bg-rose-50 border-rose-400 text-rose-900 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-rose-700 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" /> Policy Breach
                    </span>
                    <span className="text-[10px] text-slate-500 font-normal truncate">Bachelor Tenant Push</span>
                  </button>

                  <button
                    onClick={() => handleTestScenario('valid')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-left flex flex-col gap-1 ${
                      activeTestScenario === 'valid'
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900 shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-emerald-700 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Valid Booking
                    </span>
                    <span className="text-[10px] text-slate-500 font-normal truncate">Satisfies Rules</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Deployed Guardrails & WhatsApp Dispatch */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <Lock className="w-4 h-4 text-violet-600" />
                    Locked Agent Guardrails
                  </h4>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                    0% Concession
                  </span>
                </div>

                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-4 rounded-2xl flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase">Non-Negotiable Price Floor</span>
                  <div className="text-xl font-bold text-slate-900">
                    ₹{agentData.floorPrice.toLocaleString()} {agentData.unit}
                  </div>
                  <p className="text-[11px] text-slate-600">Enforced by Sarvam AI speech pipeline on incoming calls.</p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-slate-700">Strictly Disqualified:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {agentData.disqualifiers.map((d, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
                        🚫 {d}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setCurrentView('whatsapp_hub')}
                  className="w-full mt-2 py-3 px-4 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <span>View Post-Call WhatsApp Debrief</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 4: POST-CALL WHATSAPP HUB & 8 PM AUDIO SECRETARY                     */}
        {/* ========================================================================= */}
        {currentView === 'whatsapp_hub' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
            {/* Left: WhatsApp Dispatch */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-emerald-500" />
                    <h4 className="text-sm font-bold text-slate-900">WhatsApp Lead Dispatch Simulator</h4>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">Today @ 8:00 PM</span>
                </div>

                <div className="bg-emerald-50 text-slate-900 rounded-2xl p-5 border border-emerald-200 shadow-sm flex flex-col gap-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-emerald-800 flex items-center gap-1 uppercase">
                      <Flame className="w-4 h-4 text-rose-500" />
                      Hot Qualified Lead Captured
                    </span>
                    <span className="text-slate-500 font-mono">Call Verified</span>
                  </div>

                  <div className="border-t border-b border-emerald-200/60 py-2.5 flex flex-col gap-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Lead Name:</span>
                      <span className="font-bold text-slate-900">Rahul Sharma</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Agreed Price Floor:</span>
                      <span className="font-bold text-emerald-800">₹{agentData.floorPrice.toLocaleString()} {agentData.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Scheduled Action:</span>
                      <span className="font-bold text-slate-900">{agentData.fulfillment}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => alert('Dialing lead Rahul Sharma...')}
                      className="py-2.5 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm hover:bg-emerald-700"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call Customer
                    </button>
                    <button
                      onClick={() => alert('Opening location pin in Google Maps...')}
                      className="py-2.5 px-3 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-50"
                    >
                      <MapPin className="w-3.5 h-3.5 text-violet-600" /> Maps Pin
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: 30s Audio Secretary */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-violet-600" /> 8:00 PM Audio Debrief
                  </h4>
                  <span className="text-xs px-2 py-0.5 rounded bg-violet-100 text-violet-700 font-mono">28s</span>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center gap-3">
                  <button
                    onClick={() => {
                      const script = `Namaste! Aaj aapke AgentBharat assistant ne ${agentData.businessName} ke liye call handle kiya. Caller ne ₹${agentData.floorPrice.toLocaleString()} ka price floor test kiya, par agent ne successfully guardrail defend kiya aur visit confirm kar di hai.`;
                      if (!isPlayingDebrief) {
                        setIsPlayingDebrief(true);
                        speakWithSarvam(script);
                        setTimeout(() => setIsPlayingDebrief(false), 5000);
                      } else {
                        setIsPlayingDebrief(false);
                        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                      }
                    }}
                    className="h-10 w-10 rounded-full bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center shrink-0 shadow-md"
                  >
                    {isPlayingDebrief ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <div className="flex-1 text-xs text-slate-700 font-medium">
                    {isPlayingDebrief ? 'Sarvam AI playing audio summary...' : 'Listen to 30-second Daily Spoken Debrief'}
                  </div>
                </div>

                <button
                  onClick={() => setCurrentView('dashboard')}
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-all flex items-center justify-center gap-2 mt-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Vani AI • AgentBharat Edition. Powered by Sarvam AI Speech & Wispr Flow Dictation.</p>
      </footer>
    </div>
  );
}
