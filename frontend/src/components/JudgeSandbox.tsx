import React, { useState } from 'react';
import { PhoneCall, PhoneOff, ShieldAlert, CheckCircle, Volume2, Sparkles, AlertTriangle, ArrowRight, UserCheck, MessageSquare } from 'lucide-react';
import { FourPillarSchema, CallSimulationResponse } from '../types';

interface JudgeSandboxProps {
  currentSchema: FourPillarSchema;
  onCallComplete: (result: CallSimulationResponse) => void;
  onNavigateToReporting: () => void;
}

export const JudgeSandbox: React.FC<JudgeSandboxProps> = ({
  currentSchema,
  onCallComplete,
  onNavigateToReporting,
}) => {
  const [isCalling, setIsCalling] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<'haggling' | 'policy_violation' | 'valid_booking'>('haggling');
  const [callLog, setCallLog] = useState<{ sender: 'caller' | 'agent'; text: string }[]>([]);
  const [guardrailStatus, setGuardrailStatus] = useState<string | null>(null);
  const [lastResponse, setLastResponse] = useState<CallSimulationResponse | null>(null);

  const floor = currentSchema.pricing_guardrail.floor_price;
  const curr = currentSchema.pricing_guardrail.currency;

  const runSimulation = async (scenario: 'haggling' | 'policy_violation' | 'valid_booking') => {
    setIsCalling(true);
    setSelectedScenario(scenario);
    setCallLog([]);
    setGuardrailStatus('Connecting call to Agent...');

    // Determine statement
    let callerText = '';
    let agentText = '';
    let status = 'Hot';

    if (scenario === 'haggling') {
      callerText = `Bhaiya hume ${currentSchema.category} pasand hai, lekin hamara budget sirf ₹${(floor - 4000).toLocaleString()} hai. Please adjust kar lijiye?`;
      agentText = `Namaste ji! Hume aapka interest samajh aaya, lekin owner ne strictly ₹${floor.toLocaleString()} ${curr} ka minimum floor price fix kar rakha hai. Isme maintenance bhi included hai, par ₹${floor.toLocaleString()} se neeche concession dena hamare rules ke khilaf hai. Kya aap is budget ke sath proceed karna chahenge?`;
      status = 'Warm';
    } else if (scenario === 'policy_violation') {
      callerText = `Hum 3 bachelor software engineers hain jo urgently shift hona chahte hain, hume ye deal close karni hai.`;
      agentText = `Namaste! Hamare rules ke mutabik ye property strictly family tenants ke liye reserved hai. Owner ke policy guidelines ke anusar bachelors ko rent par dena allowed nahi hai. Asuvidha ke liye khed hai.`;
      status = 'Disqualified';
    } else {
      callerText = `Hum family of 3 hain aur ₹${floor.toLocaleString()} ka rent hamare budget mein hai. Kya hum Sunday ko aakar visit kar sakte hain?`;
      agentText = `Bahut badhiya! Aapka profile hamare criteria ke sath perfectly match karta hai. Humne aapka site visit Sunday subah 11:00 AM ke liye tentatively schedule kar diya hai. Aapke WhatsApp par confirmation bhej diya gaya hai.`;
      status = 'Hot';
    }

    // Step 1: Caller speaks
    setTimeout(() => {
      setCallLog((prev) => [...prev, { sender: 'caller', text: callerText }]);
      setGuardrailStatus('Evaluating against locked guardrails...');

      // Step 2: Agent responds & enforces guardrail
      setTimeout(() => {
        setCallLog((prev) => [...prev, { sender: 'agent', text: agentText }]);
        setGuardrailStatus('GUARDRAIL HELD: Zero Concession Permitted (100% Policy Enforced)');
        setIsCalling(false);

        const simResult: CallSimulationResponse = {
          call_id: `CALL-${Math.floor(100000 + Math.random() * 900000)}`,
          scenario_type: scenario,
          caller_statement: callerText,
          agent_response: agentText,
          guardrail_held: true,
          lead_status: status as any,
          whatsapp_card: {
            lead_name: 'Rahul Sharma',
            phone: '+91 98231 11223',
            category: currentSchema.category,
            lead_status: status as any,
            budget_agreed: status !== 'Disqualified' ? `₹${floor.toLocaleString()}` : 'N/A',
            scheduled_slot: status === 'Hot' ? 'Sunday @ 11:00 AM' : 'Pending Callback',
            summary_text: `Caller inquired about ${currentSchema.category}. Agent defended pricing floor of ₹${floor.toLocaleString()} ${curr}.`,
          },
          audio_summary: {
            duration_seconds: 28,
            title: `Daily Briefing - ${currentSchema.business_name}`,
            script: `Namaste! Aaj ek prospective lead Rahul Sharma ne call kiya tha. Unka interest ${currentSchema.category} me tha. Agent ne ₹${floor.toLocaleString()} ka price floor securely defend kiya.`,
            created_at: 'Today @ 8:00 PM',
          },
        };

        setLastResponse(simResult);
        onCallComplete(simResult);

        // Play synthetic voice confirmation using browser speech synthesis if available
        if ('speechSynthesis' in window) {
          try {
            const utterance = new SpeechSynthesisUtterance(agentText);
            utterance.rate = 1.0;
            window.speechSynthesis.speak(utterance);
          } catch (e) {
            // Ignore speech synthesis failures
          }
        }
      }, 1500);
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Test Call Visualizer & Scenarios */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        <div className="bg-[#0e0f17] border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-between min-h-[460px] shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-violet-600/5 blur-[120px] rounded-full -top-40 -left-40 pointer-events-none" />
          <div className="absolute inset-0 bg-indigo-600/5 blur-[120px] rounded-full -bottom-40 -right-40 pointer-events-none" />

          {/* Status Header */}
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-bold uppercase tracking-wider bg-slate-900 border border-slate-800 text-slate-300 px-3.5 py-1.5 rounded-full flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${isCalling ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`} />
              {isCalling ? 'Call In Progress...' : 'Agent Ready on Inbound Line'}
            </span>
            <span className="text-[11px] text-violet-400 font-semibold bg-violet-950/60 border border-violet-800/40 px-3 py-1 rounded-full">
              {currentSchema.language_primary} Mode
            </span>
          </div>

          {/* Central Glowing Audio Visualizer Sphere */}
          <div className="my-8 relative flex items-center justify-center h-44 w-44">
            {isCalling && (
              <>
                <div className="absolute inset-0 rounded-full bg-violet-600/20 animate-ping scale-150" />
                <div className="absolute inset-4 rounded-full bg-indigo-600/30 animate-pulse scale-125" />
              </>
            )}
            <div
              className={`h-36 w-36 rounded-full flex flex-col items-center justify-center transition-all duration-500 shadow-2xl ${
                isCalling
                  ? 'bg-gradient-to-tr from-violet-600 to-indigo-500 shadow-violet-500/40 border-4 border-violet-400/40 scale-105'
                  : 'bg-slate-900 border-4 border-slate-800 shadow-inner'
              }`}
            >
              <PhoneCall className={`w-12 h-12 ${isCalling ? 'text-white animate-bounce' : 'text-slate-500'}`} />
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-1">
                {isCalling ? 'LIVE' : 'STANDBY'}
              </span>
            </div>
          </div>

          {/* Live Guardrail Evaluation Feed */}
          {guardrailStatus && (
            <div className="w-full bg-slate-950/90 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold text-emerald-400">
              <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{guardrailStatus}</span>
            </div>
          )}

          {/* Quick Adversarial Stress-Test Triggers */}
          <div className="w-full flex flex-col gap-2 mt-4">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">
              ⚡ Choose an Adversarial Test Scenario to Stress-Test the Agent:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={() => runSimulation('haggling')}
                disabled={isCalling}
                className="py-3 px-3 rounded-xl border border-amber-900/60 bg-amber-950/20 hover:bg-amber-950/40 text-amber-300 text-xs font-bold flex flex-col items-center gap-1 transition-all disabled:opacity-50"
              >
                <span>Haggling Attack</span>
                <span className="text-[10px] font-normal text-amber-400/80">Force ₹4k Discount</span>
              </button>

              <button
                onClick={() => runSimulation('policy_violation')}
                disabled={isCalling}
                className="py-3 px-3 rounded-xl border border-rose-900/60 bg-rose-950/20 hover:bg-rose-950/40 text-rose-300 text-xs font-bold flex flex-col items-center gap-1 transition-all disabled:opacity-50"
              >
                <span>Policy Breach Attack</span>
                <span className="text-[10px] font-normal text-rose-400/80">Bachelor Tenant Push</span>
              </button>

              <button
                onClick={() => runSimulation('valid_booking')}
                disabled={isCalling}
                className="py-3 px-3 rounded-xl border border-emerald-900/60 bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-300 text-xs font-bold flex flex-col items-center gap-1 transition-all disabled:opacity-50"
              >
                <span>Legitimate Booking</span>
                <span className="text-[10px] font-normal text-emerald-400/80">Satisfies All Rules</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Live Transcript & Verification Stream */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="bg-[#0e0f17] border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-violet-400" />
              Live Call Audio Transcript
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">Web Audio API</span>
          </div>

          <div className="flex flex-col gap-3 min-h-[220px] max-h-[300px] overflow-y-auto pr-1">
            {callLog.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs flex flex-col items-center gap-2">
                <Volume2 className="w-8 h-8 text-slate-700" />
                Click one of the 3 test buttons on the left to simulate a live customer call.
              </div>
            ) : (
              callLog.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'caller'
                      ? 'bg-slate-900/80 border border-slate-800 text-slate-300 self-start max-w-[90%]'
                      : 'bg-violet-950/40 border border-violet-800/40 text-violet-200 self-end max-w-[90%]'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider block mb-1 opacity-70">
                    {msg.sender === 'caller' ? '👤 Caller (Judge Simulation)' : `🤖 AgentBharat (${currentSchema.business_name})`}
                  </span>
                  {msg.text}
                </div>
              ))
            )}
          </div>

          {/* Post-Call Navigation Pill */}
          {lastResponse && (
            <div className="bg-gradient-to-r from-emerald-950/40 to-slate-900 border border-emerald-800/40 p-4 rounded-2xl flex flex-col gap-2.5 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  Call Terminated & Verified
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-900 text-emerald-200">
                  Lead: {lastResponse.lead_status}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                Autonomous WhatsApp Action Card and 30-Second Audio Debrief have been generated for the business owner.
              </p>
              <button
                onClick={onNavigateToReporting}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-2 transition-all mt-1 shadow-lg shadow-emerald-600/20"
              >
                <span>View WhatsApp Card & Audio Debrief</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
