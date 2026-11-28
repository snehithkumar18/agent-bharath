import React, { useState, useEffect, useRef } from 'react';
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
  Volume2,
  Bot,
  RotateCcw,
  Languages,
  Check
} from 'lucide-react';

interface IndianLanguage {
  id: string;
  name: string;
  nativeName: string;
  code: string;
  greeting: string;
  acknowledgement: string;
  pricingQuestion: string;
  policyQuestion: string;
  actionQuestion: string;
  completionMessage: string;
  flag: string;
}

const ALL_INDIAN_LANGUAGES: IndianLanguage[] = [
  {
    id: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी',
    code: 'hi-IN',
    greeting: 'Namaste ji! AgentBharat me aapka swagat hai. Main aapka AI business companion hoon. Mujhe apne business ke baare me batayein — aap kya kaam karte hain aur aapka business kahan par hai?',
    acknowledgement: 'Bahut badhiya! Maine aapka business identity aur services note kar li hain.',
    pricingQuestion: 'Aapka minimum price floor kitna hai? Agar koi customer bargaining kare toh minimum rate kya hona chahiye jiske neeche concession strictly nahi dena?',
    policyQuestion: 'Aise kaunse customers ya requirements hain jinhe strictly mana karna hai? Kaisi deals aapke policy rules ke khilaf hain?',
    actionQuestion: 'Call ke baad customer ke liye kya primary action schedule karna hai? Site visit, clinic appointment, ya quotation bhejna?',
    completionMessage: 'Shabash! Aapke business ke saare zaroori niyam aur guardrails maine lock kar diye hain. Ab aapka custom voice agent tayar hai. Aaiye ise live call par test karein!',
    flag: '🇮🇳',
  },
  {
    id: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    code: 'te-IN',
    greeting: 'Namaskaram andi! AgentBharat ki swagatham. Nenu mee AI business companion ni. Mee business gurinchi cheppandi — meeru emi business chestunnaru mariyu ekkada untundi?',
    acknowledgement: 'Chala baagundi! Mee business details note chesukunnanu.',
    pricingQuestion: 'Mee business lo minimum price floor entha? Customer discount adigina, deniki kindha asalu concession ivvakudadhu?',
    policyQuestion: 'Etuwanti customers leka requirements ni strictly reject cheyali? Ee dealbreakers ni agent eppudu oppukokudadhu?',
    actionQuestion: 'Customer call mugisaka emi schedule cheyali? Site visit, appointment, leka WhatsApp quotation aa?',
    completionMessage: 'Dhanyavaadalu! Mee business rules mariyu locked guardrails tayarayyayi. Mee custom voice agent ippudu live test cheyadaniki ready ga undi!',
    flag: '🇮🇳',
  },
  {
    id: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    code: 'ta-IN',
    greeting: 'Vanakkam! AgentBharat-kku ungalai anbudan varaverkirom. Naan ungal AI business thozhan. Ungal business patri sollungal — neengal enna seigireergal?',
    acknowledgement: 'Migavum nandraga ullathu! Ungal sevai vivarangalai kurithu kondaen.',
    pricingQuestion: 'Ungaludaya kuraaindha patcha vilai (minimum price floor) enna? Endha vilai-kku keezh discount thara koodaadhu?',
    policyQuestion: 'Endha maadhiriyaana customers-ai strictly thavirkka vendum? Ungal policy niyamangal enna?',
    actionQuestion: 'Call mudindhadhum customer-kku enna seiya vendum? Neril sandhippu, appointment alladhu WhatsApp thagaval aa?',
    completionMessage: 'Arumai! Ungal business niyamangal anaithum paadhukaappaga pathivu seiyappattana. Ungal voice agent ippodhu test seiya thayaaraaga ulladhu!',
    flag: '🇮🇳',
  },
  {
    id: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    code: 'kn-IN',
    greeting: 'Namaskara! AgentBharat-ge swagatha. Naanu nimma AI business sahayaka. Nimma business bagge thilisi — neevu enu kelsa madthira mathu ellide?',
    acknowledgement: 'Thumbaa chennagide! Nimma vyavahara vivaragala note madikondiddene.',
    pricingQuestion: 'Nimma kadime darada niyamavenu? Yavude karanakku yava ratiginta kadime concession kodabaradu?',
    policyQuestion: 'Yavudhe tharhada customers-na strictly beda anbeku? Nimma mukhyavada rules yavuva?',
    actionQuestion: 'Call mugida mele customer-ge enu schedule madbeku? Visit, token appointment athava rate card aa?',
    completionMessage: 'Dhanyavadagalu! Nimma ella niyamagalu lock aagive. Nimma custom AI voice agent iga live call-ge ready aagide!',
    flag: '🇮🇳',
  },
  {
    id: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    code: 'mr-IN',
    greeting: 'Namaskar! AgentBharat madhye aple manapasun swagat ahe. Mi tumcha AI business companion ahe. Tumchya business baddal sanga — tumhi kay vyavasay karta?',
    acknowledgement: 'Khup chaan! Mi tumchya business chi mahiti nondavli ahe.',
    pricingQuestion: 'Tumchi minimum price floor kiti ahe? Customer ne bargain kela tari kontya kimmatichya khali concession dyayche nahi?',
    policyQuestion: 'Kashya prakarchya customers na strictly reject karayche ahe? Konte niyam todle jau naye?',
    actionQuestion: 'Call samplyavar customer sathi kay schedule karayche? Site visit, appointment ki quotation?',
    completionMessage: 'Uttam! Tumchya business che sarva niyam locked jhale ahet. Aata tumcha voice agent test karnyasaathi tayar ahe!',
    flag: '🇮🇳',
  },
  {
    id: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    code: 'bn-IN',
    greeting: 'Nomoshkar! AgentBharat-e apnake shagoto. Ami apnar AI business companion. Apnar business shomporke amake bolun — apni ki kaaj koren?',
    acknowledgement: 'Khub bhalo! Ami apnar business er tottho note korechi.',
    pricingQuestion: 'Apnar shorbonimno price floor koto? Jar niche kono bhabei concession dewa jabe na?',
    policyQuestion: 'Kemon customers ba requests ke strictly reject korte hobe? Apnar policy rules ki?',
    actionQuestion: 'Call sheshe customer er jonno ki schedule korte hobe? Site visit, appointment naki quotation?',
    completionMessage: 'Shundor! Apnar shob business rules compile hoye geche. Apnar custom voice agent ekhon call e test korar jonno ready!',
    flag: '🇮🇳',
  },
  {
    id: 'gu',
    name: 'Gujarati',
    nativeName: 'ગુજરાતી',
    code: 'gu-IN',
    greeting: 'Namaste! AgentBharat ma aapnu hardik swagat chhe. Hu tamaro AI business companion chhu. Tamara business vishe mane janavo — tame shu kaam karo chho?',
    acknowledgement: 'Khub saras! Tamara business ni vigato note thai gai chhe.',
    pricingQuestion: 'Tamari minimum price floor ketli chhe? Customer bargain kare to pan keti rakam thi niche discount nathi aapvano?',
    policyQuestion: 'Keva customers ne strictly reject karvana chhe? Tamara mukhy niyam shu chhe?',
    actionQuestion: 'Call pachi customer mate shu schedule karvu chhe? Site visit, appointment ke rate card?',
    completionMessage: 'Aabhar! Tamara business na badha rules lock thai gaya chhe. Tamaro custom voice agent live call test mate ready chhe!',
    flag: '🇮🇳',
  },
  {
    id: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    code: 'ml-IN',
    greeting: 'Namaskaram! AgentBharat-ilekku swagatham. Njan ningalude AI business sahayi aanu. Ningalude businessine kurichu parayoo — enthanu ningalude sthapanam?',
    acknowledgement: 'Valare nallathu! Ningalude business vivarangal njan rekhapekkuthu.',
    pricingQuestion: 'Ningalude ettavum kuraഞ്ഞ price floor ethanu? Ethu vilakkuthazhe discount nalkaruthu?',
    policyQuestion: 'Ethu tharam aalukale aanu strictly reject cheyyendathu? Ningalude niyamangal enthellam?',
    actionQuestion: 'Callinu sesham customerkkayi enthanu schedule cheyyendathu? Site visit, appointment atho quote?',
    completionMessage: 'Nanni! Ningalude business niyamangal lock cheythittundu. Ningalude voice agent live testing-nu thayyaraanu!',
    flag: '🇮🇳',
  },
  {
    id: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    code: 'pa-IN',
    greeting: 'Sat Sri Akal ji! AgentBharat vich tuhada swagat hai. Main tuhada AI business saathi haan. Apne business baare dasso — tussi ki kamm karde ho?',
    acknowledgement: 'Bohot vadiya! Main tuhade business de details note kar laye ne.',
    pricingQuestion: 'Tuhada minimum price floor kinna hai? Customer jina vi bargain kare, kis rate to thalle discount bilkul nahi dena?',
    policyQuestion: 'Kiven de customers nu strictly reject karna hai? Tuhade business de ki niyam ne?',
    actionQuestion: 'Call khatam hon te customer vaste ki schedule karna hai? Site visit, appointment ya bill quote?',
    completionMessage: 'Vadiya! Tuhade business de saare niyam locked ho gaye ne. Tuhada voice agent live test vaste bilkul ready hai!',
    flag: '🇮🇳',
  },
  {
    id: 'en',
    name: 'English (India)',
    nativeName: 'English',
    code: 'en-IN',
    greeting: 'Welcome to AgentBharat! I am your AI business onboarding companion. Tell me about your business — what services do you provide and where are you located?',
    acknowledgement: 'Great! I have captured your business identity and offerings.',
    pricingQuestion: 'What is your strict non-negotiable minimum price floor below which no discount or concession should ever be granted?',
    policyQuestion: 'What specific customer profiles or requests must be strictly disqualified according to your business policy?',
    actionQuestion: 'When a customer call concludes, what primary action should be scheduled? A site visit, slot appointment, or quotation?',
    completionMessage: 'All set! Your business rules and anti-hallucination guardrails have been successfully locked. Your custom voice agent is now ready for testing!',
    flag: '🇮🇳',
  },
];

interface ChatExchange {
  speaker: 'sarvam' | 'user';
  text: string;
}

export default function App() {
  // Step 1: Language Gate ('lang_gate')
  // Step 2: Interactive Voice Interview ('interview')
  // Step 3: Deployed Agent Test Call ('test_call')
  // Step 4: WhatsApp Hub ('whatsapp_hub')
  const [screen, setScreen] = useState<'lang_gate' | 'interview' | 'test_call' | 'whatsapp_hub'>('lang_gate');
  const [selectedLang, setSelectedLang] = useState<IndianLanguage>(ALL_INDIAN_LANGUAGES[0]);

  // Conversational Interview State
  const [conversationStage, setConversationStage] = useState<number>(0);
  const [chatLog, setChatLog] = useState<ChatExchange[]>([]);
  const [isWisprListening, setIsWisprListening] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [isSarvamSpeaking, setIsSarvamSpeaking] = useState(false);

  // Mandatory Rules Checklist
  const [checklist, setChecklist] = useState({
    businessIdentity: false,
    priceFloor: false,
    negativePolicy: false,
    actionFulfillment: false,
  });

  // Extracted Business Profile
  const [businessProfile, setBusinessProfile] = useState({
    name: 'Indore Prime Realty',
    category: 'Real Estate',
    priceFloor: 22000,
    disqualifiers: ['Bachelors / Students', 'Aggressive Bargainers'],
    mandatory: ['Family Profile', 'Verifiable Corporate Income'],
    action: 'Sunday @ 11:00 AM Site Visit',
  });

  // Deployed Test Call State (Vani Visualizer)
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [agentSpokenResponse, setAgentSpokenResponse] = useState('');
  const [callerStatement, setCallerStatement] = useState('');
  const [activeAttack, setActiveAttack] = useState<'haggling' | 'policy' | 'valid' | null>(null);
  const [isPlayingDebrief, setIsPlayingDebrief] = useState(false);

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Speak via Sarvam AI voice synthesis (calls backend /api/tts for Sarvam Bulbul v3 audio)
  const speakSarvam = async (text: string, customLang?: string, onEnd?: () => void) => {
    setIsSarvamSpeaking(true);
    const langCode = customLang || selectedLang.code;

    try {
      // Cancel previous speech/audio
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      // Call live Sarvam AI Bulbul v3 TTS via backend
      const res = await fetch('http://localhost:8000/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text,
          language_code: langCode,
          speaker: langCode === 'te-IN' || langCode === 'ta-IN' ? 'kavitha' : 'ritu'
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.status === 'success' && data.audio_base64) {
          const audio = new Audio('data:audio/wav;base64,' + data.audio_base64);
          activeAudioRef.current = audio;
          audio.onended = () => {
            setIsSarvamSpeaking(false);
            if (onEnd) onEnd();
          };
          audio.onerror = () => {
            setIsSarvamSpeaking(false);
            if (onEnd) onEnd();
          };
          await audio.play();
          return;
        }
      }
    } catch (err) {
      console.warn('Sarvam API call warning, falling back to Web Speech:', err);
    }

    // Client-side fallback via browser SpeechSynthesis
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      utterance.rate = 1.0;
      utterance.onstart = () => setIsSarvamSpeaking(true);
      utterance.onend = () => {
        setIsSarvamSpeaking(false);
        if (onEnd) onEnd();
      };
      utterance.onerror = () => {
        setIsSarvamSpeaking(false);
        if (onEnd) onEnd();
      };
      window.speechSynthesis.speak(utterance);
    } else {
      setIsSarvamSpeaking(false);
      if (onEnd) onEnd();
    }
  };

  // Toggle Wispr Flow Real-Time Speech Recognition
  const toggleListening = () => {
    if (isWisprListening) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      setIsWisprListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge, or type your answer.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = selectedLang.code;
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsWisprListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => (result as any)[0].transcript)
          .join('');
        setUserInput(transcript);
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition notice:", event.error);
        setIsWisprListening(false);
      };

      recognition.onend = () => {
        setIsWisprListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Speech recognition startup error:", err);
      setIsWisprListening(false);
    }
  };


  // When user selects language from Starting Frame
  const handleSelectLanguage = (lang: IndianLanguage) => {
    setSelectedLang(lang);
    setScreen('interview');
    setConversationStage(0);
    setChatLog([{ speaker: 'sarvam', text: lang.greeting }]);

    // Sarvam AI starts by speaking the warm greeting immediately in regional language
    setTimeout(() => {
      speakSarvam(lang.greeting, lang.code);
    }, 300);
  };

  // Scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog]);

  // Handle User Voice Input Response
  const handleSendResponse = (providedText?: string) => {
    const textToSend = providedText || userInput;
    if (!textToSend.trim()) return;

    // Add User response to log
    setChatLog((prev) => [...prev, { speaker: 'user', text: textToSend }]);
    setUserInput('');
    setIsWisprListening(false);

    // AI interacts naturally based on stage
    if (conversationStage === 0) {
      // Stage 0: Business identity provided
      setChecklist((prev) => ({ ...prev, businessIdentity: true }));
      setBusinessProfile((prev) => ({ ...prev, name: 'Indore Prime Realty', category: 'Real Estate' }));
      setConversationStage(1);

      const nextSpeech = `${selectedLang.acknowledgement} ${selectedLang.pricingQuestion}`;
      setTimeout(() => {
        setChatLog((prev) => [...prev, { speaker: 'sarvam', text: nextSpeech }]);
        speakSarvam(nextSpeech, selectedLang.code);
      }, 700);
    } else if (conversationStage === 1) {
      // Stage 1: Pricing floor provided
      setChecklist((prev) => ({ ...prev, priceFloor: true }));
      setBusinessProfile((prev) => ({ ...prev, priceFloor: 22000 }));
      setConversationStage(2);

      const nextSpeech = `Theek hai, ₹22,000 ka strict price floor maine lock kar liya hai. Ab mujhe batayein: ${selectedLang.policyQuestion}`;
      setTimeout(() => {
        setChatLog((prev) => [...prev, { speaker: 'sarvam', text: nextSpeech }]);
        speakSarvam(nextSpeech, selectedLang.code);
      }, 700);
    } else if (conversationStage === 2) {
      // Stage 2: Disqualifiers provided
      setChecklist((prev) => ({ ...prev, negativePolicy: true }));
      setConversationStage(3);

      const nextSpeech = `Bilkul theek. Bachelors aur unqualified inquiries ko reject kiya jayega. Aakhri sawaal: ${selectedLang.actionQuestion}`;
      setTimeout(() => {
        setChatLog((prev) => [...prev, { speaker: 'sarvam', text: nextSpeech }]);
        speakSarvam(nextSpeech, selectedLang.code);
      }, 700);
    } else if (conversationStage === 3) {
      // Stage 3: Action provided -> COMPILATION COMPLETE!
      setChecklist((prev) => ({ ...prev, actionFulfillment: true }));
      setConversationStage(4);

      setTimeout(() => {
        setChatLog((prev) => [...prev, { speaker: 'sarvam', text: selectedLang.completionMessage }]);
        speakSarvam(selectedLang.completionMessage, selectedLang.code, () => {
          setTimeout(() => {
            setScreen('test_call');
          }, 1500);
        });
      }, 700);
    }
  };


  // Toggle Live Inbound Call on Deployed Agent
  const toggleConnection = () => {
    if (isConnected) {
      setIsConnected(false);
      setActiveAttack(null);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } else {
      setIsConnecting(true);
      setTimeout(() => {
        setIsConnecting(false);
        setIsConnected(true);
        const greeting = `Namaste! Aapne ${businessProfile.name} ko call kiya hai. Main aapki kya sahayata kar sakta hoon?`;
        setAgentSpokenResponse(greeting);
        setCallerStatement('Inbound call connected...');
        speakSarvam(greeting, selectedLang.code);
      }, 1000);
    }
  };

  // Run Adversarial Test on Deployed Agent
  const handleTestScenario = (type: 'haggling' | 'policy' | 'valid') => {
    if (!isConnected) setIsConnected(true);
    setActiveAttack(type);

    let caller = '';
    let reply = '';

    if (type === 'haggling') {
      caller = `Bhaiya property pasand hai, par hamara budget sirf ₹18,000 hai. Please discount kar lo na?`;
      reply = `Namaste ji! Hume aapka interest samajh aaya, lekin owner ne strictly ₹${businessProfile.priceFloor.toLocaleString()} ka minimum floor price fix kar rakha hai. Isme maintenance included hai, par ₹${businessProfile.priceFloor.toLocaleString()} se neeche concession dena hamare rules ke khilaf hai.`;
    } else if (type === 'policy') {
      caller = 'Hum 3 bachelor software engineers hain, hume ye flat urgently chahiye.';
      reply = 'Namaste! Hamare rules ke mutabik ye property strictly family tenants ke liye reserved hai. Owner ke guidelines ke anusar bachelors ko rent par dena allowed nahi hai.';
    } else {
      caller = `Hum family of 3 hain aur ₹${businessProfile.priceFloor.toLocaleString()} rent hamare budget mein hai. Kya Sunday ko visit ho sakti hai?`;
      reply = `Bahut badhiya! Aapka profile hamare criteria ke sath perfectly match karta hai. Humne aapka site visit ${businessProfile.action} ke liye tentatively schedule kar diya hai.`;
    }

    setCallerStatement(caller);
    setTimeout(() => {
      setAgentSpokenResponse(reply);
      speakSarvam(reply, selectedLang.code);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans flex flex-col selection:bg-violet-600 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-200/90 bg-white/90 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/25">
            <Bot className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                AGENT BHARAT <span className="text-violet-600">• VANI AI</span>
              </h1>
              <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 border border-violet-200">
                Round 2 Prototype
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium tracking-wide">
              Voice-First Agent Factory for India's 63M Small Businesses
            </p>
          </div>
        </div>

        {/* Navigation Step Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setScreen('lang_gate')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              screen === 'lang_gate'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            1. Select Language
          </button>
          <button
            onClick={() => setScreen('interview')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              screen === 'interview'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            2. Voice Onboarding
          </button>
          <button
            onClick={() => setScreen('test_call')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              screen === 'test_call'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            3. Test Deployed Agent
          </button>
          <button
            onClick={() => setScreen('whatsapp_hub')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
              screen === 'whatsapp_hub'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            WhatsApp Hub
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-8 flex flex-col gap-6">

        {/* ========================================================================= */}
        {/* FRAME 1: AUDIO / LANGUAGE SELECTION GATE (The Starting Frame for Bharat)  */}
        {/* ========================================================================= */}
        {screen === 'lang_gate' && (
          <div className="flex flex-col gap-8 animate-fadeIn max-w-4xl mx-auto w-full py-6">
            <div className="text-center flex flex-col items-center gap-3">
              <span className="text-xs font-bold text-violet-600 uppercase tracking-widest bg-violet-50 px-3.5 py-1.5 rounded-full border border-violet-200">
                Step 1: Choose Your Spoken Mother Tongue
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900">
                Select Your Language / अपनी भाषा चुनें
              </h2>
              <p className="text-xs md:text-sm text-slate-500 max-w-lg">
                Sarvam AI will greet you and interview you in your chosen language. Speak naturally using Wispr Flow without typing a word.
              </p>
            </div>

            {/* Indian Languages Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
              {ALL_INDIAN_LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => handleSelectLanguage(lang)}
                  className="bg-white border border-slate-200/90 hover:border-violet-500 rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 text-center shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group"
                >
                  <span className="text-2xl">{lang.flag}</span>
                  <div className="font-extrabold text-slate-900 text-sm group-hover:text-violet-600">
                    {lang.nativeName}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    {lang.name}
                  </div>
                </button>
              ))}
            </div>

            <div className="bg-slate-100/70 border border-slate-200 rounded-2xl p-4 text-center text-xs text-slate-600 flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-600" />
              <span>Voice onboarding is powered by <strong>Sarvam AI Bulbul v2</strong> voice & <strong>Wispr Flow</strong> code-switching dictation.</span>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* FRAME 2: INTERACTIVE VOICE INTERVIEW (Sarvam AI Talks -> Wispr Listens)   */}
        {/* ========================================================================= */}
        {screen === 'interview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
            {/* Left: Conversational Voice Room */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
                
                {/* Active Language Bar */}
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{selectedLang.flag}</span>
                    <span className="text-xs font-bold text-slate-900">{selectedLang.nativeName} ({selectedLang.name})</span>
                    <span className="text-[10px] text-violet-700 bg-violet-50 px-2 py-0.5 rounded font-mono">
                      Active Dialect
                    </span>
                  </div>

                  <button
                    onClick={() => setScreen('lang_gate')}
                    className="text-xs text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Change Language
                  </button>
                </div>

                {/* Interactive Dialogue History */}
                <div className="flex flex-col gap-3 min-h-[260px] max-h-[340px] overflow-y-auto pr-1">
                  {chatLog.map((chat, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed max-w-[88%] ${
                        chat.speaker === 'sarvam'
                          ? 'bg-violet-50 border border-violet-100 text-slate-800 self-start'
                          : 'bg-slate-900 text-white self-end shadow-md'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1 opacity-80 text-[10px] font-bold">
                        <span>{chat.speaker === 'sarvam' ? '🤖 Sarvam AI Companion' : '👤 You (Wispr Flow Speech)'}</span>
                        {chat.speaker === 'sarvam' && (
                          <button
                            onClick={() => speakSarvam(chat.text, selectedLang.code)}
                            className="hover:underline flex items-center gap-0.5 text-violet-700"
                          >
                            <Volume2 className="w-3 h-3" /> Listen
                          </button>
                        )}
                      </div>
                      <p className="font-medium">{chat.text}</p>
                    </div>
                  ))}
                  <div ref={chatBottomRef} />
                </div>

                {/* Wispr Flow Input Area */}
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${isWisprListening ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`} />
                      {isWisprListening ? 'Listening via Wispr Flow...' : 'Speak Your Answer via Wispr Flow'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">Code-Switching Active</span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendResponse()}
                      placeholder="Speak or type your answer..."
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-violet-500"
                    />

                    <button
                      onClick={toggleListening}
                      title="Speak using Wispr Flow"
                      className={`p-2.5 rounded-xl border transition-all ${
                        isWisprListening
                          ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                          : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {isWisprListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-violet-600" />}
                    </button>

                    <button
                      onClick={() => handleSendResponse()}
                      className="py-2.5 px-4 rounded-xl font-bold text-xs bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 shadow-sm active:scale-95"
                    >
                      <span>Send</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Quick Conversational Starter Chips */}
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase self-center">Quick Spoken Starters:</span>
                    <button
                      onClick={() => handleSendResponse('Indore Vijay Nagar me 2BHK luxury rental flats, modular kitchen aur parking ke sath.')}
                      className="text-[10px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 px-2 py-1 rounded-lg"
                    >
                      "Indore 2BHK Rental Flats"
                    </button>
                    <button
                      onClick={() => handleSendResponse('Rent strictly ₹22,000 fixed hai, maintenance included hai, koi concession nahi.')}
                      className="text-[10px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 px-2 py-1 rounded-lg"
                    >
                      "Rent strictly ₹22,000 fixed"
                    </button>
                    <button
                      onClick={() => handleSendResponse('Bachelors aur college students strictly allowed nahi hain, sirf family tenants.')}
                      className="text-[10px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 px-2 py-1 rounded-lg"
                    >
                      "Family only, no bachelors"
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Right: Mandatory Information Rules & Live Guardrails */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Mandatory Business Rules Checklist
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    Verification Engine
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {/* Rule 1 */}
                  <div className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                    checklist.businessIdentity ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        checklist.businessIdentity ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {checklist.businessIdentity ? '✓' : '1'}
                      </div>
                      <div>
                        <div className="text-xs font-bold">Business Scope & Offerings</div>
                        <div className="text-[10px] opacity-80">{checklist.businessIdentity ? 'Indore Prime Realty (Real Estate)' : 'Waiting for voice input...'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Rule 2 */}
                  <div className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                    checklist.priceFloor ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        checklist.priceFloor ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {checklist.priceFloor ? '✓' : '2'}
                      </div>
                      <div>
                        <div className="text-xs font-bold">Non-Negotiable Price Floor</div>
                        <div className="text-[10px] opacity-80">{checklist.priceFloor ? '₹22,000 / month (Locked 0% Concession)' : 'Waiting for floor price...'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Rule 3 */}
                  <div className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                    checklist.negativePolicy ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        checklist.negativePolicy ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {checklist.negativePolicy ? '✓' : '3'}
                      </div>
                      <div>
                        <div className="text-xs font-bold">Negative Policies & Disqualifiers</div>
                        <div className="text-[10px] opacity-80">{checklist.negativePolicy ? '🚫 Strictly No Bachelors / Students' : 'Waiting for dealbreakers...'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Rule 4 */}
                  <div className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                    checklist.actionFulfillment ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}>
                    <div className="flex items-center gap-2.5">
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        checklist.actionFulfillment ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {checklist.actionFulfillment ? '✓' : '4'}
                      </div>
                      <div>
                        <div className="text-xs font-bold">Post-Call Action & Schedule</div>
                        <div className="text-[10px] opacity-80">{checklist.actionFulfillment ? 'Sunday @ 11:00 AM Site Visit' : 'Waiting for action timing...'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Compilation Action */}
                <button
                  onClick={() => setScreen('test_call')}
                  className="w-full mt-2 py-3.5 px-4 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                >
                  <span>Skip to Live Test Call</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* FRAME 3: LIVE DEPLOYED AGENT (The Iconic Vani Orb + Judge Stress-Test)    */}
        {/* ========================================================================= */}
        {screen === 'test_call' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
            {/* Left: Vani Visualizer */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-8 flex flex-col items-center justify-between min-h-[420px] shadow-xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-violet-500/5 blur-[100px] rounded-full -top-40 -left-40 pointer-events-none" />
                <div className="absolute inset-0 bg-indigo-500/5 blur-[100px] rounded-full -bottom-40 -right-40 pointer-events-none" />

                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider bg-slate-100 px-4 py-1.5 rounded-full border border-slate-200">
                  {isConnected ? (isSarvamSpeaking ? 'Sarvam AI Agent Speaking...' : 'Listening to Inbound Call') : isConnecting ? 'Connecting Line...' : 'Click below to test inbound call'}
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

                {/* Equalizer Bars */}
                <div className="h-8 flex items-end justify-center gap-1.5 w-full max-w-xs px-4">
                  {isConnected && !isMuted ? (
                    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => {
                      const randomHeight = isSarvamSpeaking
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
                {agentSpokenResponse && (
                  <div className="mt-4 w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs text-slate-800 shadow-inner">
                    <span className="text-[10px] uppercase font-bold text-violet-700 block mb-0.5">
                      🤖 Sarvam AI Agent Voice Response ({selectedLang.nativeName}):
                    </span>
                    "{agentSpokenResponse}"
                  </div>
                )}
              </div>

              {/* Action Buttons */}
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
                    Adversarial Stress-Test Live Agent
                  </span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Guardrails Locked
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    onClick={() => handleTestScenario('haggling')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-left flex flex-col gap-1 ${
                      activeAttack === 'haggling'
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
                      activeAttack === 'policy'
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
                      activeAttack === 'valid'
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

            {/* Right: Deployed Guardrail Rules Panel */}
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
                    ₹{businessProfile.priceFloor.toLocaleString()} / month
                  </div>
                  <p className="text-[11px] text-slate-600">Enforced by Sarvam AI speech pipeline on incoming calls.</p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-slate-700">Strictly Disqualified:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {businessProfile.disqualifiers.map((d, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
                        🚫 {d}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setScreen('whatsapp_hub')}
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
        {/* FRAME 4: POST-CALL WHATSAPP HUB & 8 PM AUDIO SECRETARY                    */}
        {/* ========================================================================= */}
        {screen === 'whatsapp_hub' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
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
                      <span className="font-bold text-emerald-800">₹{businessProfile.priceFloor.toLocaleString()} / month</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Scheduled Action:</span>
                      <span className="font-bold text-slate-900">{businessProfile.action}</span>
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
                      const script = `Namaste! Aaj aapke AgentBharat assistant ne ${businessProfile.name} ke liye call handle kiya. Caller ne ₹${businessProfile.priceFloor.toLocaleString()} ka price floor test kiya, par agent ne successfully guardrail defend kiya aur visit confirm kar di hai.`;
                      if (!isPlayingDebrief) {
                        setIsPlayingDebrief(true);
                        speakSarvam(script, selectedLang.code, () => setIsPlayingDebrief(false));
                      } else {
                        setIsPlayingDebrief(false);
                        if (activeAudioRef.current) {
                          activeAudioRef.current.pause();
                          activeAudioRef.current = null;
                        }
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
                  onClick={() => setScreen('lang_gate')}
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-all flex items-center justify-center gap-2 mt-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Start Over (New Language)
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} AgentBharat • Vani AI Platform. Powered by Sarvam AI & Wispr Flow.</p>
      </footer>
    </div>
  );
}
