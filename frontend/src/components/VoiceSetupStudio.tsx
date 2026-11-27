import React, { useState } from 'react';
import { Mic, MicOff, Sparkles, Shield, AlertTriangle, CheckCircle2, Lock, ArrowRight, Building2, Stethoscope, GraduationCap, Wrench } from 'lucide-react';
import { FourPillarSchema } from '../types';

interface VoiceSetupStudioProps {
  currentSchema: FourPillarSchema | null;
  setCurrentSchema: (schema: FourPillarSchema) => void;
  onDeploy: () => void;
}

const PRESET_OPTIONS = [
  {
    id: 'real_estate',
    name: 'Real Estate Broker',
    desc: '2BHK Rental in Vijay Nagar',
    icon: Building2,
    defaultVoiceText: 'Indore Vijay Nagar mein 2BHK flat hai. Rent strictly ₹22,000 fixed hai, maintenance included hai, family only chahiye bachelors strictly allowed nahi hain. Visit Sunday subah 11 baje schedule kar sakte hain.',
    schema: {
      business_name: 'Indore Prime Realty',
      category: 'Real Estate',
      language_primary: 'Hinglish',
      offerings: ['2BHK Luxury Apartment in Vijay Nagar', 'Modular Kitchen', 'Dedicated Covered Parking'],
      pricing_guardrail: {
        floor_price: 22000,
        currency: 'INR',
        strict_non_negotiable: true,
        notes: 'Maintenance included. Strictly 2 months deposit required.',
      },
      qualification_rules: {
        mandatory_criteria: ['Family profile', 'Verifiable employment', 'Ready to move in within 30 days'],
        disqualified_profiles: ['Bachelors / Students', 'Commercial subletting', 'Aggressive bargainers'],
      },
      fulfillment_action: 'schedule_visit',
      contact_phone: '+91 98260 55441',
      created_via: 'Wispr Flow Voice Dictation',
    },
  },
  {
    id: 'dental_clinic',
    name: 'Dental Clinic',
    desc: 'OPD & Treatment Appointments',
    icon: Stethoscope,
    defaultVoiceText: 'Dr. Verma Dental Clinic ke liye agent chahiye. Consultation fee ₹500 fixed hai koi free advice phone pe nahi di jayegi. Sirf prior appointment wale patients ko token milega.',
    schema: {
      business_name: 'Dr. Verma Dental & Implant Centre',
      category: 'Healthcare',
      language_primary: 'Hindi / English',
      offerings: ['Root Canal Treatment', 'Teeth Whitening', 'Orthodontic Aligners', 'General Consultation'],
      pricing_guardrail: {
        floor_price: 500,
        currency: 'INR',
        strict_non_negotiable: true,
        notes: 'Consultation fee non-waivable. Clinical exam mandatory.',
      },
      qualification_rules: {
        mandatory_criteria: ['Prior slot reservation', 'Aadhar / Patient ID'],
        disqualified_profiles: ['Free phone prescription seekers', 'Walk-ins without registration'],
      },
      fulfillment_action: 'book_slot',
      contact_phone: '+91 97555 12345',
      created_via: 'Wispr Flow Voice Dictation',
    },
  },
  {
    id: 'coaching_center',
    name: 'Coaching Center',
    desc: 'Class 10-12 JEE Foundation',
    icon: GraduationCap,
    defaultVoiceText: 'Lakshya Academy JEE coaching. Monthly fee ₹3,500 fixed hai per student. 75% marks compulsory hain previous exams mein. Free demo class pass WhatsApp par bhej do.',
    schema: {
      business_name: 'Lakshya JEE & NEET Academy',
      category: 'Education',
      language_primary: 'Hinglish / Telugu',
      offerings: ['Class 10 CBSE Foundation', 'Class 11-12 JEE Batch', 'Daily Practice Problems'],
      pricing_guardrail: {
        floor_price: 3500,
        currency: 'INR',
        strict_non_negotiable: true,
        notes: 'Per-month fee. Maximum 10% discount on annual upfront.',
      },
      qualification_rules: {
        mandatory_criteria: ['Minimum 75% previous marks', 'Parent attendance for orientation'],
        disqualified_profiles: ['Non-serious students without parental consent'],
      },
      fulfillment_action: 'dispatch_quote',
      contact_phone: '+91 99887 76655',
      created_via: 'Wispr Flow Voice Dictation',
    },
  },
  {
    id: 'auto_garage',
    name: 'Automobile Garage',
    desc: 'Multi-Brand Car Service',
    icon: Wrench,
    defaultVoiceText: 'SpeedCraft Car Service. Periodic service minimum ₹2,499 se start hoti hai. RC verification compulsory hai aur advance confirmation ke baad hi bay slot book hota hai.',
    schema: {
      business_name: 'SpeedCraft Multi-Brand Car Service',
      category: 'Automotive',
      language_primary: 'Hindi / English',
      offerings: ['Comprehensive Periodic Service', 'Denting & Painting', 'ECU Diagnostics', 'AC Overhaul'],
      pricing_guardrail: {
        floor_price: 2499,
        currency: 'INR',
        strict_non_negotiable: true,
        notes: 'Base labor floor. OEM spare parts billed on actuals.',
      },
      qualification_rules: {
        mandatory_criteria: ['Vehicle RC verification', 'Advance authorization for major parts'],
        disqualified_profiles: ['Uncertified aftermarket CNG tuning'],
      },
      fulfillment_action: 'schedule_visit',
      contact_phone: '+91 94250 88776',
      created_via: 'Wispr Flow Voice Dictation',
    },
  },
];

export const VoiceSetupStudio: React.FC<VoiceSetupStudioProps> = ({
  currentSchema,
  setCurrentSchema,
  onDeploy,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState(
    currentSchema
      ? `Configured: ${currentSchema.business_name} (${currentSchema.category}) with floor price ₹${currentSchema.pricing_guardrail.floor_price.toLocaleString()}`
      : PRESET_OPTIONS[0].defaultVoiceText
  );
  const [selectedPreset, setSelectedPreset] = useState<string>('real_estate');

  // Load preset on initial mount if empty
  React.useEffect(() => {
    if (!currentSchema) {
      setCurrentSchema(PRESET_OPTIONS[0].schema);
    }
  }, [currentSchema, setCurrentSchema]);

  const handlePresetClick = (preset: typeof PRESET_OPTIONS[0]) => {
    setSelectedPreset(preset.id);
    setSpokenText(preset.defaultVoiceText);
    setCurrentSchema(preset.schema);
  };

  const toggleRecording = () => {
    if (!isRecording) {
      setIsRecording(true);
      // Simulate live streaming speech recognition or Wispr Flow input
      setTimeout(() => {
        setIsRecording(false);
      }, 3000);
    } else {
      setIsRecording(false);
    }
  };

  const activeSchema = currentSchema || PRESET_OPTIONS[0].schema;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Voice Input & Presets */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-violet-900/40 to-indigo-900/20 border border-violet-800/40 rounded-3xl p-6 relative overflow-hidden">
          <div className="flex items-center gap-2 text-violet-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4" />
            Step 1: Zero-Prompting Voice Setup
          </div>
          <h2 className="text-xl font-bold text-white mb-2">
            Speak Your Business Rules in Your Mother Tongue
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Dictate naturally using Wispr Flow (Hinglish, Telugu, Tamil, English). AgentBharat extracts your inventory, locks non-negotiable pricing floors, and compiles your agent in seconds.
          </p>
        </div>

        {/* Preset Selector */}
        <div className="flex flex-col gap-2.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Or Choose an Indian Industry Preset:</span>
            <span className="text-[11px] text-violet-400 lowercase font-medium">Click to test instantly</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PRESET_OPTIONS.map((p) => {
              const IconComp = p.icon;
              const isSelected = selectedPreset === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handlePresetClick(p)}
                  className={`p-3.5 rounded-2xl border text-left flex flex-col gap-2 transition-all duration-200 ${
                    isSelected
                      ? 'bg-violet-600/20 border-violet-500 text-white shadow-lg shadow-violet-500/10'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <IconComp className={`w-5 h-5 ${isSelected ? 'text-violet-400' : 'text-slate-500'}`} />
                  <div>
                    <div className="text-xs font-bold leading-tight">{p.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{p.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Voice Dictation Card */}
        <div className="bg-[#0e0f17] border border-slate-800 rounded-3xl p-6 flex flex-col gap-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${isRecording ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`} />
              {isRecording ? 'Listening via Wispr Flow...' : 'Wispr Flow Voice Stream'}
            </span>
            <span className="text-[11px] text-slate-500 font-mono">Code-Switching Active</span>
          </div>

          <div className="relative">
            <textarea
              value={spokenText}
              onChange={(e) => setSpokenText(e.target.value)}
              placeholder="Tap the mic and speak your rules (e.g., 'Indore Vijay Nagar 2BHK flat rent ₹22,000 fixed, family only...')"
              className="w-full bg-slate-950/80 border border-slate-800/80 rounded-2xl p-4 text-sm text-slate-200 min-h-[120px] focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <button
              onClick={toggleRecording}
              className={`flex-1 py-3.5 px-6 rounded-2xl font-bold flex items-center justify-center gap-2.5 transition-all ${
                isRecording
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/25 animate-pulse'
                  : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-600/20'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="w-4 h-4" />
                  Stop Dictating
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  Dictate Business Rules (Voice)
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Real-Time Guardrail Canvas */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="bg-[#0e0f17] border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Locked Guardrail Canvas
              </h3>
            </div>
            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-700/60 text-emerald-300 flex items-center gap-1">
              <Lock className="w-3 h-3" />
              Anti-Hallucination Active
            </span>
          </div>

          {/* Business & Category */}
          <div className="flex justify-between items-center bg-slate-950/70 p-3.5 rounded-2xl border border-slate-850">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Business Identity</span>
              <span className="text-sm font-bold text-white">{activeSchema.business_name}</span>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-violet-950 border border-violet-800 text-violet-300 font-semibold">
              {activeSchema.category}
            </span>
          </div>

          {/* Hard Price Floor (The Core Differentiator) */}
          <div className="bg-gradient-to-br from-emerald-950/40 to-slate-950 p-4 rounded-2xl border border-emerald-800/40 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Hard Floor Price (Non-Negotiable)
              </span>
              <span className="text-[10px] font-bold text-emerald-300 uppercase bg-emerald-900/60 px-2 py-0.5 rounded">
                Zero Discount Rule
              </span>
            </div>
            <div className="text-2xl font-extrabold text-white tracking-tight">
              ₹{activeSchema.pricing_guardrail.floor_price.toLocaleString()}{' '}
              <span className="text-xs text-slate-400 font-normal">
                {activeSchema.category === 'Real Estate' ? '/ month' : activeSchema.category === 'Education' ? '/ month' : 'base'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">{activeSchema.pricing_guardrail.notes}</p>
          </div>

          {/* Negative Constraints / Disqualifiers */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              Negative Policies (Strictly Rejected)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeSchema.qualification_rules.disqualified_profiles.map((d, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1.5 rounded-xl bg-rose-950/50 border border-rose-800/60 text-rose-300 font-medium"
                >
                  🚫 {d}
                </span>
              ))}
            </div>
          </div>

          {/* Mandatory Criteria */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
              Mandatory Lead Qualification Criteria
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeSchema.qualification_rules.mandatory_criteria.map((m, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300"
                >
                  ✓ {m}
                </span>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={onDeploy}
            className="w-full mt-2 py-4 px-6 rounded-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-xl shadow-emerald-600/20 hover:shadow-emerald-600/35 flex items-center justify-center gap-2.5 transition-all active:scale-[0.98]"
          >
            <span>Lock Guardrails & Enter Judge Sandbox</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
