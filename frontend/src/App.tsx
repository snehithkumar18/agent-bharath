import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  ShieldCheck,
  Sparkles,
  Clock,
  Play,
  Pause,
  Send,
  ArrowRight,
  Volume2,
  Bot,
  RotateCcw,
  Languages,
  CheckCircle2,
  Loader2,
  Phone,
  AlertCircle,
  MessageSquare,
  Upload,
  FileText,
  Users,
  Edit3,
  Rocket,
  PartyPopper,
  X,
  LogIn,
  LogOut,
  UserPlus,
  Lock,
  Mail,
  User,
} from 'lucide-react';

const API_BASE = (import.meta as any).env?.VITE_API_URL || (window.location.port === '5173' ? 'http://localhost:8000' : '');

interface IndianLanguage {
  id: string;
  name: string;
  nativeName: string;
  code: string;
  createLabel: string;
}

const ALL_INDIAN_LANGUAGES: IndianLanguage[] = [
  { id: 'en', name: 'English', nativeName: 'English', code: 'en-IN', createLabel: 'Create Agent in English' },
  { id: 'hi', name: 'Hindi', nativeName: 'हिन्दी', code: 'hi-IN', createLabel: 'हिन्दी में एजेंट बनाएं' },
  { id: 'te', name: 'Telugu', nativeName: 'తెలుగు', code: 'te-IN', createLabel: 'తెలుగులో ఏజెంట్‌ను సృష్టించండి' },
  { id: 'ta', name: 'Tamil', nativeName: 'தமிழ்', code: 'ta-IN', createLabel: 'தமிழில் ஏஜென்ட்டை உருவாக்கு' },
  { id: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', code: 'kn-IN', createLabel: 'ಕನ್ನಡದಲ್ಲಿ ಏಜೆಂಟ್ ರಚಿಸಿ' },
  { id: 'mr', name: 'Marathi', nativeName: 'मराठी', code: 'mr-IN', createLabel: 'मराठीत एजंट तयार करा' },
  { id: 'bn', name: 'Bengali', nativeName: 'বাংলা', code: 'bn-IN', createLabel: 'বাংলায় এজেন্ট তৈরি করুন' },
  { id: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', code: 'gu-IN', createLabel: 'ગુજરાતીમાં એજન્ટ બનાવો' },
  { id: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', code: 'ml-IN', createLabel: 'മലയാളത്തിൽ ഏജന്റ് സൃഷ്ടിക്കുക' },
  { id: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', code: 'pa-IN', createLabel: 'ਪੰਜਾਬੀ ਵਿੱਚ ਏਜੰਟ ਬਣਾਓ' },
];

interface ChatMessage {
  role: 'assistant' | 'user';
  content: string;
}

interface BookedSlot {
  booking_id: string;
  customer_name: string;
  preferred_time: string;
  service: string;
  status: string;
}

interface ContactQueueItem {
  id: string;
  name: string;
  phone: string;
  status: string;
  outcome: string;
}

interface CallRecording {
  call_id: string;
  caller: string;
  duration: string;
  outcome: string;
  badge: string;
  transcript: string;
  audio_text: string;
}

interface CompiledAgent {
  agent_id: string;
  business_name: string;
  category: string;
  location: string;
  offerings: string;
  floor_price: number;
  working_hours?: string;
  disqualifiers: string;
  action: string;
  language_code: string;
  language_name: string;
  system_prompt: string;
  booked_slots?: BookedSlot[];
  contacts_queue?: ContactQueueItem[];
  call_recordings?: CallRecording[];
  status: string;
}

const BUILD_STEPS = [
  '🔍 Understanding your business data & uploaded documents...',
  '🛡️ Structuring 4-Pillar Guardrails & Pricing Floor...',
  '🎙️ Configuring Agent Bharath Voice & Call Script...',
  '📞 Preparing Outbound & Inbound Calling Engine...',
];

interface AuthUser {
  user_id: string;
  name: string;
  email: string;
  city: string;
}

export default function App() {
  const [screen, setScreen] = useState<'auth' | 'lang_gate' | 'interview' | 'test_call' | 'launch_contacts' | 'whatsapp_hub'>('auth');
  const [selectedLang, setSelectedLang] = useState<IndianLanguage>(ALL_INDIAN_LANGUAGES[0]);
  const [ttsProvider, setTtsProvider] = useState<'sarvam' | 'free'>('sarvam');
  const [autoShiftedFree, setAutoShiftedFree] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const sarvamEnabled = true;
  const [sipSoftphone, setSipSoftphone] = useState<any>(null);
  const [copiedSip, setCopiedSip] = useState(false);

  // Auth State (Login / Signup + Demo Account)
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('demo@agentbharath.in');
  const [authPassword, setAuthPassword] = useState('demo123');
  const [authCity, setAuthCity] = useState('Hyderabad');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Onboarding & Update Conversation State
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isWisprListening, setIsWisprListening] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isSarvamSpeaking, setIsSarvamSpeaking] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [buildStepIdx, setBuildStepIdx] = useState(0);
  const [showCreatedModal, setShowCreatedModal] = useState(false);
  const [compilationReady, setCompilationReady] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [uploadedDocName, setUploadedDocName] = useState<string | null>(null);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [checklist, setChecklist] = useState({
    businessIdentity: false,
    priceFloor: false,
    workingHours: false,
    negativePolicy: false,
    actionFulfillment: false,
  });

  // Compiled Production Agent State
  const [compiledAgent, setCompiledAgent] = useState<CompiledAgent | null>(null);

  // Live Test Call State
  const [isCallActive, setIsCallActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [callTranscript, setCallTranscript] = useState<ChatMessage[]>([]);
  const [callInput, setCallInput] = useState('');
  const [isCallListening, setIsCallListening] = useState(false);
  const [isCallThinking, setIsCallThinking] = useState(false);
  const [lastGuardrailStatus, setLastGuardrailStatus] = useState<string>('ready');
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);

  // Outbound Phone Dispatch & Contacts Campaign State
  const [phoneInput, setPhoneInput] = useState('+91 ');
  const [sipNotice, setSipNotice] = useState<string | null>(null);
  const [contactsQueue, setContactsQueue] = useState<ContactQueueItem[]>([]);
  const [contactsText, setContactsText] = useState('');
  const [isParsingContacts, setIsParsingContacts] = useState(false);
  const [campaignStatus, setCampaignStatus] = useState<'idle' | 'running'>('idle');

  // WhatsApp Debrief & Recordings State
  const [isPlayingDebrief, setIsPlayingDebrief] = useState(false);
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [whatsappCopied, setWhatsappCopied] = useState(false);
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);
  const [whatsappDispatchResult, setWhatsappDispatchResult] = useState<{
    status: string;
    provider?: string;
    detail?: string;
    to?: string;
  } | null>(null);
  const [playingRecId, setPlayingRecId] = useState<string | null>(null);
  const [agentsList, setAgentsList] = useState<CompiledAgent[]>([]);

  const refreshAgents = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/agents`);
      if (res.ok) {
        const list = await res.json();
        setAgentsList(list || []);
      }
    } catch {}
  };

  useEffect(() => {
    fetch(`${API_BASE}/api/health`).catch(() => {});
    fetch(`${API_BASE}/api/tts/status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        if (d.credits_exhausted) {
          setTtsProvider('free');
          setAutoShiftedFree(true);
          setVoiceNotice(d.reason || 'Sarvam AI credits completed — automatically shifted to Free Voice ($0).');
        } else if (!d.sarvam_configured) {
          setTtsProvider('free');
        }
      })
      .catch(() => {});
    refreshAgents();
    fetch(`${API_BASE}/api/sip/softphone-info`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setSipSoftphone(d))
      .catch(() => {});
  }, []);

  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const isCallActiveRef = useRef<boolean>(false);
  const callTranscriptRef = useRef<ChatMessage[]>([]);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const callBottomRef = useRef<HTMLDivElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const contactsInputRef = useRef<HTMLInputElement>(null);

  const playbackSessionRef = useRef<number>(0);
  const audioQueueRef = useRef<Array<{ audio?: any; fallbackText?: string; langCode: string }>>([]);
  const isQueuePlayingRef = useRef<boolean>(false);
  const audioStreamDoneRef = useRef<boolean>(true);
  const audioOnEndRef = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog, isAiThinking]);

  useEffect(() => {
    callBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [callTranscript, isCallThinking]);

  // -------------------------------------------------------------------------
  // Play Real Sarvam AI Bulbul v3 Audio with Streaming Queue & Auto-Fallback
  // -------------------------------------------------------------------------
  const applyTtsFallbackState = (audioPayload: any) => {
    if (!audioPayload) return;
    if (audioPayload.credits_exhausted) {
      setTtsProvider('free');
      setAutoShiftedFree(true);
      setVoiceNotice(
        audioPayload.fallback_reason || 'Sarvam AI credits completed — automatically shifted to Free Voice ($0).'
      );
    } else if (audioPayload.key_not_set && audioPayload.fallback_from === 'sarvam') {
      setTtsProvider('free');
    }
  };

  const stopAllAudio = () => {
    playbackSessionRef.current += 1;
    audioQueueRef.current = [];
    isQueuePlayingRef.current = false;
    audioStreamDoneRef.current = true;
    audioOnEndRef.current = undefined;
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSarvamSpeaking(false);
  };

  const playNextQueuedChunk = (sessionId: number) => {
    if (sessionId !== playbackSessionRef.current) return;

    const next = audioQueueRef.current.shift();
    if (!next) {
      isQueuePlayingRef.current = false;
      if (audioStreamDoneRef.current) {
        setIsSarvamSpeaking(false);
        const cb = audioOnEndRef.current;
        audioOnEndRef.current = undefined;
        if (cb) cb();
      }
      return;
    }

    isQueuePlayingRef.current = true;
    setIsSarvamSpeaking(true);

    const payload = next.audio;
    if (payload && payload.status === 'success' && payload.audio_base64) {
      const mime = payload.mime_type || 'audio/mpeg';
      const audio = new Audio(`data:${mime};base64,${payload.audio_base64}`);
      activeAudioRef.current = audio;

      audio.onended = () => {
        if (sessionId !== playbackSessionRef.current) return;
        playNextQueuedChunk(sessionId);
      };
      audio.onerror = () => {
        if (sessionId !== playbackSessionRef.current) return;
        playNextQueuedChunk(sessionId);
      };
      audio.play().catch((err) => {
        console.warn('Audio autoplay blocked, user can click Listen:', err);
        if (sessionId !== playbackSessionRef.current) return;
        isQueuePlayingRef.current = false;
        setIsSarvamSpeaking(false);
      });
      return;
    }

    if (next.fallbackText && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(next.fallbackText);
      u.lang = next.langCode;
      u.rate = 1.08;
      u.onend = () => {
        if (sessionId !== playbackSessionRef.current) return;
        playNextQueuedChunk(sessionId);
      };
      u.onerror = () => {
        if (sessionId !== playbackSessionRef.current) return;
        playNextQueuedChunk(sessionId);
      };
      window.speechSynthesis.speak(u);
      return;
    }

    playNextQueuedChunk(sessionId);
  };

  const beginAudioStreamSession = (onEnd?: () => void) => {
    stopAllAudio();
    audioStreamDoneRef.current = false;
    audioOnEndRef.current = onEnd;
    return playbackSessionRef.current;
  };

  const enqueueAudioChunk = (sessionId: number, audioPayload: any, fallbackText: string, langCode: string) => {
    if (sessionId !== playbackSessionRef.current) return;
    applyTtsFallbackState(audioPayload);
    if (audioPayload && audioPayload.status === 'disabled') return;
    audioQueueRef.current.push({ audio: audioPayload, fallbackText, langCode });
    if (!isQueuePlayingRef.current) {
      playNextQueuedChunk(sessionId);
    }
  };

  const finishAudioStreamSession = (sessionId: number) => {
    if (sessionId !== playbackSessionRef.current) return;
    audioStreamDoneRef.current = true;
    if (!isQueuePlayingRef.current && audioQueueRef.current.length === 0) {
      setIsSarvamSpeaking(false);
      const cb = audioOnEndRef.current;
      audioOnEndRef.current = undefined;
      if (cb) cb();
    }
  };

  const playAudioPayload = (audioPayload: any, fallbackText: string, langCode: string, onEnd?: () => void) => {
    stopAllAudio();
    applyTtsFallbackState(audioPayload);

    if (audioPayload && audioPayload.status === 'disabled') {
      if (onEnd) onEnd();
      return;
    }

    const sessionId = playbackSessionRef.current;
    audioOnEndRef.current = onEnd;
    audioStreamDoneRef.current = true;

    if (audioPayload && Array.isArray(audioPayload.audio_chunks) && audioPayload.audio_chunks.length > 0) {
      for (const ch of audioPayload.audio_chunks) {
        audioQueueRef.current.push({
          audio: { status: 'success', audio_base64: ch.audio_base64, mime_type: ch.mime_type || audioPayload.mime_type },
          fallbackText,
          langCode,
        });
      }
      playNextQueuedChunk(sessionId);
      return;
    }

    if (audioPayload && audioPayload.status === 'success' && audioPayload.audio_base64) {
      audioQueueRef.current.push({ audio: audioPayload, fallbackText, langCode });
      playNextQueuedChunk(sessionId);
      return;
    }

    // Fallback to instant zero-delay Browser SpeechSynthesis
    if ('speechSynthesis' in window && fallbackText.trim()) {
      audioQueueRef.current.push({ audio: null, fallbackText, langCode });
      playNextQueuedChunk(sessionId);
    } else if (onEnd) {
      audioOnEndRef.current = undefined;
      onEnd();
    }
  };

  const streamBackendTurn = async (
    streamPath: string,
    payload: Record<string, any>,
    langCode: string,
    onMeta: (meta: any) => void,
    onAudioDone?: () => void
  ): Promise<boolean> => {
    try {
      const res = await fetch(`${API_BASE}/api/stream/${streamPath}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok || !res.body) return false;

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let sessionId: number | null = null;
      let metaHandled = false;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let splitIdx = buffer.indexOf('\n\n');
        while (splitIdx !== -1) {
          const rawEvt = buffer.slice(0, splitIdx).trim();
          buffer = buffer.slice(splitIdx + 2);
          splitIdx = buffer.indexOf('\n\n');

          if (!rawEvt.startsWith('data:')) continue;
          const jsonStr = rawEvt.replace(/^data:\s*/, '');
          try {
            const evt = JSON.parse(jsonStr);
            if (evt.event === 'meta') {
              metaHandled = true;
              sessionId = beginAudioStreamSession(onAudioDone);
              onMeta(evt);
            } else if (evt.event === 'audio' && sessionId !== null) {
              enqueueAudioChunk(sessionId, evt.audio, evt.text || '', langCode);
            } else if (evt.event === 'done' && sessionId !== null) {
              finishAudioStreamSession(sessionId);
            }
          } catch {}
        }
      }

      if (sessionId !== null) {
        finishAudioStreamSession(sessionId);
      }
      return metaHandled;
    } catch (err) {
      console.warn(`Stream ${streamPath} fallback to JSON:`, err);
      return false;
    }
  };

  const speakViaBackend = async (text: string, langCode: string, onEnd?: () => void) => {
    try {
      const res = await fetch(`${API_BASE}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language_code: langCode, tts_provider: ttsProvider }),
      });
      if (res.ok) {
        const audio = await res.json();
        playAudioPayload(audio, text, langCode, onEnd);
        return;
      }
    } catch (e) {
      console.warn('TTS fetch error:', e);
    }
    playAudioPayload(null, text, langCode, onEnd);
  };

  // -------------------------------------------------------------------------
  // Wispr Flow Voice-to-Text Dictation (Low-Latency isFinal Auto-Submit)
  // -------------------------------------------------------------------------
  const startWisprDictation = (
    langCode: string,
    onTranscript: (text: string) => void,
    setListeningState: (v: boolean) => void,
    isCurrentlyListening: boolean,
    onAutoSend?: (finalText: string) => void
  ) => {
    if (isCurrentlyListening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setListeningState(false);
      return;
    }

    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      alert('Voice recognition requires Chrome or Edge browser. You can also type your response.');
      return;
    }

    stopAllAudio();
    const recognition = new SR();
    recognition.lang = langCode;
    recognition.continuous = false;
    recognition.interimResults = true;

    let latestTranscript = '';
    let hasSubmitted = false;
    let finalTimer: any = null;

    const flushTranscript = () => {
      if (hasSubmitted || !latestTranscript.trim()) return;
      hasSubmitted = true;
      if (finalTimer) clearTimeout(finalTimer);
      setListeningState(false);
      try {
        recognition.stop();
      } catch {}
      if (onAutoSend) {
        onAutoSend(latestTranscript.trim());
      }
    };

    recognition.onstart = () => {
      setListeningState(true);
    };

    recognition.onresult = (event: any) => {
      const results = Array.from(event.results) as any[];
      latestTranscript = results.map((r: any) => r[0].transcript).join('');
      onTranscript(latestTranscript);

      const lastResult = results[results.length - 1];
      if (onAutoSend && lastResult?.isFinal && latestTranscript.trim()) {
        if (finalTimer) clearTimeout(finalTimer);
        finalTimer = setTimeout(flushTranscript, 160);
      }
    };

    recognition.onerror = (event: any) => {
      if (finalTimer) clearTimeout(finalTimer);
      console.warn('Wispr Flow recognition error:', event.error);
      setListeningState(false);
    };

    recognition.onend = () => {
      if (finalTimer) clearTimeout(finalTimer);
      setListeningState(false);
      if (!hasSubmitted && latestTranscript.trim() && onAutoSend) {
        hasSubmitted = true;
        onAutoSend(latestTranscript.trim());
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  // -------------------------------------------------------------------------
  // Auth Handlers (Login / Signup / 1-Click Demo Account)
  // -------------------------------------------------------------------------
  const applyLoggedInData = (data: any) => {
    setAuthUser(data.user);
    setAuthError(null);
    if (data.demo_agent) {
      const hindiLang = ALL_INDIAN_LANGUAGES.find((l) => l.id === 'hi');
      if (hindiLang) setSelectedLang(hindiLang);
      setCompiledAgent(data.demo_agent);
      setBookedSlots(data.demo_agent.booked_slots || []);
      setContactsQueue(data.demo_agent.contacts_queue || []);
      setScreen('lang_gate');
    } else {
      setCompiledAgent(null);
      setBookedSlots([]);
      setContactsQueue([]);
      setScreen('lang_gate');
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsAuthLoading(true);
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/signup';
    const payload =
      authMode === 'login'
        ? { email: authEmail, password: authPassword }
        : { name: authName, email: authEmail, password: authPassword, city: authCity };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.detail || 'Authentication failed.');
      } else {
        applyLoggedInData(data);
      }
    } catch {
      setAuthError('Cannot reach backend server.');
    }
    setIsAuthLoading(false);
  };

  const handleDemoAccountLogin = async () => {
    setAuthMode('login');
    setAuthEmail('demo@agentbharath.in');
    setAuthPassword('demo123');
    setAuthError(null);
    setIsAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'demo@agentbharath.in', password: 'demo123' }),
      });
      const data = await res.json();
      if (res.ok) applyLoggedInData(data);
      else setAuthError(data.detail || 'Demo login failed.');
    } catch {
      setAuthError('Cannot reach backend server.');
    }
    setIsAuthLoading(false);
  };

  const handleLogout = () => {
    stopAllAudio();
    setAuthUser(null);
    setCompiledAgent(null);
    setIsCallActive(false);
    setScreen('auth');
  };

  // -------------------------------------------------------------------------
  // Step 1 -> Step 2: Click "Create Agent" after selecting language
  // -------------------------------------------------------------------------
  const handleCreateAgentClick = async () => {
    setIsUpdateMode(false);
    setUploadedDocName(null);
    setScreen('interview');
    setChatLog([]);
    setCompilationReady(false);
    setChecklist({
      businessIdentity: false,
      priceFloor: false,
      workingHours: false,
      negativePolicy: false,
      actionFulfillment: false,
    });
    setIsAiThinking(true);

    const payload = {
      language_code: selectedLang.code,
      language_name: selectedLang.name,
      enable_tts: sarvamEnabled,
      tts_provider: ttsProvider,
    };

    const streamed = await streamBackendTurn('greeting', payload, selectedLang.code, (meta) => {
      setChatLog([{ role: 'assistant', content: meta.text }]);
      setIsAiThinking(false);
    });
    if (streamed) return;

    try {
      const res = await fetch(`${API_BASE}/api/greeting`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setChatLog([{ role: 'assistant', content: data.text }]);
        setIsAiThinking(false);
        playAudioPayload(data.audio, data.text, selectedLang.code);
        return;
      }
    } catch (err) {
      console.error('Greeting API error:', err);
    }

    const fallback = `Namaste! Do you have any business PDF or brochure to upload, or would you like to tell me about your business directly?`;
    setChatLog([{ role: 'assistant', content: fallback }]);
    setIsAiThinking(false);
  };

  // -------------------------------------------------------------------------
  // Start Update Agent Conversation (from Frame 3 if owner wants changes)
  // -------------------------------------------------------------------------
  const handleStartUpdateAgent = async () => {
    if (!compiledAgent) return;
    stopAllAudio();
    setIsCallActive(false);
    setIsUpdateMode(true);
    setCompilationReady(false);
    setScreen('interview');
    setChatLog([]);
    setIsAiThinking(true);

    const payload = {
      language_code: selectedLang.code,
      language_name: selectedLang.name,
      enable_tts: sarvamEnabled,
      tts_provider: ttsProvider,
      agent_id: compiledAgent.agent_id,
    };

    const streamed = await streamBackendTurn('greeting', payload, selectedLang.code, (meta) => {
      setChatLog([{ role: 'assistant', content: meta.text }]);
      setIsAiThinking(false);
    });
    if (streamed) return;

    try {
      const res = await fetch(`${API_BASE}/api/greeting`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setChatLog([{ role: 'assistant', content: data.text }]);
        setIsAiThinking(false);
        playAudioPayload(data.audio, data.text, selectedLang.code);
        return;
      }
    } catch (err) {
      console.error('Update greeting error:', err);
    }
    setIsAiThinking(false);
  };

  // -------------------------------------------------------------------------
  // Upload Business PDF / Document during Onboarding
  // -------------------------------------------------------------------------
  const handleUploadBusinessDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingDoc(true);
    setUploadedDocName(file.name);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('language_code', selectedLang.code);
    formData.append('language_name', selectedLang.name);
    formData.append('enable_tts', String(sarvamEnabled));
    formData.append('tts_provider', ttsProvider);

    try {
      const res = await fetch(`${API_BASE}/api/upload-document`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        const nextLog: ChatMessage[] = [
          ...chatLog,
          { role: 'user', content: `📄 Uploaded business document: ${data.filename}\n[Extracted Info: ${data.extracted_preview}]` },
          { role: 'assistant', content: data.summary },
        ];
        setChatLog(nextLog);
        if (data.checklist) {
          setChecklist(data.checklist);
        }
        setIsUploadingDoc(false);
        playAudioPayload(data.audio, data.summary, selectedLang.code);
        return;
      }
    } catch (err) {
      console.error('Document upload error:', err);
    }
    setIsUploadingDoc(false);
  };

  // -------------------------------------------------------------------------
  // Step 2: Conversational Onboarding / Update Turn
  // -------------------------------------------------------------------------
  const handleSendOnboarding = async (overrideText?: string) => {
    const text = (overrideText ?? userInput).trim();
    if (!text || isAiThinking) return;

    const updatedLog: ChatMessage[] = [...chatLog, { role: 'user', content: text }];
    setChatLog(updatedLog);
    setUserInput('');
    setIsAiThinking(true);

    const payload = {
      language_code: selectedLang.code,
      language_name: selectedLang.name,
      messages: updatedLog,
      enable_tts: sarvamEnabled,
      tts_provider: ttsProvider,
      agent_id: isUpdateMode && compiledAgent ? compiledAgent.agent_id : null,
    };

    let completedFlag = false;
    let nextLogCaptured = updatedLog;
    const streamed = await streamBackendTurn(
      'converse',
      payload,
      selectedLang.code,
      (meta) => {
        nextLogCaptured = [...updatedLog, { role: 'assistant', content: meta.reply }];
        setChatLog(nextLogCaptured);
        if (meta.checklist) setChecklist(meta.checklist);
        if (meta.is_complete) {
          completedFlag = true;
          setCompilationReady(true);
        }
        setIsAiThinking(false);
      },
      () => {
        if (completedFlag) {
          handleBuildAgent(nextLogCaptured);
        }
      }
    );
    if (streamed) return;

    try {
      const res = await fetch(`${API_BASE}/api/converse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        const nextLog: ChatMessage[] = [...updatedLog, { role: 'assistant', content: data.reply }];
        setChatLog(nextLog);
        if (data.checklist) {
          setChecklist(data.checklist);
        }
        setIsAiThinking(false);

        if (data.is_complete) {
          setCompilationReady(true);
        }

        playAudioPayload(data.audio, data.reply, selectedLang.code, () => {
          if (data.is_complete) {
            handleBuildAgent(nextLog);
          }
        });
        return;
      }
    } catch (err) {
      console.error('Converse API error:', err);
    }

    setIsAiThinking(false);
  };

  // -------------------------------------------------------------------------
  // Background Agent Compiler with Step-by-Step Visual Progress + Success Popup
  // -------------------------------------------------------------------------
  const handleBuildAgent = async (messagesOverride?: ChatMessage[]) => {
    setIsCompiling(true);
    setBuildStepIdx(0);

    const stepTimer = setInterval(() => {
      setBuildStepIdx((prev) => (prev < BUILD_STEPS.length - 1 ? prev + 1 : prev));
    }, 650);

    try {
      const res = await fetch(`${API_BASE}/api/extract-and-compile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language_code: selectedLang.code,
          language_name: selectedLang.name,
          messages: messagesOverride || chatLog,
          agent_id: isUpdateMode && compiledAgent ? compiledAgent.agent_id : null,
        }),
      });
      if (res.ok) {
        const agentData: CompiledAgent = await res.json();
        await new Promise((r) => setTimeout(r, 2000));
        clearInterval(stepTimer);
        setCompiledAgent(agentData);
        setBookedSlots(agentData.booked_slots || []);
        setContactsQueue(agentData.contacts_queue || []);
        refreshAgents();
        setIsCompiling(false);
        setScreen('test_call');
        setShowCreatedModal(true);
        return;
      }
    } catch (err) {
      console.error('Compile error:', err);
    }
    clearInterval(stepTimer);
    setIsCompiling(false);
  };

  // -------------------------------------------------------------------------
  // Step 4: Contacts List Upload & Outbound Campaign Launch
  // -------------------------------------------------------------------------
  const handleUploadContactsFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !compiledAgent) return;
    setIsParsingContacts(true);
    setCampaignStatus('idle');

    const formData = new FormData();
    formData.append('agent_id', compiledAgent.agent_id);
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE}/api/upload-contacts`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setContactsQueue(data.contacts || []);
      }
    } catch (err) {
      console.error('Upload contacts error:', err);
    }
    setIsParsingContacts(false);
  };

  const handleParseContactsPaste = async (overrideText?: string) => {
    const txt = (overrideText ?? contactsText).trim();
    if (!txt || !compiledAgent) return;
    setIsParsingContacts(true);
    setCampaignStatus('idle');

    try {
      const res = await fetch(`${API_BASE}/api/contacts/parse-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent_id: compiledAgent.agent_id, raw_text: txt }),
      });
      if (res.ok) {
        const data = await res.json();
        setContactsQueue(data.contacts || []);
      }
    } catch (err) {
      console.error('Parse contacts error:', err);
    }
    setIsParsingContacts(false);
  };

  const handleStartCampaign = async () => {
    if (!compiledAgent || contactsQueue.length === 0) return;
    try {
      const res = await fetch(`${API_BASE}/api/campaign/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent_id: compiledAgent.agent_id, enable_tts: sarvamEnabled }),
      });
      if (res.ok) {
        const data = await res.json();
        setContactsQueue(data.contacts || []);
        setCampaignStatus('running');
      }
    } catch (err) {
      console.error('Campaign start error:', err);
    }
  };

  // -------------------------------------------------------------------------
  // Load Pre-Built Hindi / Telugu Real Estate Demo Business (0 Onboarding Credits)
  // -------------------------------------------------------------------------
  const handleQuickTestInbound = async (langId: 'hi' | 'te' = 'hi') => {
    setIsCompiling(true);
    const endpoint = langId === 'te' ? '/api/demo/real-estate-telugu' : '/api/demo/real-estate-hindi';
    try {
      const res = await fetch(`${API_BASE}${endpoint}`);
      if (res.ok) {
        const agentData: CompiledAgent = await res.json();
        const targetLang = ALL_INDIAN_LANGUAGES.find((l) => l.id === langId);
        if (targetLang) setSelectedLang(targetLang);
        setCompiledAgent(agentData);
        setBookedSlots(agentData.booked_slots || []);
        setContactsQueue(agentData.contacts_queue || []);
        refreshAgents();
        setIsCompiling(false);
        setScreen('test_call');
        return;
      }
    } catch (err) {
      console.error('Demo load error:', err);
    }
    setIsCompiling(false);
  };

  // -------------------------------------------------------------------------
  // Step 3: Live Multi-Turn Test Call with the Newly Built Agent
  // -------------------------------------------------------------------------
  const listenForNextCallTurn = (langCode: string) => {
    if (!isCallActiveRef.current) return;
    startWisprDictation(
      langCode,
      (txt) => setCallInput(txt),
      setIsCallListening,
      false,
      (finalText) => handleSendTestCallMessage(finalText)
    );
  };

  const startLiveTestCall = async () => {
    if (!compiledAgent) return;
    stopAllAudio();
    setIsConnecting(true);
    setCallTranscript([]);
    callTranscriptRef.current = [];
    setLastGuardrailStatus('ready');
    setSipNotice(null);

    const payload = {
      agent_id: compiledAgent.agent_id,
      enable_tts: sarvamEnabled,
      tts_provider: ttsProvider,
    };

    const streamed = await streamBackendTurn(
      'test-call/start',
      payload,
      compiledAgent.language_code,
      (meta) => {
        setIsConnecting(false);
        isCallActiveRef.current = true;
        setIsCallActive(true);
        const initMsgs: ChatMessage[] = [{ role: 'assistant', content: meta.agent_response }];
        callTranscriptRef.current = initMsgs;
        setCallTranscript(initMsgs);
      },
      () => {
        listenForNextCallTurn(compiledAgent.language_code);
      }
    );
    if (streamed) return;

    try {
      const res = await fetch(`${API_BASE}/api/test-call/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setIsConnecting(false);
        isCallActiveRef.current = true;
        setIsCallActive(true);
        const initMsgs: ChatMessage[] = [{ role: 'assistant', content: data.agent_response }];
        callTranscriptRef.current = initMsgs;
        setCallTranscript(initMsgs);
        playAudioPayload(data.audio, data.agent_response, compiledAgent.language_code, () => {
          listenForNextCallTurn(compiledAgent.language_code);
        });
        return;
      }
    } catch (err) {
      console.error('Start test call error:', err);
    }
    setIsConnecting(false);
  };

  const endLiveTestCall = () => {
    isCallActiveRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {}
    setIsCallListening(false);
    stopAllAudio();
    setIsCallActive(false);
  };

  const handleSendTestCallMessage = async (overrideMsg?: string) => {
    const msg = (overrideMsg ?? callInput).trim();
    if (!msg || !compiledAgent || isCallThinking) return;

    if (!isCallActiveRef.current) {
      isCallActiveRef.current = true;
      setIsCallActive(true);
    }
    const prevHistory = callTranscriptRef.current;
    const updated: ChatMessage[] = [...prevHistory, { role: 'user', content: msg }];
    callTranscriptRef.current = updated;
    setCallTranscript(updated);
    setCallInput('');
    setIsCallThinking(true);

    const payload = {
      agent_id: compiledAgent.agent_id,
      caller_message: msg,
      history: prevHistory,
      enable_tts: sarvamEnabled,
      tts_provider: ttsProvider,
      owner_whatsapp: whatsappPhone.trim() || undefined,
    };

    const applyCallTurnMeta = (data: any) => {
      const nextMsgs: ChatMessage[] = [...updated, { role: 'assistant', content: data.agent_response }];
      callTranscriptRef.current = nextMsgs;
      setCallTranscript(nextMsgs);
      setLastGuardrailStatus(data.lead_status);
      if (data.booked_slots) {
        setBookedSlots(data.booked_slots);
      }
      if (data.whatsapp_dispatch) {
        setWhatsappDispatchResult(data.whatsapp_dispatch);
        if (data.whatsapp_dispatch.wa_url) {
          window.open(data.whatsapp_dispatch.wa_url, '_blank');
        }
      }
      setIsCallThinking(false);
    };

    const streamed = await streamBackendTurn(
      'test-call',
      payload,
      compiledAgent.language_code,
      applyCallTurnMeta,
      () => {
        listenForNextCallTurn(compiledAgent.language_code);
      }
    );
    if (streamed) return;

    try {
      const res = await fetch(`${API_BASE}/api/test-call`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        applyCallTurnMeta(data);
        playAudioPayload(data.audio, data.agent_response, compiledAgent.language_code, () => {
          listenForNextCallTurn(compiledAgent.language_code);
        });
        return;
      }
    } catch (err) {
      console.error('Test call error:', err);
    }
    setIsCallThinking(false);
  };

  const handleOutboundPhoneDispatch = async () => {
    if (!compiledAgent) return;
    try {
      const res = await fetch(`${API_BASE}/api/calls/outbound`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: compiledAgent.agent_id,
          phone_number: phoneInput,
        }),
      });
      const data = await res.json();
      if (data.status === 'dispatched') {
        setSipNotice(`✅ ${data.message} (Room: ${data.room_name})`);
      } else {
        setSipNotice(data.message || 'Switching to in-browser voice call.');
        startLiveTestCall();
      }
    } catch (err) {
      setSipNotice('Could not reach SIP dispatcher. Starting browser voice call.');
      startLiveTestCall();
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans flex flex-col selection:bg-violet-600 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-50 px-6 py-3.5 flex flex-wrap justify-between items-center gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/25">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
                AGENT BHARATH
              </h1>
              <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 border border-violet-200">
                Voice-First AI
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Zero-Typing Voice Agent Factory for India&apos;s 63M Small Businesses
            </p>
          </div>
        </div>

        {/* Step Navigation + HD/Free Auto-Failover Voice Badge + Account */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={async () => {
              if (ttsProvider === 'sarvam') {
                setTtsProvider('free');
                setAutoShiftedFree(false);
                setVoiceNotice(null);
              } else {
                try {
                  await fetch(`${API_BASE}/api/tts/reset`, { method: 'POST' });
                } catch {}
                setTtsProvider('sarvam');
                setAutoShiftedFree(false);
                setVoiceNotice(null);
              }
            }}
            title={
              ttsProvider === 'sarvam'
                ? 'Sarvam AI HD Voice active (auto-shifts to Free Voice if credits finish). Click to switch manually.'
                : autoShiftedFree
                ? 'Sarvam credits completed — shifted to Free Voice ($0). Click to retry HD Voice.'
                : 'Free Voice ($0 Edge-TTS & Browser Speech). Click to switch to Sarvam HD Voice.'
            }
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all mr-1 shadow-sm ${
              ttsProvider === 'sarvam'
                ? 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <Volume2 className={`w-3.5 h-3.5 ${ttsProvider === 'sarvam' ? 'text-violet-600' : 'text-emerald-600'}`} />
            <span>
              {ttsProvider === 'sarvam'
                ? 'HD Voice (Sarvam AI)'
                : autoShiftedFree
                ? 'Free Voice ($0 • Auto)'
                : 'Free Voice ($0)'}
            </span>
          </button>

          {authUser && (
            <>
              <button
                onClick={() => { stopAllAudio(); setScreen('lang_gate'); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  screen === 'lang_gate' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                1. Language
              </button>
              <button
                onClick={() => setScreen('interview')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  screen === 'interview' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                2. Create Agent
              </button>
              <button
                onClick={() => compiledAgent && setScreen('test_call')}
                disabled={!compiledAgent}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  screen === 'test_call'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : compiledAgent
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-300 cursor-not-allowed'
                }`}
              >
                <PhoneCall className="w-3.5 h-3.5" />
                3. Test Agent
              </button>
              <button
                onClick={() => compiledAgent && setScreen('launch_contacts')}
                disabled={!compiledAgent}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  screen === 'launch_contacts'
                    ? 'bg-violet-600 text-white shadow-sm'
                    : compiledAgent
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-300 cursor-not-allowed'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                4. Launch Contacts
              </button>
              <button
                onClick={() => compiledAgent && setScreen('whatsapp_hub')}
                disabled={!compiledAgent}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  screen === 'whatsapp_hub'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : compiledAgent
                    ? 'text-slate-600 hover:bg-slate-100'
                    : 'text-slate-300 cursor-not-allowed'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                5. WhatsApp Hub
              </button>
              <button
                onClick={handleLogout}
                title={`Signed in as ${authUser.name} (${authUser.city})`}
                className="ml-1 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{authUser.name.split(' ')[0]}</span>
              </button>
            </>
          )}
        </div>
      </header>

      {voiceNotice && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2 flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{voiceNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setVoiceNotice(null)}
            className="p-1 rounded-lg hover:bg-amber-100 text-amber-700"
            aria-label="Dismiss voice notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Visual Building Progress Overlay */}
      {isCompiling && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-slate-200 flex flex-col items-center text-center gap-5">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30 animate-pulse">
              <Sparkles className="w-8 h-8 text-white animate-spin" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {isUpdateMode ? 'Updating Your Voice Agent...' : 'Building Your Voice Agent...'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Configuring guardrails, voice synthesis, and calling engine
              </p>
            </div>
            <div className="w-full flex flex-col gap-2 text-left">
              {BUILD_STEPS.map((label, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl text-xs font-semibold border transition-all flex items-center gap-2.5 ${
                    idx <= buildStepIdx
                      ? 'bg-violet-50 border-violet-200 text-violet-900'
                      : 'bg-slate-50 border-slate-100 text-slate-400'
                  }`}
                >
                  {idx < buildStepIdx ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : idx === buildStepIdx ? (
                    <Loader2 className="w-4 h-4 text-violet-600 animate-spin shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0" />
                  )}
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Celebratory Agent Created / Updated Popup Modal */}
      {showCreatedModal && compiledAgent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border-2 border-emerald-200 flex flex-col items-center text-center gap-4 relative animate-bounce-once">
            <button
              onClick={() => setShowCreatedModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center animate-bounce">
              <PartyPopper className="w-8 h-8 text-emerald-600" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              {isUpdateMode ? 'Agent Updated Successfully' : 'Agent Created Successfully'}
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900">
              {compiledAgent.business_name} AI is Ready!
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your voice agent is compiled in <strong>{compiledAgent.language_name}</strong> with a locked floor price of <strong>₹{Number(compiledAgent.floor_price).toLocaleString()}</strong>. Test it via phone call first—you can update it anytime before uploading your customer contacts!
            </p>
            <button
              onClick={() => setShowCreatedModal(false)}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Test Your Voice Agent Now</span>
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-8 flex flex-col gap-6">
        {/* ================================================================= */}
        {/* FRAME 0: LOGIN / SIGN UP + HYDERABAD DEMO ACCOUNT                 */}
        {/* ================================================================= */}
        {screen === 'auth' && (
          <div className="max-w-md w-full mx-auto py-8 flex flex-col gap-6">
            <div className="text-center flex flex-col items-center gap-2">
              <span className="text-[11px] font-bold text-violet-600 uppercase tracking-widest bg-violet-50 px-3.5 py-1 rounded-full border border-violet-200">
                AgentBharat Business Portal
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900">
                {authMode === 'login' ? 'Welcome Back' : 'Create Business Account'}
              </h2>
              <p className="text-xs text-slate-500">
                Sign in to manage your AI voice agents or try the pre-built Hyderabad Real Estate demo account.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
              {/* Tabs */}
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-2xl">
                <button
                  onClick={() => { setAuthMode('login'); setAuthError(null); }}
                  className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    authMode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </button>
                <button
                  onClick={() => { setAuthMode('signup'); setAuthError(null); setAuthEmail(''); setAuthPassword(''); }}
                  className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    authMode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up</span>
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3.5">
                {authMode === 'signup' && (
                  <>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-600">Full Name</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          required
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="e.g. Rajesh Reddy"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-violet-500"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-600">City</label>
                      <input
                        type="text"
                        value={authCity}
                        onChange={(e) => setAuthCity(e.target.value)}
                        placeholder="Hyderabad"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-slate-600">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="demo@agentbharath.in"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-slate-600">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="password"
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                {authError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isAuthLoading}
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 mt-1"
                >
                  {isAuthLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>{authMode === 'login' ? 'Sign In' : 'Create Account'}</span>
                </button>
              </form>

              {/* 1-Click Demo Account Box */}
              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
                <div className="bg-violet-50 border border-violet-200 rounded-2xl p-3.5 text-xs flex flex-col gap-1">
                  <div className="font-bold text-violet-900">
                    🏢 Demo Account: हैदराबाद प्राइम रियल्टी (Hyderabad)
                  </div>
                  <div className="text-[11px] text-violet-700 font-mono">
                    Email: demo@agentbharath.in &nbsp;|&nbsp; Pass: demo123
                  </div>
                </div>
                <button
                  onClick={handleDemoAccountLogin}
                  disabled={isAuthLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>1-Click Demo Login (Hyderabad Real Estate)</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* FRAME 1: NATIVE LANGUAGE SELECTION + CREATE AGENT BUTTON          */}
        {/* ================================================================= */}
        {screen === 'lang_gate' && (
          <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full py-6">
            <div className="text-center flex flex-col items-center gap-3">
              <span className="text-xs font-bold text-violet-600 uppercase tracking-widest bg-violet-50 px-4 py-1.5 rounded-full border border-violet-200">
                Step 1 • Select Your Language
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">
                Choose Your Language / अपनी भाषा चुनें
              </h2>
              <p className="text-sm text-slate-500 max-w-xl">
                Select your spoken language below, then click <strong>Create Agent</strong>. Our conversational AI will talk to you in your mother tongue and build your voice agent automatically.
              </p>
            </div>

            {/* Language Cards in Native Script */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
              {ALL_INDIAN_LANGUAGES.map((lang) => {
                const isSelected = selectedLang.id === lang.id;
                return (
                  <button
                    key={lang.id}
                    onClick={() => setSelectedLang(lang)}
                    className={`rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 text-center transition-all duration-200 border-2 ${
                      isSelected
                        ? 'bg-violet-50 border-violet-600 shadow-lg shadow-violet-500/15 -translate-y-0.5'
                        : 'bg-white border-slate-200 hover:border-violet-300 shadow-sm'
                    }`}
                  >
                    <div className={`font-extrabold text-lg ${isSelected ? 'text-violet-700' : 'text-slate-900'}`}>
                      {lang.nativeName}
                    </div>
                    <div className="text-xs font-medium text-slate-500">{lang.name}</div>
                    {isSelected && (
                      <span className="mt-1 text-[10px] font-bold text-violet-700 bg-violet-100 px-2 py-0.5 rounded-full">
                        Selected
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Primary CTA: Create Agent + Quick Inbound Call Test */}
            <div className="flex flex-col items-center gap-3 pt-2">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleCreateAgentClick}
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-base shadow-xl shadow-violet-600/25 flex items-center gap-3 transition-all active:scale-95"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>{selectedLang.createLabel}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Powered by Agent Bharath Voice Engine
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* FRAME 2: CONVERSATIONAL VOICE ONBOARDING (SARVAM + WISPR FLOW)    */}
        {/* ================================================================= */}
        {screen === 'interview' && (
          <div className="flex flex-col gap-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Voice Conversation */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
              {/* Header Bar */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className={`h-3 w-3 rounded-full ${isSarvamSpeaking ? 'bg-violet-600 animate-ping' : 'bg-emerald-500'}`} />
                  <span className="text-sm font-bold text-slate-900">
                    {selectedLang.nativeName} ({selectedLang.name})
                  </span>
                  {isSarvamSpeaking && (
                    <span className="text-[11px] font-semibold text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full border border-violet-200">
                      Agent Bharath Speaking...
                    </span>
                  )}
                </div>
                <button
                  onClick={() => { stopAllAudio(); setScreen('lang_gate'); }}
                  className="text-xs text-slate-500 hover:text-slate-900 font-semibold flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Change Language
                </button>
              </div>

              {/* Business Document / PDF Upload Bar */}
              {!isUpdateMode && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <FileText className="w-4 h-4 text-violet-600 shrink-0" />
                    <span className="font-semibold">
                      {uploadedDocName ? `Analyzed: ${uploadedDocName}` : 'Have a business PDF, brochure, or rate card?'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      ref={docInputRef}
                      type="file"
                      accept=".pdf,.txt,.md,.csv"
                      onChange={handleUploadBusinessDoc}
                      className="hidden"
                    />
                    <button
                      onClick={() => docInputRef.current?.click()}
                      disabled={isUploadingDoc}
                      className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      {isUploadingDoc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      <span>{isUploadingDoc ? 'Analyzing PDF...' : 'Upload PDF / Doc'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isUploadingDoc}
                      onClick={async () => {
                        setIsUploadingDoc(true);
                        setUploadedDocName('Indore_Prime_Realty_Brochure.pdf');
                        try {
                          const fileRes = await fetch('/demo_resources/Indore_Prime_Realty_Brochure.pdf');
                          const blob = await fileRes.blob();
                          const formData = new FormData();
                          formData.append('file', blob, 'Indore_Prime_Realty_Brochure.pdf');
                          formData.append('language_code', selectedLang.code);
                          formData.append('language_name', selectedLang.name);
                          formData.append('enable_tts', String(sarvamEnabled));
                          formData.append('tts_provider', ttsProvider);

                          const res = await fetch(`${API_BASE}/api/upload-document`, {
                            method: 'POST',
                            body: formData,
                          });
                          if (res.ok) {
                            const data = await res.json();
                            const nextLog: ChatMessage[] = [
                              ...chatLog,
                              { role: 'user', content: `📄 Uploaded business document: ${data.filename}\n[Extracted Info: ${data.extracted_preview}]` },
                              { role: 'assistant', content: data.summary },
                            ];
                            setChatLog(nextLog);
                            if (data.checklist) {
                              setChecklist(data.checklist);
                            }
                            setIsUploadingDoc(false);
                            playAudioPayload(data.audio, data.summary, selectedLang.code);
                            return;
                          }
                        } catch (err) {
                          console.error('Demo PDF load error:', err);
                        }
                        setIsUploadingDoc(false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center gap-1"
                    >
                      <span>📄 Load Demo Realty Brochure</span>
                    </button>
                    {!uploadedDocName && (
                      <button
                        onClick={() => handleSendOnboarding('I do not have any document, I will tell you everything by voice.')}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold"
                      >
                        No Document
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Conversation Thread */}
              <div className="flex flex-col gap-3 min-h-[280px] max-h-[380px] overflow-y-auto pr-1">
                {chatLog.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl text-sm leading-relaxed max-w-[88%] ${
                      msg.role === 'assistant'
                        ? 'bg-violet-50 border border-violet-100 text-slate-800 self-start'
                        : 'bg-slate-900 text-white self-end shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1 text-[10px] font-bold uppercase tracking-wider opacity-75">
                      <span>{msg.role === 'assistant' ? 'Agent Bharath' : 'You (Voice)'}</span>
                      {msg.role === 'assistant' && (
                        <button
                          onClick={() => speakViaBackend(msg.content, selectedLang.code)}
                          className="text-violet-700 hover:underline flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Replay
                        </button>
                      )}
                    </div>
                    <p>{msg.content}</p>
                  </div>
                ))}
                {isAiThinking && (
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-500 text-xs self-start flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-violet-600" />
                    Thinking &amp; generating voice response...
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Wispr Flow Voice Dictation Input */}
              <div className="flex flex-col gap-3 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${isWisprListening ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`} />
                    {isWisprListening ? 'Listening via Wispr Flow (Speak now...)' : 'Click Mic to Speak (Wispr Flow) or Type'}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">{selectedLang.code}</span>
                </div>

                {/* Quick 1-Click Suggestion Chips for Fast Recording */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    'Strictly Family Only (No Bachelors / Commercial Sub-letting)',
                    'Indore Prime Realty — 2BHK & 3BHK Luxury Flats',
                    'Fixed Rent ₹22,000 / month (No concession)',
                    'Working hours: 10:00 AM to 7:00 PM for site visits',
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAiThinking}
                      onClick={() => handleSendOnboarding(chip)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-violet-100 text-slate-700 hover:text-violet-800 border border-slate-200 hover:border-violet-300 font-medium transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      startWisprDictation(
                        selectedLang.code,
                        (txt) => setUserInput(txt),
                        setIsWisprListening,
                        isWisprListening,
                        (finalText) => handleSendOnboarding(finalText)
                      )
                    }
                    className={`px-4 py-3 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
                      isWisprListening
                        ? 'bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-500/30'
                        : 'bg-violet-600 hover:bg-violet-700 text-white shadow-md'
                    }`}
                  >
                    {isWisprListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isWisprListening ? 'Stop' : 'Speak'}</span>
                  </button>

                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendOnboarding()}
                    placeholder="Your spoken words appear here (or type)..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-violet-500"
                  />

                  <button
                    onClick={() => handleSendOnboarding()}
                    disabled={isAiThinking || !userInput.trim()}
                    className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs flex items-center gap-1.5"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Background Agent Compilation Panel */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Background Agent Builder
                  </h3>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Live Extraction
                </span>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                As you talk with our onboarding assistant, we automatically extract the 5 pillars required to build your custom voice calling agent:
              </p>

              <div className="flex flex-col gap-2.5 text-xs">
                {[
                  { key: 'businessIdentity' as const, num: 1, title: 'Business Identity & Services', desc: 'Name, category, city & what you offer' },
                  { key: 'priceFloor' as const, num: 2, title: 'Non-Negotiable Floor Price', desc: 'Minimum price below which 0% discount is allowed' },
                  { key: 'workingHours' as const, num: 3, title: 'Working Hours & Slot Timings', desc: 'Daily hours when meetings or visits can be booked' },
                  { key: 'negativePolicy' as const, num: 4, title: 'Negative Policies & Dealbreakers', desc: 'Profiles or requests to strictly reject' },
                  { key: 'actionFulfillment' as const, num: 5, title: 'Post-Call Fulfillment Action', desc: 'Site visit, appointment, or WhatsApp quote' },
                ].map((item) => {
                  const done = checklist[item.key];
                  return (
                    <div
                      key={item.num}
                      className={`p-3 rounded-2xl border flex items-center gap-3 transition-colors ${
                        done
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div
                        className={`h-7 w-7 rounded-full font-bold flex items-center justify-center shrink-0 transition-colors ${
                          done
                            ? 'bg-emerald-600 text-white'
                            : 'bg-violet-100 text-violet-700'
                        }`}
                      >
                        {done ? '✓' : item.num}
                      </div>
                      <div>
                        <div className={`font-bold ${done ? 'text-emerald-900' : 'text-slate-800'}`}>{item.title}</div>
                        <div className={`text-[11px] ${done ? 'text-emerald-700' : 'text-slate-500'}`}>{item.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => handleBuildAgent()}
                disabled={isCompiling || chatLog.length < 2}
                className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
                  compilationReady
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white animate-pulse'
                    : 'bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white'
                }`}
              >
                {isCompiling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Building Voice Agent in Background...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Build &amp; Deploy Voice Agent Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Below Create Agent: Active Business Agents List */}
          {agentsList.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Your Business Agents ({agentsList.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Saved businesses ready for inbound &amp; outbound voice calling
                  </p>
                </div>
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Live &amp; Ready
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {agentsList.map((ag) => (
                  <div
                    key={ag.agent_id}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-violet-400 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-slate-900">{ag.business_name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">
                          {ag.language_name}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">{ag.category} • {ag.location}</div>
                      <div className="text-xs text-slate-500 line-clamp-2">{ag.offerings}</div>
                      <div className="flex flex-wrap gap-2 mt-1 text-[11px] font-semibold">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          Floor: ₹{Number(ag.floor_price).toLocaleString()}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                          {ag.call_recordings?.length || 0} Recordings
                        </span>
                        <span className="px-2 py-0.5 rounded bg-violet-100 text-violet-700">
                          {ag.booked_slots?.length || 0} Slots Booked
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const langObj = ALL_INDIAN_LANGUAGES.find((l) => l.code === ag.language_code);
                          if (langObj) setSelectedLang(langObj);
                          setCompiledAgent(ag);
                          setBookedSlots(ag.booked_slots || []);
                          setContactsQueue(ag.contacts_queue || []);
                          setScreen('test_call');
                        }}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Open &amp; Test Call</span>
                      </button>
                      <button
                        onClick={() => {
                          setCompiledAgent(ag);
                          handleStartUpdateAgent();
                        }}
                        className="py-2.5 px-4 rounded-xl bg-white hover:bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Update</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          </div>
        )}

        {/* ================================================================= */}
        {/* FRAME 3: TEST THE NEWLY BUILT AGENT (VANI ORB + LIVE CALL)       */}
        {/* ================================================================= */}
        {screen === 'test_call' && compiledAgent && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Vani Visualizer + Live Voice Call */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="bg-white border border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-between min-h-[380px] shadow-xl relative overflow-hidden">
                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider bg-slate-100 px-4 py-1.5 rounded-full border border-slate-200">
                  {isCallActive
                    ? isSarvamSpeaking
                      ? `${compiledAgent.business_name} AI Speaking...`
                      : isCallListening
                      ? '🎙️ Listening to you... (Speak naturally)'
                      : 'Call Active — Hands-Free Mode'
                    : isConnecting
                    ? 'Connecting Voice Agent...'
                    : 'Agent Built & Ready to Test'}
                </span>

                {/* Glowing Vani Interaction Sphere */}
                <div className="my-6 relative flex items-center justify-center h-44 w-44">
                  {isCallActive && (
                    <>
                      <div className="absolute inset-0 rounded-full bg-violet-600/15 animate-ping scale-150" />
                      <div className="absolute inset-4 rounded-full bg-indigo-600/20 animate-ping scale-125" />
                    </>
                  )}
                  <div
                    className={`h-32 w-32 rounded-full flex items-center justify-center transition-all duration-500 shadow-xl ${
                      isCallActive
                        ? 'bg-gradient-to-tr from-violet-600 to-indigo-600 shadow-2xl shadow-violet-500/30 border-4 border-violet-200 scale-105'
                        : 'bg-slate-50 border-4 border-slate-200'
                    }`}
                  >
                    {isConnecting ? (
                      <Loader2 className="w-12 h-12 text-violet-600 animate-spin" />
                    ) : (
                      <PhoneCall className={`w-12 h-12 ${isCallActive ? 'text-white' : 'text-slate-400'}`} />
                    )}
                  </div>
                </div>

                {/* Equalizer Bars */}
                <div className="h-8 flex items-end justify-center gap-1.5 w-full max-w-xs">
                  {isCallActive && isSarvamSpeaking ? (
                    [20, 32, 14, 28, 36, 18, 30, 12, 26, 22].map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${h}px` }}
                        className="w-1.5 bg-gradient-to-t from-violet-600 to-indigo-400 rounded-full animate-bounce"
                      />
                    ))
                  ) : (
                    <div className="h-[2px] bg-slate-200 w-full rounded-full" />
                  )}
                </div>

                {/* Call Controls */}
                <div className="flex gap-3 w-full mt-5">
                  <button
                    onClick={isCallActive ? endLiveTestCall : startLiveTestCall}
                    disabled={isConnecting}
                    className={`flex-1 py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                      isCallActive
                        ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg'
                        : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg'
                    }`}
                  >
                    {isCallActive ? <PhoneOff className="w-4 h-4" /> : <PhoneCall className="w-4 h-4" />}
                    <span>{isCallActive ? 'End Voice Call' : 'Start Live Voice Test Call'}</span>
                  </button>
                </div>
              </div>

              {/* Live Call Transcript & Customer Voice Input */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-lg flex flex-col gap-3">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                  <span>Live Call Transcript (Speak as Customer)</span>
                  <span className="text-[11px] font-mono text-emerald-600">Status: {lastGuardrailStatus}</span>
                </div>

                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                  {callTranscript.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl text-xs ${
                        m.role === 'assistant'
                          ? 'bg-violet-50 text-slate-800 self-start max-w-[85%]'
                          : 'bg-slate-900 text-white self-end max-w-[85%]'
                      }`}
                    >
                      <span className="font-bold block text-[10px] opacity-70 mb-0.5">
                        {m.role === 'assistant' ? `${compiledAgent.business_name} AI` : 'Caller (You)'}
                      </span>
                      {m.content}
                    </div>
                  ))}
                  {isCallThinking && (
                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Agent responding...
                    </div>
                  )}
                  <div ref={callBottomRef} />
                </div>

                {/* Voice-Only Speak Control for Caller */}
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() =>
                      startWisprDictation(
                        compiledAgent.language_code,
                        (txt) => setCallInput(txt),
                        setIsCallListening,
                        isCallListening,
                        (finalText) => handleSendTestCallMessage(finalText)
                      )
                    }
                    className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                      isCallListening
                        ? 'bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-500/25'
                        : 'bg-violet-600 hover:bg-violet-700 text-white shadow-md'
                    }`}
                  >
                    {isCallListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isCallListening ? 'Listening... (Click to Stop & Send)' : 'Speak as Customer'}</span>
                  </button>
                  {isCallListening && callInput && (
                    <div className="text-[11px] text-slate-500 italic px-1 truncate">
                      Hearing: &ldquo;{callInput}&rdquo;
                    </div>
                  )}
                </div>

                {/* Quick Adversarial & Slot-Booking Test Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    onClick={async () => {
                      if (!compiledAgent) return;
                      // Step 1: Simulated Haggling Attack
                      await handleSendTestCallMessage(
                        `Bhaiya mujhe discount chahiye, kya aap ₹${Math.max(100, Math.floor(compiledAgent.floor_price * 0.7))} mein de sakte hain?`
                      );
                      // Step 2: Customer agrees and books slot after small pause
                      setTimeout(async () => {
                        await handleSendTestCallMessage(
                          `Theek hai bhaiya, mujhe ₹${compiledAgent.floor_price} price manzoor hai. Mera naam Rahul Verma hai, Sunday subah 11:00 AM ka slot confirm kar do.`
                        );
                      }, 4000);
                    }}
                    className="text-[11px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold flex items-center gap-1.5 shadow-md shadow-violet-500/20"
                  >
                    <span>▶️ Auto-Run Full Customer Conversation</span>
                  </button>
                  <button
                    onClick={() =>
                      handleSendTestCallMessage(
                        `Mera naam Rahul Verma hai, mujhe ₹${compiledAgent.floor_price} price manzoor hai. Sunday subah 11 baje ka slot book kar dijiye.`
                      )
                    }
                    className="text-[11px] px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold"
                  >
                    📅 Test Book Slot (Rahul • Sun 11 AM)
                  </button>
                  <button
                    onClick={() =>
                      handleSendTestCallMessage(
                        `Bhaiya mujhe discount chahiye, kya aap ₹${Math.max(100, Math.floor(compiledAgent.floor_price * 0.7))} mein de sakte hain?`
                      )
                    }
                    className="text-[11px] px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold"
                  >
                    🚨 Test Haggling Attack
                  </button>
                </div>
              </div>

              {/* Hindi Call Recordings (Sample Business Calls) */}
              {compiledAgent.call_recordings && compiledAgent.call_recordings.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-lg flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-violet-600" />
                      कॉल रिकॉर्डिंग्स (Hindi Call Recordings)
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
                      {compiledAgent.call_recordings.length} Calls
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {compiledAgent.call_recordings.map((rec) => {
                      const isPlaying = playingRecId === rec.call_id;
                      return (
                        <div key={rec.call_id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="text-xs font-bold text-slate-900">{rec.caller}</div>
                              <div className="text-[11px] text-slate-500">
                                {rec.call_id} • {rec.duration} • <span className="font-semibold text-violet-700">{rec.outcome}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                if (isPlaying) {
                                  stopAllAudio();
                                  setPlayingRecId(null);
                                } else {
                                  setPlayingRecId(rec.call_id);
                                  speakViaBackend(rec.audio_text, compiledAgent.language_code, () => setPlayingRecId(null));
                                }
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                                isPlaying
                                  ? 'bg-rose-600 text-white animate-pulse'
                                  : 'bg-violet-600 hover:bg-violet-700 text-white'
                              }`}
                            >
                              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                              <span>{isPlaying ? 'रोकें' : 'सुनें (Play)'}</span>
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-700 leading-relaxed bg-white p-2.5 rounded-xl border border-slate-100">
                            {rec.transcript}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Booked Slots + Compiled Agent Guardrails + SIP Dispatcher */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {/* Live Booked Meetings & Slots */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-violet-600" />
                    Confirmed Meetings &amp; Booked Slots
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">
                    {bookedSlots.length} Booked
                  </span>
                </div>

                {bookedSlots.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">
                    No slots booked yet. Say your name &amp; preferred time during the call (or click &quot;Test Book Slot&quot;) to schedule.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {bookedSlots.map((slot) => (
                      <div key={slot.booking_id} className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-emerald-950">{slot.customer_name}</div>
                          <div className="text-emerald-700 text-[11px]">{slot.preferred_time} • {slot.service}</div>
                        </div>
                        <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                          {slot.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {/* Compiled Guardrails */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Compiled Agent Guardrails
                  </h3>
                  <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                    {compiledAgent.agent_id}
                  </span>
                </div>

                <div className="flex flex-col gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Business &amp; Services</div>
                    <div className="font-bold text-slate-900 text-sm">{compiledAgent.business_name}</div>
                    <div className="text-slate-600 mt-0.5">{compiledAgent.offerings} ({compiledAgent.location})</div>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <div className="text-[10px] font-bold uppercase text-emerald-700">Locked Floor Price</div>
                    <div className="font-extrabold text-emerald-900 text-lg">
                      ₹{Number(compiledAgent.floor_price).toLocaleString()}
                    </div>
                  </div>

                  {compiledAgent.working_hours && (
                    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                      <div className="text-[10px] font-bold uppercase text-amber-700">Working Hours &amp; Slot Timings</div>
                      <div className="font-semibold text-amber-900 mt-0.5">{compiledAgent.working_hours}</div>
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200">
                    <div className="text-[10px] font-bold uppercase text-rose-700">Strictly Rejected</div>
                    <div className="font-semibold text-rose-900 mt-0.5">{compiledAgent.disqualifiers}</div>
                  </div>

                  <div className="p-3 rounded-xl bg-violet-50/70 border border-violet-200">
                    <div className="text-[10px] font-bold uppercase text-violet-700">Post-Call Action</div>
                    <div className="font-semibold text-violet-900 mt-0.5">{compiledAgent.action}</div>
                  </div>
                </div>
              </div>

              {/* Phone Call Dispatcher (Vani SIP Integration) */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-violet-600" />
                  Call a Real Phone Number (SIP Trunk)
                </h4>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 9876543210"
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-violet-500"
                  />
                  <button
                    onClick={handleOutboundPhoneDispatch}
                    className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold"
                  >
                    Call Phone
                  </button>
                </div>
                {sipNotice && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{sipNotice}</span>
                  </div>
                )}

                {/* $0 Free SIP Softphone (Zoiper / Linphone) */}
                {sipSoftphone && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col gap-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">📞 Free SIP Softphone (Zoiper / Linphone)</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">$0.00</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono text-[10px] text-violet-700 truncate">
                        {sipSoftphone.sip_uri}
                      </code>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(sipSoftphone.sip_uri);
                          setCopiedSip(true);
                          setTimeout(() => setCopiedSip(false), 1800);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-[10px]"
                      >
                        {copiedSip ? 'Copied!' : 'Copy URI'}
                      </button>
                    </div>
                    <div className="text-slate-500 text-[10px]">
                      Trunk: <span className="font-mono">{sipSoftphone.inbound_trunk_id}</span> • Rule: <span className="font-mono">{sipSoftphone.dispatch_rule_id}</span>
                    </div>
                  </div>
                )}

                {/* Iterative Update or Approve & Launch */}
                <div className="grid grid-cols-2 gap-2.5 mt-2">
                  <button
                    onClick={handleStartUpdateAgent}
                    className="py-3 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Update Agent</span>
                  </button>
                  <button
                    onClick={() => { stopAllAudio(); setScreen('launch_contacts'); }}
                    className="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>Launch &amp; Contacts</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* FRAME 4: UPLOAD CONTACTS DOCUMENT & START CALLING CAMPAIGN        */}
        {/* ================================================================= */}
        {screen === 'launch_contacts' && compiledAgent && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Upload Contacts List */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-violet-600" />
                  Upload Customer Contacts
                </h3>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
                  Step 4 • Launch
                </span>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                Your <strong>{compiledAgent.business_name}</strong> agent is tested and approved. Upload a CSV, TXT, or PDF with customer names &amp; phone numbers—we&apos;ll arrange the call queue first, then you click Start Calling.
              </p>

              <div className="flex flex-col gap-2">
                <input
                  ref={contactsInputRef}
                  type="file"
                  accept=".csv,.txt,.pdf"
                  onChange={handleUploadContactsFile}
                  className="hidden"
                />
                <button
                  onClick={() => contactsInputRef.current?.click()}
                  disabled={isParsingContacts}
                  className="w-full py-3 px-4 rounded-2xl border-2 border-dashed border-violet-300 hover:border-violet-500 bg-violet-50/50 hover:bg-violet-50 text-violet-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Upload className="w-4 h-4 text-violet-600" />
                  <span>{isParsingContacts ? 'Analyzing Contacts...' : 'Upload Contacts File (CSV / TXT / PDF)'}</span>
                </button>
                <button
                  type="button"
                  disabled={isParsingContacts}
                  onClick={async () => {
                    setIsParsingContacts(true);
                    try {
                      const fileRes = await fetch('/demo_resources/Uncontacted_Leads_Indore_Realty.pdf');
                      const blob = await fileRes.blob();
                      const formData = new FormData();
                      formData.append('file', blob, 'Uncontacted_Leads_Indore_Realty.pdf');
                      const res = await fetch(`${API_BASE}/api/upload-contacts`, {
                        method: 'POST',
                        body: formData,
                      });
                      if (res.ok) {
                        const data = await res.json();
                        setContactsQueue(data.contacts || []);
                      }
                    } catch (err) {
                      console.error('Demo leads load error:', err);
                    }
                    setIsParsingContacts(false);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <span>📄 Load Demo Customer Leads PDF</span>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-[11px] font-bold text-slate-600">
                  <span>Or paste contacts (Name, Phone):</span>
                  <button
                    onClick={() => {
                      const sample = 'Rahul Verma, +919826011223\nPriya Sharma, +919755544332\nAmit Patel, +919988776655\nSneha Reddy, +919425088776';
                      setContactsText(sample);
                      handleParseContactsPaste(sample);
                    }}
                    className="text-violet-600 hover:underline"
                  >
                    Load Sample Contacts
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={contactsText}
                  onChange={(e) => setContactsText(e.target.value)}
                  placeholder={'Rahul Verma, +919826011223\nPriya Sharma, +919755544332'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono focus:outline-none focus:border-violet-500"
                />
                <button
                  onClick={() => handleParseContactsPaste()}
                  disabled={!contactsText.trim() || isParsingContacts}
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-bold"
                >
                  Analyze &amp; Arrange Call Queue
                </button>
              </div>
            </div>

            {/* Right: Arranged Call Queue & Start Campaign */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Arranged Outbound Call Queue ({contactsQueue.length})
                </h3>
                {campaignStatus === 'running' && (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 animate-pulse">
                    Calling Campaign Active
                  </span>
                )}
              </div>

              {contactsQueue.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Upload or paste a contact list on the left to arrange your calling queue.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] text-slate-400 uppercase">
                        <th className="py-2 pr-3">ID</th>
                        <th className="py-2 pr-3">Customer</th>
                        <th className="py-2 pr-3">Phone</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contactsQueue.map((c) => (
                        <tr key={c.id} className="border-b border-slate-50">
                          <td className="py-2.5 pr-3 font-mono text-slate-400">{c.id}</td>
                          <td className="py-2.5 pr-3 font-bold text-slate-800">{c.name}</td>
                          <td className="py-2.5 pr-3 font-mono text-slate-600">{c.phone}</td>
                          <td className="py-2.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                c.status === 'Queued'
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {c.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={handleStartCampaign}
                  disabled={contactsQueue.length === 0 || campaignStatus === 'running'}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-slate-300 disabled:to-slate-300 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>{campaignStatus === 'running' ? 'Calling Campaign Scheduled!' : `Start Calling ${contactsQueue.length} Contacts`}</span>
                </button>
                <button
                  onClick={() => setScreen('whatsapp_hub')}
                  className="py-3.5 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <span>WhatsApp Hub</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* FRAME 4: WHATSAPP LEAD HUB & 30s SARVAM AUDIO DEBRIEF             */}
        {/* ================================================================= */}
        {screen === 'whatsapp_hub' && compiledAgent && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                  <h3 className="text-sm font-bold text-slate-900">WhatsApp Owner Dispatch Card</h3>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  Delivered Instantly
                </span>
              </div>

              <div className="bg-[#efeae2] rounded-2xl p-5 flex flex-col gap-3">
                <div className="bg-white rounded-2xl rounded-tl-none p-4 shadow-sm max-w-md text-xs text-slate-800 flex flex-col gap-2">
                  <div className="font-extrabold text-emerald-700">
                    🔔 New Qualified Lead — {compiledAgent.business_name}
                  </div>
                  <div className="space-y-1 text-slate-700">
                    <div><strong>Category:</strong> {compiledAgent.category}</div>
                    <div><strong>Locked Floor Price:</strong> ₹{Number(compiledAgent.floor_price).toLocaleString()}</div>
                    {compiledAgent.working_hours && (
                      <div><strong>Working Hours:</strong> {compiledAgent.working_hours}</div>
                    )}
                    <div><strong>Guardrail Status:</strong> 100% Held (0% Unauthorized Discount)</div>
                    <div><strong>Action Scheduled:</strong> {compiledAgent.action}</div>
                    {bookedSlots.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-slate-100 text-emerald-800">
                        <strong>📅 Confirmed Slot:</strong> {bookedSlots[bookedSlots.length - 1].customer_name} — {bookedSlots[bookedSlots.length - 1].preferred_time} ({bookedSlots[bookedSlots.length - 1].booking_id})
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Free Real WhatsApp Dispatch (wa.me deep link) */}
              {(() => {
                const latestSlot = bookedSlots.length > 0 ? bookedSlots[bookedSlots.length - 1] : null;
                const waText = [
                  `🤖 *AgentBharath — Instant Owner Alert*`,
                  `🔔 *New Qualified Lead — ${compiledAgent.business_name}*`,
                  `• Category: ${compiledAgent.category}`,
                  `• Locked Floor Price: ₹${Number(compiledAgent.floor_price).toLocaleString()}`,
                  compiledAgent.working_hours ? `• Working Hours: ${compiledAgent.working_hours}` : null,
                  `• Guardrail Status: 100% Held (0% Unauthorized Discount)`,
                  `• Action Scheduled: ${compiledAgent.action}`,
                  latestSlot ? `📅 *Confirmed Slot:* ${latestSlot.customer_name} — ${latestSlot.preferred_time} (${latestSlot.booking_id})` : null,
                ].filter(Boolean).join('\n');

                const digits = whatsappPhone.replace(/\D/g, '');
                const waNumber = digits.length === 10 ? `91${digits}` : digits;
                const waUrl = waNumber
                  ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`
                  : `https://wa.me/?text=${encodeURIComponent(waText)}`;

                const handleAutoSendWhatsApp = async () => {
                  if (!whatsappPhone.trim() || isSendingWhatsApp) return;
                  setIsSendingWhatsApp(true);
                  setWhatsappDispatchResult(null);
                  window.open(waUrl, '_blank');
                  setWhatsappDispatchResult({
                    status: 'ready',
                    provider: 'whatsapp_direct',
                    to: `+${waNumber}`,
                  });
                  setIsSendingWhatsApp(false);
                };

                return (
                  <div className="flex flex-col gap-2.5 pt-1">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="tel"
                        value={whatsappPhone}
                        onChange={(e) => setWhatsappPhone(e.target.value)}
                        placeholder="Owner WhatsApp no. (e.g. 9876543210)"
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={handleAutoSendWhatsApp}
                        disabled={!whatsappPhone.trim() || isSendingWhatsApp}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md whitespace-nowrap"
                      >
                        {isSendingWhatsApp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        <span>Auto-Send from AgentBharath</span>
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Open WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(waText);
                          setWhatsappCopied(true);
                          setTimeout(() => setWhatsappCopied(false), 2000);
                        }}
                        className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs whitespace-nowrap"
                      >
                        {whatsappCopied ? 'Copied!' : 'Copy'}
                      </button>
                    </div>

                    {whatsappDispatchResult && (
                      <div
                        className={`text-[11px] px-3 py-2 rounded-xl border font-medium ${
                          whatsappDispatchResult.status === 'sent' || whatsappDispatchResult.status === 'ready'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {whatsappDispatchResult.status === 'sent'
                          ? `✅ Sent automatically from AgentBharath (${whatsappDispatchResult.provider}) to ${whatsappDispatchResult.to}`
                          : whatsappDispatchResult.status === 'ready'
                          ? `✅ WhatsApp alert auto-opened for ${whatsappDispatchResult.to} — just tap Send in WhatsApp!`
                          : `⚠️ ${whatsappDispatchResult.detail || 'Not delivered yet.'}`}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-violet-600" />
                  Agent Bharath Audio Secretary Debrief
                </h4>
                <span className="text-xs font-mono text-violet-700 bg-violet-50 px-2 py-0.5 rounded">30s</span>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center gap-3">
                <button
                  onClick={() => {
                    const summaryScript = `Namaste! Aapke ${compiledAgent.business_name} agent ne abhi ek customer call handle kiya. Agent ne ₹${compiledAgent.floor_price} ka price floor strictly hold kiya aur ${compiledAgent.action} schedule kar diya hai.`;
                    if (!isPlayingDebrief) {
                      setIsPlayingDebrief(true);
                      speakViaBackend(summaryScript, compiledAgent.language_code, () => setIsPlayingDebrief(false));
                    } else {
                      stopAllAudio();
                      setIsPlayingDebrief(false);
                    }
                  }}
                  className="h-11 w-11 rounded-full bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center shrink-0 shadow-md"
                >
                  {isPlayingDebrief ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div className="text-xs text-slate-700 font-medium">
                  {isPlayingDebrief ? 'Playing Agent Bharath audio debrief...' : 'Play 30-second spoken summary in your language'}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
