import React, { useState } from 'react';
import { MessageSquare, Play, Pause, RotateCcw, Phone, MapPin, Mic, Send, CheckCircle2, Flame, Clock } from 'lucide-react';
import { CallSimulationResponse, FourPillarSchema } from '../types';

interface WhatsAppHubProps {
  currentSchema: FourPillarSchema;
  lastCallResult: CallSimulationResponse | null;
}

export const WhatsAppHub: React.FC<WhatsAppHubProps> = ({ currentSchema, lastCallResult }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceReplyText, setVoiceReplyText] = useState('');
  const [rescheduledSlot, setRescheduledSlot] = useState<string | null>(null);

  const card = lastCallResult?.whatsapp_card || {
    lead_name: 'Rahul Sharma',
    phone: '+91 98231 11223',
    category: currentSchema.category,
    lead_status: 'Hot',
    budget_agreed: `₹${currentSchema.pricing_guardrail.floor_price.toLocaleString()}`,
    scheduled_slot: 'Sunday @ 11:00 AM',
    summary_text: `Caller inquired about ${currentSchema.category}. Agent defended pricing floor of ₹${currentSchema.pricing_guardrail.floor_price.toLocaleString()} INR.`,
  };

  const audioSummary = lastCallResult?.audio_summary || {
    duration_seconds: 28,
    title: `Daily Briefing - ${currentSchema.business_name}`,
    script: `Namaste! Aaj ek prospective lead Rahul Sharma ne call kiya tha. Unka interest ${currentSchema.category} me tha. Agent ne ₹${currentSchema.pricing_guardrail.floor_price.toLocaleString()} ka price floor securely defend kiya aur appointment schedule kar di hai.`,
    created_at: 'Today @ 8:00 PM',
  };

  const toggleAudioPlay = () => {
    if (!isPlaying) {
      setIsPlaying(true);
      if ('speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(audioSummary.script);
          utterance.rate = 1.05;
          utterance.onend = () => setIsPlaying(false);
          utterance.onerror = () => setIsPlaying(false);
          window.speechSynthesis.speak(utterance);
        } catch {
          setTimeout(() => setIsPlaying(false), 5000);
        }
      } else {
        setTimeout(() => setIsPlaying(false), 5000);
      }
    } else {
      setIsPlaying(false);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  };

  const handleVoiceReschedule = () => {
    if (!voiceReplyText.trim()) return;
    setRescheduledSlot('Rescheduled via Spoken Voice Note: Sunday @ 3:00 PM');
    setVoiceReplyText('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Simulated WhatsApp Feed */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        <div className="bg-[#0b141a] border border-[#222d34] rounded-3xl p-6 shadow-2xl flex flex-col gap-4 relative overflow-hidden">
          {/* WhatsApp Header */}
          <div className="flex items-center justify-between border-b border-[#222d34] pb-3 text-slate-300">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white text-sm">
                AB
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">AgentBharat Bot</h4>
                <p className="text-[10px] text-emerald-400">Official Business Assistant • Online</p>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">Today, 8:00 PM</span>
          </div>

          {/* WhatsApp Message Bubble */}
          <div className="bg-[#1f2c34] text-slate-100 rounded-2xl rounded-tl-none p-5 max-w-lg border border-[#2a3942] flex flex-col gap-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Flame className="w-3.5 h-3.5" />
                {card.lead_status === 'Hot' ? '🔥 HOT QUALIFIED LEAD' : 'LEAD UPDATE'}
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                Call Completed
              </span>
            </div>

            <div className="border-t border-b border-[#2a3942] py-2 flex flex-col gap-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Customer Name:</span>
                <span className="font-semibold text-white">{card.lead_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Phone:</span>
                <span className="font-mono text-emerald-300">{card.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Budget Agreed:</span>
                <span className="font-bold text-white">{card.budget_agreed}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target Action:</span>
                <span className="font-semibold text-amber-300">
                  {rescheduledSlot || card.scheduled_slot}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 italic bg-[#111b21] p-2.5 rounded-xl border border-[#222d34]">
              "{card.summary_text}"
            </p>

            {/* Quick Action Buttons inside WhatsApp */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => alert(`Calling customer ${card.phone}...`)}
                className="py-2 px-3 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 border border-emerald-500/40"
              >
                <Phone className="w-3 h-3" />
                Call Customer
              </button>
              <button
                onClick={() => alert('Opening location pin in Google Maps...')}
                className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 border border-slate-700"
              >
                <MapPin className="w-3 h-3 text-violet-400" />
                Maps Location
              </button>
            </div>
          </div>

          {/* Voice-Back Reschedule Bar */}
          <div className="mt-2 bg-[#1f2c34] p-3 rounded-2xl flex items-center gap-3 border border-[#2a3942]">
            <input
              type="text"
              value={voiceReplyText}
              onChange={(e) => setVoiceReplyText(e.target.value)}
              placeholder="Owner Voice-Back: e.g. 'Shift Sunday meeting to 3 PM'..."
              className="flex-1 bg-[#111b21] border border-[#2a3942] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={handleVoiceReschedule}
              className="h-9 w-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          {rescheduledSlot && (
            <p className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
              <CheckCircle2 className="w-3 h-3" />
              {rescheduledSlot}
            </p>
          )}
        </div>
      </div>

      {/* Right: 30-Second Audio Debrief Player */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="bg-[#0e0f17] border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-violet-400" />
                8:00 PM Audio Debrief
              </h3>
              <p className="text-[10px] text-slate-400">Personal Audio Secretary</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-violet-950 border border-violet-800 text-violet-300 font-mono">
              28s Audio
            </span>
          </div>

          {/* Audio Player Card */}
          <div className="bg-gradient-to-br from-violet-950/40 to-slate-900 border border-violet-800/40 p-5 rounded-2xl flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={toggleAudioPlay}
                className="h-12 w-12 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-white flex items-center justify-center shadow-lg shadow-violet-500/30 transition-transform active:scale-95"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>
              <div className="flex-1">
                <div className="text-xs font-bold text-white">{audioSummary.title}</div>
                <div className="text-[11px] text-slate-400">
                  {isPlaying ? 'Synthesized playback active...' : 'Click to listen to daily summary'}
                </div>
              </div>
            </div>

            {/* Simulated Audio Waveform */}
            <div className="h-6 flex items-end gap-1 px-2">
              {[18, 12, 24, 8, 20, 14, 26, 10, 22, 16, 24, 12, 18, 26, 14, 20, 8, 22, 16, 12].map((h, i) => (
                <div
                  key={i}
                  style={{ height: isPlaying ? `${h}px` : '4px' }}
                  className={`flex-1 rounded-full transition-all duration-300 ${
                    isPlaying ? 'bg-gradient-to-t from-violet-500 to-indigo-400 animate-pulse' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Spoken Script */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Audio Secretary Transcript:
            </span>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3.5 rounded-xl border border-slate-850 italic">
              "{audioSummary.script}"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
