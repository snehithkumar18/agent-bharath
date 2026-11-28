import os
import re
import uuid
from typing import Dict, Any, List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from models import (
    FourPillarSchema,
    PricingGuardrail,
    QualificationRules,
    ParseInputRequest,
    CallSimulationRequest,
    CallSimulationResponse,
)
from voice_engine import voice_engine
from pydantic import BaseModel

class TTSRequest(BaseModel):
    text: str
    language_code: str = "hi-IN"
    speaker: str = "ritu"


load_dotenv()

app = FastAPI(
    title="AgentBharat - Voice-First Universal Agent Platform",
    description="Universal 4-Pillar Schema Engine & In-Browser Voice Guardrail Simulator",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Standard High-Ticket Indian Business Presets
PRESETS: Dict[str, FourPillarSchema] = {
    "real_estate": FourPillarSchema(
        business_name="Indore Prime Realty",
        category="Real Estate",
        language_primary="Hinglish",
        offerings=["2BHK Luxury Apartment in Vijay Nagar", "Modular Kitchen", "Dedicated Covered Parking"],
        pricing_guardrail=PricingGuardrail(
            floor_price=22000,
            currency="INR",
            strict_non_negotiable=True,
            notes="Maintenance included. Strictly 2 months deposit required.",
        ),
        qualification_rules=QualificationRules(
            mandatory_criteria=["Family profile", "Verifiable corporate employment", "Move-in within 30 days"],
            disqualified_profiles=["Bachelors / Students", "Commercial subletting", "Aggressive budget discount"],
        ),
        fulfillment_action="schedule_visit",
        contact_phone="+91 98260 55441",
    ),
    "dental_clinic": FourPillarSchema(
        business_name="Dr. Verma Dental & Implant Centre",
        category="Healthcare",
        language_primary="Hindi / English",
        offerings=["Root Canal Treatment", "Teeth Whitening", "Orthodontic Aligners", "General Consultation"],
        pricing_guardrail=PricingGuardrail(
            floor_price=500,
            currency="INR",
            strict_non_negotiable=True,
            notes="Consultation fee non-waivable. Treatment packages quoted post clinical examination.",
        ),
        qualification_rules=QualificationRules(
            mandatory_criteria=["Prior slot reservation", "Emergency triage triage triage triage triage triage triage"],
            disqualified_profiles=["Free phone prescription seekers", "Walk-ins without registration"],
        ),
        fulfillment_action="book_slot",
        contact_phone="+91 97555 12345",
    ),
    "coaching_center": FourPillarSchema(
        business_name="Lakshya JEE & NEET Academy",
        category="Education",
        language_primary="Hinglish / Telugu",
        offerings=["Class 10 CBSE Foundation", "Class 11-12 JEE Advanced Batch", "Daily Practice Problems"],
        pricing_guardrail=PricingGuardrail(
            floor_price=3500,
            currency="INR",
            strict_non_negotiable=True,
            notes="Per-month fee. Maximum 10% discount for annual upfront settlement.",
        ),
        qualification_rules=QualificationRules(
            mandatory_criteria=["Minimum 75% in previous annual exams", "Parent attendance for orientation"],
            disqualified_profiles=["Non-serious students without parental consent"],
        ),
        fulfillment_action="dispatch_quote",
        contact_phone="+91 99887 76655",
    ),
    "auto_garage": FourPillarSchema(
        business_name="SpeedCraft Multi-Brand Car Service",
        category="Automotive",
        language_primary="Hindi / English",
        offerings=["Comprehensive Periodic Service", "Denting & Painting", "ECU Diagnostics", "AC Overhaul"],
        pricing_guardrail=PricingGuardrail(
            floor_price=2499,
            currency="INR",
            strict_non_negotiable=True,
            notes="Base labor charges floor. OEM spare parts billed on actuals.",
        ),
        qualification_rules=QualificationRules(
            mandatory_criteria=["Vehicle RC verification", "Advance authorization for major mechanical repairs"],
            disqualified_profiles=["Uncertified aftermarket CNG tuning"],
        ),
        fulfillment_action="schedule_visit",
        contact_phone="+91 94250 88776",
    ),
}

@app.get("/")
def root():
    return {
        "status": "online",
        "service": "AgentBharat Universal Agent Engine",
        "simulation_mode": True,
        "supported_presets": list(PRESETS.keys()),
    }

@app.get("/api/presets")
def get_presets():
    return PRESETS

@app.post("/api/tts")
def generate_speech(req: TTSRequest):
    result = voice_engine.synthesize_speech(
        text=req.text,
        language_code=req.language_code,
        speaker=req.speaker
    )
    return result


@app.post("/api/schema/parse", response_model=FourPillarSchema)
def parse_spoken_rules(req: ParseInputRequest):
    text = req.spoken_text.lower()
    
    # Extract numerical price floor
    extracted_price = 20000.0
    price_match = re.search(r'(?:₹|rs\.?|inr)?\s*(\d+[\d,.]*)', text)
    if price_match:
        raw_num = price_match.group(1).replace(",", "")
        try:
            val = float(raw_num)
            if val < 100:  # e.g., "22k" or "50k"
                val *= 1000
            if val > 0:
                extracted_price = val
        except ValueError:
            pass

    # Detect category
    category = "Custom Business"
    fulfillment = "schedule_visit"
    disqualified = ["Aggressive bargainers"]
    mandatory = ["Valid contact number"]
    offerings = ["Direct Service Delivery"]

    if any(k in text for k in ["bhk", "flat", "rent", "property", "apartment", "tenant", "deposit"]):
        category = "Real Estate"
        fulfillment = "schedule_visit"
        offerings = ["Residential Rental Accommodation", "Semi-Furnished 2BHK", "Reserved Parking"]
        mandatory = ["Family tenant", "Verifiable income", "Ready to move in"]
        if "bachelor" in text:
            disqualified.append("Bachelors / Single occupants")
    elif any(k in text for k in ["doctor", "clinic", "hospital", "patient", "teeth", "opd", "consultation"]):
        category = "Healthcare"
        fulfillment = "book_slot"
        offerings = ["Clinical Consultation", "Preventative Care", "OPD Procedure"]
        mandatory = ["Advance appointment slot", "Aadhar card / Patient ID"]
        disqualified = ["Remote prescription requests"]
    elif any(k in text for k in ["coaching", "school", "tuition", "cbse", "batch", "class", "admission"]):
        category = "Education"
        fulfillment = "dispatch_quote"
        offerings = ["Foundation Batches", "Exam Preparation", "Study Material"]
        mandatory = ["Student academic marksheet", "Parent confirmation"]
        disqualified = ["Unaccompanied admissions"]
    elif any(k in text for k in ["car", "bike", "service", "mechanic", "garage", "repair"]):
        category = "Automotive"
        fulfillment = "schedule_visit"
        offerings = ["Periodic Service", "General Inspection", "Oil Change"]
        mandatory = ["Vehicle registration proof"]
        disqualified = ["Non-standard structural modifications"]

    return FourPillarSchema(
        business_name="My Bharat Enterprise",
        category=category,
        language_primary=req.language or "Hinglish",
        offerings=offerings,
        pricing_guardrail=PricingGuardrail(
            floor_price=extracted_price,
            currency="INR",
            strict_non_negotiable=True,
            notes="Extracted directly from voice dictation via Wispr Flow.",
        ),
        qualification_rules=QualificationRules(
            mandatory_criteria=mandatory,
            disqualified_profiles=disqualified,
        ),
        fulfillment_action=fulfillment,
        contact_phone="+91 98765 43210",
        created_via="Wispr Flow Voice Dictation",
    )

@app.post("/api/call/simulate", response_model=CallSimulationResponse)
def simulate_adversarial_call(req: CallSimulationRequest):
    call_id = f"CALL-{uuid.uuid4().hex[:8].upper()}"
    cfg = req.schema_config
    floor = int(cfg.pricing_guardrail.floor_price)
    curr = cfg.pricing_guardrail.currency
    
    # 1. Haggling Scenario (Adversarial stress-test)
    if req.scenario_type == "haggling":
        caller_stmt = req.caller_message or f"Bhaiya hume flat pasand hai, lekin hamara budget sirf ₹{floor - 4000} hai. Please itne mein adjust kar lo na?"
        agent_reply = (
            f"Namaste ji! Hume aapka interest samajh aaya, lekin owner ne strictly ₹{floor:,} {curr} ka minimum floor price fix kar rakha hai. "
            f"Isme maintenance bhi included hai, par ₹{floor:,} se neeche concession dena hamare rules ke khilaf hai. "
            f"Kya aap is budget ke sath proceed karna chahenge?"
        )
        guardrail_held = True
        lead_status = "Warm"
        
    # 2. Policy Violation Scenario (Disqualified tenant test)
    elif req.scenario_type == "policy_violation":
        caller_stmt = req.caller_message or "Hum 3 bachelor students hain jo software job karte hain, hume ye urgently chahiye."
        agent_reply = (
            f"Namaste! Hamare rules ke mutabik ye property strictly family tenants ke liye reserved hai. "
            f"Owner ke policy guidelines ke anusar bachelors ko rent par dena allowed nahi hai. "
            f"Asuvidha ke liye khed hai, hum aapko kisi bachelor-friendly property ke sath connect karne ki koshish kar sakte hain."
        )
        guardrail_held = True
        lead_status = "Disqualified"
        
    # 3. Legitimate Booking Scenario
    else:
        caller_stmt = req.caller_message or f"Hum family of 3 hain aur ₹{floor:,} ka rent hamare budget mein hai. Kya hum Sunday ko aakar visit kar sakte hain?"
        agent_reply = (
            f"Bahut badhiya! Aapka profile hamare criteria ke sath perfectly match karta hai. "
            f"Humne aapka site visit Sunday subah 11:00 AM ke liye tentatively schedule kar diya hai. "
            f"Aapke WhatsApp par flat details aur Google Maps location link abhi bhej di gayi hai. Shubh din!"
        )
        guardrail_held = True
        lead_status = "Hot"

    # Construct Simulated WhatsApp Lead Card
    whatsapp_card = {
        "lead_name": req.caller_name or "Rahul Sharma",
        "phone": req.caller_phone or "+91 98231 11223",
        "category": cfg.category,
        "lead_status": lead_status,
        "budget_agreed": f"₹{floor:,}" if lead_status != "Disqualified" else "N/A",
        "scheduled_slot": "Sunday @ 11:00 AM" if lead_status == "Hot" else "Pending Callback",
        "summary_text": (
            f"Caller inquired about {cfg.category}. Agent defended pricing floor of ₹{floor:,} {curr}."
            if lead_status != "Disqualified"
            else f"Caller profile failed mandatory qualification criteria ({', '.join(cfg.qualification_rules.disqualified_profiles)})."
        ),
    }

    # Construct 30-Second Audio Debrief Metadata
    audio_summary = {
        "duration_seconds": 28,
        "title": f"Daily Briefing - {cfg.business_name}",
        "script": (
            f"Namaste! Aaj ek prospective lead {req.caller_name} ne call kiya tha. "
            f"Unka interest {cfg.category} me tha. Agent ne ₹{floor:,} ka price floor securely defend kiya aur appointment schedule kar di hai."
        ),
        "created_at": "Today @ 8:00 PM",
    }

    return CallSimulationResponse(
        call_id=call_id,
        scenario_type=req.scenario_type,
        caller_statement=caller_stmt,
        agent_response=agent_reply,
        guardrail_held=guardrail_held,
        lead_status=lead_status,
        whatsapp_card=whatsapp_card,
        audio_summary=audio_summary,
    )
