from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class PricingGuardrail(BaseModel):
    floor_price: float = Field(..., description="Absolute minimum price or fee limit.")
    currency: str = Field(default="INR", description="Currency symbol/code.")
    strict_non_negotiable: bool = Field(default=True, description="Enforce zero concession below floor.")
    notes: Optional[str] = Field(default="", description="Additional pricing terms (e.g., maintenance included).")

class QualificationRules(BaseModel):
    mandatory_criteria: List[str] = Field(default_factory=list, description="Must-have requirements.")
    disqualified_profiles: List[str] = Field(default_factory=list, description="Explicit dealbreakers (e.g., bachelors).")

class FourPillarSchema(BaseModel):
    business_name: str
    category: str
    language_primary: str = "Hinglish"
    offerings: List[str] = Field(default_factory=list)
    pricing_guardrail: PricingGuardrail
    qualification_rules: QualificationRules
    fulfillment_action: str = "schedule_visit"
    contact_phone: Optional[str] = "+91 98765 43210"
    created_via: str = "Wispr Flow Voice Dictation"

class ParseInputRequest(BaseModel):
    spoken_text: str
    language: Optional[str] = "Hinglish"

class CallSimulationRequest(BaseModel):
    schema_config: FourPillarSchema
    scenario_type: str = Field("haggling", description="haggling | policy_violation | valid_booking | custom")
    caller_message: Optional[str] = None
    caller_name: Optional[str] = "Rahul Sharma"
    caller_phone: Optional[str] = "+91 98231 11223"

class CallSimulationResponse(BaseModel):
    call_id: str
    scenario_type: str
    caller_statement: str
    agent_response: str
    guardrail_held: bool
    lead_status: str  # Hot | Warm | Disqualified
    whatsapp_card: Dict[str, Any]
    audio_summary: Dict[str, Any]
