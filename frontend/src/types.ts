export interface PricingGuardrail {
  floor_price: number;
  currency: string;
  strict_non_negotiable: boolean;
  notes?: string;
}

export interface QualificationRules {
  mandatory_criteria: string[];
  disqualified_profiles: string[];
}

export interface FourPillarSchema {
  business_name: string;
  category: string;
  language_primary: string;
  offerings: string[];
  pricing_guardrail: PricingGuardrail;
  qualification_rules: QualificationRules;
  fulfillment_action: string;
  contact_phone?: string;
  created_via?: string;
}

export interface WhatsAppCard {
  lead_name: string;
  phone: string;
  category: string;
  lead_status: 'Hot' | 'Warm' | 'Disqualified';
  budget_agreed: string;
  scheduled_slot: string;
  summary_text: string;
}

export interface AudioSummary {
  duration_seconds: number;
  title: string;
  script: string;
  created_at: string;
}

export interface CallSimulationResponse {
  call_id: string;
  scenario_type: 'haggling' | 'policy_violation' | 'valid_booking' | 'custom';
  caller_statement: string;
  agent_response: string;
  guardrail_held: boolean;
  lead_status: 'Hot' | 'Warm' | 'Disqualified';
  whatsapp_card: WhatsAppCard;
  audio_summary: AudioSummary;
}
