import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { VoiceSetupStudio } from './components/VoiceSetupStudio';
import { JudgeSandbox } from './components/JudgeSandbox';
import { WhatsAppHub } from './components/WhatsAppHub';
import { FourPillarSchema, CallSimulationResponse } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'creator' | 'sandbox' | 'reporting'>('creator');
  const [currentSchema, setCurrentSchema] = useState<FourPillarSchema | null>(null);
  const [lastCallResult, setLastCallResult] = useState<CallSimulationResponse | null>(null);

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        schemaLoaded={Boolean(currentSchema)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 flex flex-col gap-8">
        {activeTab === 'creator' && (
          <VoiceSetupStudio
            currentSchema={currentSchema}
            setCurrentSchema={setCurrentSchema}
            onDeploy={() => setActiveTab('sandbox')}
          />
        )}

        {activeTab === 'sandbox' && (
          <JudgeSandbox
            currentSchema={
              currentSchema || {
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
              }
            }
            onCallComplete={(result) => setLastCallResult(result)}
            onNavigateToReporting={() => setActiveTab('reporting')}
          />
        )}

        {activeTab === 'reporting' && (
          <WhatsAppHub
            currentSchema={
              currentSchema || {
                business_name: 'Indore Prime Realty',
                category: 'Real Estate',
                language_primary: 'Hinglish',
                offerings: ['2BHK Luxury Apartment in Vijay Nagar'],
                pricing_guardrail: {
                  floor_price: 22000,
                  currency: 'INR',
                  strict_non_negotiable: true,
                  notes: 'Maintenance included.',
                },
                qualification_rules: {
                  mandatory_criteria: ['Family profile'],
                  disqualified_profiles: ['Bachelors'],
                },
                fulfillment_action: 'schedule_visit',
              }
            }
            lastCallResult={lastCallResult}
          />
        )}
      </main>

      <footer className="border-t border-slate-900/80 bg-[#090a0f] py-6 text-center text-xs text-slate-500">
        <p>Built for Bharat by BARKAM SNEHITH KUMAR (Team AGENT BHARATH) · Powered by Wispr Flow</p>
      </footer>
    </div>
  );
}
