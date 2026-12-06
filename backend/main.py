import os, re, uuid, json, io, base64
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Response, Query
from fastapi.responses import StreamingResponse
import requests as http_requests
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from pypdf import PdfReader

from voice_engine import (
    tts_speak,
    stream_tts_chunks,
    get_tts_status,
    reset_sarvam_status,
    warm_http_pools,
    llm_chat,
    get_onboarding_system_prompt,
    AGENT_CALL_PROMPT_TEMPLATE,
    extract_pillars_from_chat,
    analyze_business_document,
    parse_contacts_text,
    compute_checklist_status,
)

load_dotenv()

app = FastAPI(title="AgentBharat Engine", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup_warm():
    import threading
    threading.Thread(target=warm_http_pools, daemon=True).start()


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "agentbharath-api"}

# In-memory agent, user, and Twilio audio/call stores
compiled_agents: Dict[str, Dict[str, Any]] = {}
twilio_audio_clips: Dict[str, tuple] = {}
twilio_call_histories: Dict[str, List[Dict[str, str]]] = {}
users_db: Dict[str, Dict[str, Any]] = {
    "demo@agentbharath.in": {
        "user_id": "user-demo-hyd",
        "name": "Rajesh Reddy",
        "email": "demo@agentbharath.in",
        "password": "demo123",
        "city": "Hyderabad",
        "default_agent_id": "agent-demo-hi",
    }
}


def seed_hindi_real_estate_demo() -> Dict[str, Any]:
    """Seed a complete production-ready Hindi Real Estate demo business in Hyderabad with Hindi call recordings."""
    agent_id = "agent-demo-hi"
    business_name = "हैदराबाद प्राइम रियल्टी (Hyderabad Prime Realty)"
    category = "रियल एस्टेट (Real Estate)"
    location = "गाचीबोवली, हैदराबाद (Gachibowli, Hyderabad)"
    offerings = "2BHK और 3BHK सेमी-फर्निश्ड फ्लैट्स, मॉड्यूलर किचन, कवर्ड पार्किंग, 24 घंटे सुरक्षा"
    floor_price = 22000
    working_hours = "सुबह 9:00 से शाम 7:00 बजे तक (सोमवार - रविवार)"
    disqualifiers = "बैचलर्स, कॉलेज स्टूडेंट्स, कमर्शियल सब-लेटिंग (केवल फैमिली के लिए)"
    action = "रविवार सुबह 11:00 बजे साइट विज़िट (Site Visit)"

    system_prompt = AGENT_CALL_PROMPT_TEMPLATE.format(
        business_name=business_name,
        category=category,
        location=location,
        offerings=offerings,
        floor_price=floor_price,
        working_hours=working_hours,
        disqualifiers=disqualifiers,
        action=action,
        language="Hindi",
    )

    demo_agent = {
        "agent_id": agent_id,
        "business_name": business_name,
        "category": category,
        "location": location,
        "offerings": offerings,
        "floor_price": floor_price,
        "working_hours": working_hours,
        "disqualifiers": disqualifiers,
        "action": action,
        "language_code": "hi-IN",
        "language_name": "Hindi",
        "system_prompt": system_prompt,
        "booked_slots": [
            {
                "booking_id": "SLOT-HYD101",
                "customer_name": "राजेश वर्मा (परिवार - 3 सदस्य)",
                "preferred_time": "रविवार सुबह 11:00 बजे",
                "service": "गाचीबोवली 2BHK फ्लैट साइट विज़िट",
                "status": "Confirmed",
            }
        ],
        "call_recordings": [
            {
                "call_id": "REC-001",
                "caller": "राजेश वर्मा (+91 98260 11223)",
                "duration": "0:42",
                "outcome": "स्लॉट बुक हो गया (Booked)",
                "badge": "booked",
                "transcript": "कॉलर: नमस्ते, हैदराबाद के गाचीबोवली में 2BHK फ्लैट चाहिए, हम फैमिली के साथ शिफ्ट होना चाहते हैं। एजेंट: नमस्ते राजेश जी! हमारे पास गाचीबोवली में शानदार 2BHK फ्लैट है, किराया ₹22,000 प्रति माह तय है। क्या मैं रविवार सुबह 11 बजे आपकी विज़िट कन्फर्म कर दूं?",
                "audio_text": "नमस्ते राजेश जी! हमारे पास हैदराबाद के गाचीबोवली में शानदार टू बीएचके फ्लैट उपलब्ध है, जिसका किराया बाईस हज़ार रुपये प्रति माह तय है। आपकी रविवार सुबह ग्यारह बजे की साइट विज़िट कन्फर्म कर दी गई है।",
            },
            {
                "call_id": "REC-002",
                "caller": "अमित शर्मा (+91 97555 44332)",
                "duration": "0:35",
                "outcome": "मोलभाव रोका गया (₹22,000 Floor Held)",
                "badge": "haggling_blocked",
                "transcript": "कॉलर: भैया फ्लैट पसंद है, पर हमारा बजट ₹18,000 है, थोड़ा डिस्काउंट कर दो ना? एजेंट: माफ़ कीजिए अमित जी, ओनर ने न्यूनतम किराया ₹22,000 तय किया है जिसमें मेंटेनेंस शामिल है। इससे कम में बुकिंग नहीं हो पाएगी।",
                "audio_text": "माफ़ कीजिए अमित जी, इस फ्लैट का न्यूनतम किराया बाईस हज़ार रुपये तय है जिसमें मेंटेनेंस भी शामिल है। ओनर के नियमों के अनुसार इससे कम में छूट देना संभव नहीं है।",
            },
            {
                "call_id": "REC-003",
                "caller": "रोहित एवं दोस्त (+91 99887 76655)",
                "duration": "0:28",
                "outcome": "पॉलिसी के तहत अस्वीकृत (No Bachelors)",
                "badge": "disqualified",
                "transcript": "कॉलर: हम 3 कॉलेज स्टूडेंट्स हैं, हमें तुरंत फ्लैट चाहिए। एजेंट: नमस्ते! हमारे ओनर के नियमों के अनुसार यह प्रॉपर्टी केवल फैमिली टेनेंट्स के लिए है, बैचलर्स या स्टूडेंट्स को किराए पर देना मना है।",
                "audio_text": "नमस्ते! हमारे ओनर के नियमों के अनुसार यह प्रॉपर्टी केवल परिवारों के लिए आरक्षित है। बैचलर्स या कॉलेज स्टूडेंट्स को यह फ्लैट किराए पर नहीं दिया जा सकता।",
            },
        ],
        "contacts_queue": [
            {"id": "CALL-001", "name": "राजेश वर्मा", "phone": "+919826011223", "status": "Queued", "outcome": "Pending"},
            {"id": "CALL-002", "name": "प्रिया शर्मा", "phone": "+919755544332", "status": "Queued", "outcome": "Pending"},
            {"id": "CALL-003", "name": "अमित पटेल", "phone": "+919988776655", "status": "Queued", "outcome": "Pending"},
        ],
        "status": "deployed",
    }
    compiled_agents[agent_id] = demo_agent
    return demo_agent


seed_hindi_real_estate_demo()


def seed_telugu_real_estate_demo() -> Dict[str, Any]:
    """Seed a complete production-ready Telugu Real Estate demo business in Hyderabad with Telugu call recordings."""
    agent_id = "agent-demo-te"
    business_name = "హైదరాబాద్ లగ్జరీ హోమ్స్ (Hyderabad Luxury Homes)"
    category = "రియల్ ఎస్టేట్ (Real Estate)"
    location = "జూబ్లీ హిల్స్ & మాదాపూర్, హైదరాబాద్ (Jubilee Hills, Hyderabad)"
    offerings = "3BHK గేటెడ్ కమ్యూనిటీ ఫ్లాట్లు, క్లబ్‌హౌస్, స్విమ్మింగ్ పూల్, 2 కవర్డ్ కార్ పార్కింగ్, పవర్ బ్యాకప్"
    floor_price = 38000
    working_hours = "ఉదయం 9:30 నుండి రాత్రి 7:00 వరకు (ప్రతి రోజు)"
    disqualifiers = "బ్యాచిలర్స్, పెంపుడు జంతువులు (Pets), 6 నెలల కంటే తక్కువ అద్దె"
    action = "శనివారం సాయంత్రం 4:00 గంటలకు సైట్ విజిట్ (Site Visit)"

    system_prompt = AGENT_CALL_PROMPT_TEMPLATE.format(
        business_name=business_name,
        category=category,
        location=location,
        offerings=offerings,
        floor_price=floor_price,
        working_hours=working_hours,
        disqualifiers=disqualifiers,
        action=action,
        language="Telugu",
    )

    demo_agent = {
        "agent_id": agent_id,
        "business_name": business_name,
        "category": category,
        "location": location,
        "offerings": offerings,
        "floor_price": floor_price,
        "working_hours": working_hours,
        "disqualifiers": disqualifiers,
        "action": action,
        "language_code": "te-IN",
        "language_name": "Telugu",
        "system_prompt": system_prompt,
        "booked_slots": [
            {
                "booking_id": "SLOT-HYD202",
                "customer_name": "శ్రీనివాస్ రావు (కుటుంబం - 4 సభ్యులు)",
                "preferred_time": "శనివారం సాయంత్రం 4:00 గంటలకు",
                "service": "జూబ్లీ హిల్స్ 3BHK ఫ్లాట్ సైట్ విజిట్",
                "status": "Confirmed",
            }
        ],
        "call_recordings": [
            {
                "call_id": "REC-TE-001",
                "caller": "శ్రీనివాస్ రావు (+91 98490 22334)",
                "duration": "0:46",
                "outcome": "స్లాట్ బుక్ అయింది (Booked)",
                "badge": "booked",
                "transcript": "కాలర్: నమస్కారం, మాదాపూర్‌లో ఫ్యామిలీ కోసం 3BHK గేటెడ్ కమ్యూనిటీ ఫ్లాట్ కావాలి. ఏజెంట్: నమస్కారం శ్రీనివాస్ గారు! మా వద్ద జూబ్లీ హిల్స్ దగ్గర లగ్జరీ 3BHK ఫ్లాట్ ఉంది, నెలకు అద్దె ₹38,000 ఫిక్స్‌డ్. శనివారం సాయంత్రం 4 గంటలకు సైట్ విజిట్ బుక్ చేయమంటారా?",
                "audio_text": "నమస్కారం శ్రీనివాస్ గారు! మా వద్ద జూబ్లీ హిల్స్ దగ్గర లగ్జరీ త్రీ బీహెచ్‌కే ఫ్లాట్ అందుబాటులో ఉంది. నెలకు అద్దె ముప్పై ఎనిమిది వేల రూపాయలు. మీ శనివారం సాయంత్రం నాలుగు గంటల సైట్ విజిట్ కన్ఫర్మ్ చేయబడింది.",
            },
            {
                "call_id": "REC-TE-002",
                "caller": "కిరణ్ కుమార్ (+91 97012 55667)",
                "duration": "0:34",
                "outcome": "డిస్కౌంట్ తిరస్కరించబడింది (₹38,000 Floor Held)",
                "badge": "haggling_blocked",
                "transcript": "కాలర్: ఫ్లాట్ బాగుంది కానీ ₹32,000 కి ఇస్తారా? కొంచెం తగ్గించండి. ఏజెంట్: క్షమించండి కిరణ్ గారు, ఓనర్ నిబంధనల ప్రకారం ₹38,000 కంటే తక్కువకు అద్దెకు ఇవ్వడం కుదరదు.",
                "audio_text": "క్షమించండి కిరణ్ గారు, ఈ గేటెడ్ కమ్యూనిటీ ఫ్లాట్ కనీస అద్దె ముప్పై ఎనిమిది వేల రూపాయలు ఫిక్స్ చేయబడింది. అంతకంటే తక్కువకు డిస్కౌంట్ ఇవ్వడం సాధ్యం కాదు.",
            },
            {
                "call_id": "REC-TE-003",
                "caller": "విక్రమ్ & స్నేహితులు (+91 99123 88990)",
                "duration": "0:29",
                "outcome": "పాలసీ ప్రకారం తిరస్కరించబడింది (No Bachelors)",
                "badge": "disqualified",
                "transcript": "కాలర్: మేము ముగ్గురు బ్యాచిలర్లం, ఐటీ ఉద్యోగులం, ఫ్లాట్ కావాలి. ఏజెంట్: నమస్కారం! మా కమ్యూనిటీ నిబంధనల ప్రకారం ఈ 3BHK ఫ్లాట్లు కేవలం కుటుంబాలకు మాత్రమే, బ్యాచిలర్స్‌కు అనుమతి లేదు.",
                "audio_text": "నమస్కారం! మా కమ్యూనిటీ నిబంధనల ప్రకారం ఈ ఫ్లాట్లు కేవలం కుటుంబాలకు మాత్రమే కేటాయించబడ్డాయి. బ్యాచిలర్స్‌కు అద్దెకు ఇవ్వడం అనుమతించబడదు.",
            },
        ],
        "contacts_queue": [
            {"id": "CALL-001", "name": "శ్రీనివాస్ రావు", "phone": "+919849022334", "status": "Queued", "outcome": "Pending"},
            {"id": "CALL-002", "name": "లక్ష్మి ప్రసన్న", "phone": "+919701255667", "status": "Queued", "outcome": "Pending"},
            {"id": "CALL-003", "name": "రమేష్ బాబు", "phone": "+919912388990", "status": "Queued", "outcome": "Pending"},
        ],
        "status": "deployed",
    }
    compiled_agents[agent_id] = demo_agent
    return demo_agent


seed_telugu_real_estate_demo()


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------
class TTSRequest(BaseModel):
    text: str
    language_code: str = "hi-IN"
    tts_provider: str = "sarvam"

class ConversationMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class ConverseRequest(BaseModel):
    language_code: str = "hi-IN"
    language_name: str = "Hindi"
    messages: List[ConversationMessage]
    enable_tts: bool = True
    tts_provider: str = "sarvam"
    agent_id: Optional[str] = None

class ExtractCompileRequest(BaseModel):
    language_code: str = "hi-IN"
    language_name: str = "Hindi"
    messages: List[ConversationMessage]
    agent_id: Optional[str] = None

class CompileAgentRequest(BaseModel):
    business_name: str
    category: str
    location: str = ""
    offerings: str = ""
    floor_price: float = 0
    working_hours: str = "9:00 AM - 7:00 PM (Mon-Sun)"
    disqualifiers: str = ""
    action: str = "schedule_visit"
    language_code: str = "hi-IN"
    language_name: str = "Hindi"

class TestCallStartRequest(BaseModel):
    agent_id: str
    enable_tts: bool = True
    tts_provider: str = "sarvam"

class TestCallRequest(BaseModel):
    agent_id: str
    caller_message: str
    history: Optional[List[ConversationMessage]] = []
    enable_tts: bool = True
    tts_provider: str = "sarvam"
    owner_whatsapp: Optional[str] = None

class GreetingRequest(BaseModel):
    language_code: str = "hi-IN"
    language_name: str = "Hindi"
    enable_tts: bool = True
    tts_provider: str = "sarvam"
    agent_id: Optional[str] = None

class OutboundCallRequest(BaseModel):
    agent_id: str
    phone_number: str

class ContactsPasteRequest(BaseModel):
    agent_id: str
    raw_text: str

class CampaignStartRequest(BaseModel):
    agent_id: str
    enable_tts: bool = True

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    city: str = "Hyderabad"

class LoginRequest(BaseModel):
    email: str
    password: str


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/")
def root():
    return {"status": "online", "service": "AgentBharat Engine v2", "agents": len(compiled_agents)}


@app.post("/api/auth/signup")
def auth_signup(req: SignupRequest):
    email = req.email.strip().lower()
    if not email or not req.password:
        raise HTTPException(status_code=400, detail="Email and password are required.")
    if email in users_db:
        raise HTTPException(status_code=400, detail="Account already exists. Please log in.")
    user = {
        "user_id": f"user-{uuid.uuid4().hex[:6]}",
        "name": req.name.strip() or "Business Owner",
        "email": email,
        "password": req.password,
        "city": req.city or "Hyderabad",
        "default_agent_id": None,
    }
    users_db[email] = user
    return {
        "user": {k: v for k, v in user.items() if k != "password"},
        "demo_agent": None,
    }


@app.post("/api/auth/login")
def auth_login(req: LoginRequest):
    email = req.email.strip().lower()
    user = users_db.get(email)
    if not user or user["password"] != req.password:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    agent = None
    if user.get("default_agent_id"):
        agent = compiled_agents.get(user["default_agent_id"]) or seed_hindi_real_estate_demo()
    return {
        "user": {k: v for k, v in user.items() if k != "password"},
        "demo_agent": agent,
    }


@app.get("/api/demo/real-estate-hindi")
def get_hindi_real_estate_demo():
    """Return the pre-built Hindi Real Estate Demo Business with Hindi call recordings & slots."""
    return compiled_agents.get("agent-demo-hi") or seed_hindi_real_estate_demo()


@app.get("/api/demo/real-estate-telugu")
def get_telugu_real_estate_demo():
    """Return the pre-built Telugu Real Estate Demo Business with Telugu call recordings & slots."""
    return compiled_agents.get("agent-demo-te") or seed_telugu_real_estate_demo()


def _resolve_provider(enable_tts: bool, tts_provider: str) -> str:
    if not enable_tts or tts_provider == "off":
        return "off"
    return "free" if tts_provider == "free" else "sarvam"


def _sse_turn_response(text: str, language_code: str, provider: str, meta_payload: Dict[str, Any]) -> StreamingResponse:
    """Stream text metadata first (~0.3s) and then ordered TTS chunks concurrently via SSE."""
    def event_gen():
        yield f"data: {json.dumps({'event': 'meta', **meta_payload}, ensure_ascii=False)}\n\n"
        if provider != "off" and text.strip():
            for chunk_evt in stream_tts_chunks(text, language_code, provider=provider):
                yield f"data: {json.dumps({'event': 'audio', **chunk_evt}, ensure_ascii=False)}\n\n"
        yield f"data: {json.dumps({'event': 'done'})}\n\n"

    return StreamingResponse(
        event_gen(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.get("/api/tts/status")
def tts_status():
    """Return Sarvam AI HD availability and automatic Free Voice failover state."""
    return get_tts_status()


@app.post("/api/tts/reset")
def tts_reset():
    """Reset Sarvam credit circuit breaker to retry HD Voice."""
    return reset_sarvam_status()


@app.post("/api/tts")
def generate_speech(req: TTSRequest):
    """Synthesize speech via Sarvam Bulbul v3 HD ('sarvam') with automatic failover to Free Voice ($0)."""
    provider = _resolve_provider(True, req.tts_provider)
    return tts_speak(req.text, req.language_code, provider=provider)


def _prepare_greeting_text(req: GreetingRequest) -> str:
    existing = compiled_agents.get(req.agent_id) if req.agent_id else None
    system_prompt = get_onboarding_system_prompt(req.language_name, existing)
    user_trigger = (
        f"[System: Owner wants to update their existing agent for {existing['business_name']}. Ask what they want to change.]"
        if existing
        else f"[System: User selected {req.language_name} and clicked Create Agent. Greet warmly in 1-2 short sentences, ask if they have a business PDF/brochure to upload or want to tell you directly by voice.]"
    )
    greeting_text = llm_chat(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_trigger},
        ],
        max_tokens=260,
    )
    return re.sub(r'<think>.*?</think>', '', greeting_text, flags=re.DOTALL).strip()


@app.post("/api/greeting")
def get_greeting(req: GreetingRequest):
    """Get the initial AI greeting for onboarding or updating an existing agent."""
    greeting_text = _prepare_greeting_text(req)
    provider = _resolve_provider(req.enable_tts, req.tts_provider)
    audio = tts_speak(greeting_text, req.language_code, provider=provider)
    return {"text": greeting_text, "audio": audio}


@app.post("/api/stream/greeting")
def stream_greeting(req: GreetingRequest):
    """Stream onboarding greeting text immediately, followed by parallel sentence audio chunks."""
    greeting_text = _prepare_greeting_text(req)
    provider = _resolve_provider(req.enable_tts, req.tts_provider)
    return _sse_turn_response(greeting_text, req.language_code, provider, {"text": greeting_text})


@app.post("/api/upload-document")
async def upload_business_document(
    file: UploadFile = File(...),
    language_code: str = Form("hi-IN"),
    language_name: str = Form("Hindi"),
    enable_tts: bool = Form(True),
    tts_provider: str = Form("sarvam"),
):
    """Parse uploaded PDF/TXT business document, summarize what was understood, and continue conversation."""
    content_bytes = await file.read()
    extracted_text = ""

    if file.filename and file.filename.lower().endswith(".pdf"):
        try:
            reader = PdfReader(io.BytesIO(content_bytes))
            extracted_text = "\n".join([page.extract_text() or "" for page in reader.pages])
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Could not read PDF: {e}")
    else:
        extracted_text = content_bytes.decode("utf-8", errors="ignore")

    if not extracted_text.strip():
        raise HTTPException(status_code=400, detail="Uploaded document appears empty or unreadable.")

    summary = analyze_business_document(extracted_text, language_name)
    provider = _resolve_provider(enable_tts, tts_provider)
    audio = tts_speak(summary, language_code, provider=provider)

    checklist = compute_checklist_status([{"role": "user", "content": extracted_text}])
    # A document provides catalog info, but the AI must always question & verify negative policies & dealbreakers with the owner
    checklist["negativePolicy"] = False

    return {
        "filename": file.filename,
        "extracted_chars": len(extracted_text),
        "extracted_preview": extracted_text[:1000],
        "summary": summary,
        "audio": audio,
        "checklist": checklist,
    }


def _prepare_converse_data(req: ConverseRequest) -> Dict[str, Any]:
    existing = compiled_agents.get(req.agent_id) if req.agent_id else None
    system_prompt = get_onboarding_system_prompt(req.language_name, existing)
    messages = [{"role": "system", "content": system_prompt}]
    for m in req.messages:
        messages.append({"role": m.role, "content": m.content})

    reply = llm_chat(messages, max_tokens=280)
    reply = re.sub(r'<think>.*?</think>', '', reply, flags=re.DOTALL).strip()

    is_complete = "COMPILATION_COMPLETE" in reply
    display_reply = reply.replace("COMPILATION_COMPLETE", "").strip()
    msg_dicts = [{"role": m.role, "content": m.content} for m in req.messages]
    return {
        "reply": display_reply,
        "is_complete": is_complete,
        "checklist": compute_checklist_status(msg_dicts, is_complete=is_complete),
    }


@app.post("/api/converse")
def converse(req: ConverseRequest):
    """Conversational onboarding or update - send chat history, get next AI response + audio."""
    data = _prepare_converse_data(req)
    provider = _resolve_provider(req.enable_tts, req.tts_provider)
    data["audio"] = tts_speak(data["reply"], req.language_code, provider=provider)
    return data


@app.post("/api/stream/converse")
def stream_converse(req: ConverseRequest):
    """Stream onboarding reply text immediately, followed by parallel sentence audio chunks."""
    data = _prepare_converse_data(req)
    provider = _resolve_provider(req.enable_tts, req.tts_provider)
    return _sse_turn_response(data["reply"], req.language_code, provider, data)


@app.post("/api/extract-and-compile")
def extract_and_compile(req: ExtractCompileRequest):
    """Extract 4 pillars + working hours from conversation via Groq and compile (or update) the voice agent."""
    msg_dicts = [{"role": m.role, "content": m.content} for m in req.messages]
    extracted = extract_pillars_from_chat(msg_dicts, req.language_name)

    existing = compiled_agents.get(req.agent_id) if req.agent_id else None
    agent_id: str = req.agent_id if (req.agent_id and existing) else f"agent-{uuid.uuid4().hex[:8]}"

    floor_price = float(extracted.get("floor_price") or (existing["floor_price"] if existing else 0))
    business_name = extracted.get("business_name") or (existing["business_name"] if existing else "My Bharat Business")
    category = extracted.get("category") or (existing["category"] if existing else "Small Business")
    location = extracted.get("location") or (existing["location"] if existing else "India")
    offerings = extracted.get("offerings") or (existing["offerings"] if existing else "Custom Services")
    working_hours = extracted.get("working_hours") or (existing.get("working_hours") if existing else "9:00 AM - 7:00 PM (Mon-Sun)")
    disqualifiers = extracted.get("disqualifiers") or (existing["disqualifiers"] if existing else "None")
    action = extracted.get("action") or (existing["action"] if existing else "Schedule Visit")

    system_prompt = AGENT_CALL_PROMPT_TEMPLATE.format(
        business_name=business_name,
        category=category,
        location=location,
        offerings=offerings,
        floor_price=int(floor_price),
        working_hours=working_hours,
        disqualifiers=disqualifiers,
        action=action,
        language=req.language_name,
    )

    agent_data = {
        "agent_id": agent_id,
        "business_name": business_name,
        "category": category,
        "location": location,
        "offerings": offerings,
        "floor_price": floor_price,
        "working_hours": working_hours,
        "disqualifiers": disqualifiers,
        "action": action,
        "language_code": req.language_code,
        "language_name": req.language_name,
        "system_prompt": system_prompt,
        "booked_slots": existing.get("booked_slots", []) if existing else [],
        "contacts_queue": existing.get("contacts_queue", []) if existing else [],
        "status": "deployed",
    }
    compiled_agents[agent_id] = agent_data
    return agent_data


@app.post("/api/compile-agent")
def compile_agent(req: CompileAgentRequest):
    """Compile a voice agent from explicit business rules."""
    agent_id = f"agent-{uuid.uuid4().hex[:8]}"

    system_prompt = AGENT_CALL_PROMPT_TEMPLATE.format(
        business_name=req.business_name,
        category=req.category,
        location=req.location or "India",
        offerings=req.offerings or "General services",
        floor_price=int(req.floor_price),
        working_hours=req.working_hours,
        disqualifiers=req.disqualifiers or "None specified",
        action=req.action,
        language=req.language_name,
    )

    agent_data = {
        "agent_id": agent_id,
        "business_name": req.business_name,
        "category": req.category,
        "location": req.location,
        "offerings": req.offerings,
        "floor_price": req.floor_price,
        "working_hours": req.working_hours,
        "disqualifiers": req.disqualifiers,
        "action": req.action,
        "language_code": req.language_code,
        "language_name": req.language_name,
        "system_prompt": system_prompt,
        "booked_slots": [],
        "status": "deployed",
    }
    compiled_agents[agent_id] = agent_data
    return agent_data


def _prepare_test_call_start(req: TestCallStartRequest):
    agent = compiled_agents.get(req.agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    messages = [
        {"role": "system", "content": agent["system_prompt"]},
        {"role": "user", "content": "[System: Incoming phone call connected. Greet the caller warmly in 1 short sentence in your configured language, introduce the business, and ask how you can help.]"},
    ]
    greeting = llm_chat(messages, max_tokens=200)
    greeting = re.sub(r'<think>.*?</think>', '', greeting, flags=re.DOTALL).strip()
    return agent, greeting


@app.post("/api/test-call/start")
def start_test_call(req: TestCallStartRequest):
    """Start a live voice test call with the compiled agent."""
    agent, greeting = _prepare_test_call_start(req)
    provider = _resolve_provider(req.enable_tts, req.tts_provider)
    audio = tts_speak(greeting, agent["language_code"], provider=provider)
    return {"agent_response": greeting, "audio": audio}


@app.post("/api/stream/test-call/start")
def stream_start_test_call(req: TestCallStartRequest):
    """Stream test-call opening greeting immediately, followed by sentence audio chunks."""
    agent, greeting = _prepare_test_call_start(req)
    provider = _resolve_provider(req.enable_tts, req.tts_provider)
    return _sse_turn_response(greeting, agent["language_code"], provider, {"agent_response": greeting})


def _prepare_test_call_turn(req: TestCallRequest):
    agent = compiled_agents.get(req.agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    messages = [{"role": "system", "content": agent["system_prompt"]}]
    if req.history:
        for h in req.history:
            messages.append({"role": h.role, "content": h.content})
    messages.append({"role": "user", "content": req.caller_message})

    raw_reply = llm_chat(messages, max_tokens=240)
    raw_reply = re.sub(r'<think>.*?</think>', '', raw_reply, flags=re.DOTALL).strip()

    booked_slot = None
    slot_match = re.search(r'BOOKED_SLOT:\s*([^\n|]+)\|([^\n]+)', raw_reply)
    if slot_match:
        cust_name = slot_match.group(1).strip()
        slot_time = slot_match.group(2).strip()
        booked_slot = {
            "booking_id": f"SLOT-{uuid.uuid4().hex[:6].upper()}",
            "customer_name": cust_name,
            "preferred_time": slot_time,
            "service": agent.get("action", "Appointment"),
            "status": "Confirmed",
        }
        agent.setdefault("booked_slots", []).append(booked_slot)
        raw_reply = re.sub(r'BOOKED_SLOT:.*', '', raw_reply).strip()

    whatsapp_dispatch = None
    target_wa = (req.owner_whatsapp or agent.get("owner_whatsapp") or "").strip()
    if booked_slot and target_wa:
        digits = re.sub(r"\D", "", target_wa)
        if len(digits) == 10:
            digits = f"91{digits}"
        wa_msg = (
            f"🤖 *AgentBharath — Instant Owner Alert*\n"
            f"Business: *{agent.get('business_name', 'Your Business')}*\n"
            f"✅ Slot Confirmed: {booked_slot['customer_name']} — {booked_slot['preferred_time']}\n"
            f"💰 Floor Price Held: ₹{int(agent.get('floor_price', 0)):,}\n"
            f"🆔 Booking ID: {booked_slot['booking_id']}"
        )
        import urllib.parse
        wa_url = f"https://wa.me/{digits}?text={urllib.parse.quote(wa_msg)}"
        whatsapp_dispatch = {
            "status": "ready",
            "provider": "whatsapp_direct",
            "to": f"+{digits}",
            "wa_url": wa_url,
            "message": wa_msg,
        }

    disq = agent.get("disqualifiers", "").lower()
    caller_lower = req.caller_message.lower()

    guardrail_held = True
    lead_status = "booked" if booked_slot else "qualified"

    if any(w in caller_lower for w in ["discount", "kam", "budget", "bargain", "less", "sasta"]):
        lead_status = "haggling_blocked"
    elif any(w in caller_lower for w in [d.strip() for d in disq.split(",") if len(d.strip()) > 2]):
        lead_status = "disqualified"

    turn_data = {
        "agent_response": raw_reply,
        "guardrail_held": guardrail_held,
        "lead_status": lead_status,
        "booked_slot": booked_slot,
        "booked_slots": agent.get("booked_slots", []),
        "whatsapp_dispatch": whatsapp_dispatch,
    }
    return agent, turn_data


@app.post("/api/test-call")
def test_call(req: TestCallRequest):
    """Multi-turn inbound test call to a compiled agent with real slot/meeting booking."""
    agent, turn_data = _prepare_test_call_turn(req)
    provider = _resolve_provider(req.enable_tts, req.tts_provider)
    turn_data["audio"] = tts_speak(turn_data["agent_response"], agent["language_code"], provider=provider)
    return turn_data


@app.post("/api/stream/test-call")
def stream_test_call(req: TestCallRequest):
    """Stream test-call text and guardrails immediately, followed by parallel sentence audio chunks."""
    agent, turn_data = _prepare_test_call_turn(req)
    provider = _resolve_provider(req.enable_tts, req.tts_provider)
    return _sse_turn_response(turn_data["agent_response"], agent["language_code"], provider, turn_data)


def _make_twilio_audio_url(text: str, language_code: str, base_url: str, provider: str = "free") -> Optional[str]:
    """Synthesize speech and store bytes for Twilio <Play>."""
    res = tts_speak(text, language_code, provider=provider)
    if res.get("status") == "success" and res.get("audio_base64"):
        clip_id = uuid.uuid4().hex[:10]
        raw_bytes = base64.b64decode(res["audio_base64"])
        mime = res.get("mime_type", "audio/mpeg")
        twilio_audio_clips[clip_id] = (raw_bytes, mime)
        return f"{base_url.rstrip('/')}/api/twilio/audio/{clip_id}"
    return None


@app.get("/api/twilio/audio/{clip_id}")
def serve_twilio_audio(clip_id: str):
    """Serve generated MP3/WAV audio to Twilio <Play>."""
    clip = twilio_audio_clips.get(clip_id)
    if not clip:
        raise HTTPException(status_code=404, detail="Audio clip not found")
    raw_bytes, mime = clip
    return Response(content=raw_bytes, media_type=mime)


def _get_agent_or_demo(agent_id: str) -> Dict[str, Any]:
    return compiled_agents.get(agent_id) or compiled_agents.get("agent-demo-hi") or seed_hindi_real_estate_demo()


@app.post("/api/twilio/voice")
async def twilio_voice_webhook(agent_id: str = Query("agent-demo-hi"), CallSid: str = Form("default")):
    """Twilio webhook when mobile answers — speaks Hindi/Telugu greeting and listens for speech."""
    agent = _get_agent_or_demo(agent_id)
    base_url = os.getenv("PUBLIC_WEBHOOK_URL", "").rstrip("/")
    lang_code = agent["language_code"]

    messages = [
        {"role": "system", "content": agent["system_prompt"]},
        {"role": "user", "content": "[System: The customer answered your phone call. Greet them warmly and respectfully in 1-2 short sentences and ask how you can help.]"},
    ]
    greeting = llm_chat(messages, max_tokens=650)
    greeting = re.sub(r'<think>.*?</think>', '', greeting, flags=re.DOTALL).strip()

    twilio_call_histories[CallSid] = [{"role": "assistant", "content": greeting}]
    audio_url = _make_twilio_audio_url(greeting, lang_code, base_url, provider="free") if base_url else None

    gather_url = f"{base_url}/api/twilio/gather?agent_id={agent_id}"
    play_tag = f"<Play>{audio_url}</Play>" if audio_url else f"<Say language='{lang_code}'>{greeting}</Say>"
    twiml = (
        f'<?xml version="1.0" encoding="UTF-8"?>'
        f'<Response>'
        f'<Gather input="speech" language="{lang_code}" speechTimeout="auto" action="{gather_url}" method="POST">'
        f'{play_tag}'
        f'</Gather>'
        f'<Say language="{lang_code}">धन्यवाद।</Say>'
        f'</Response>'
    )
    return Response(content=twiml, media_type="application/xml")


@app.post("/api/twilio/gather")
async def twilio_gather_webhook(
    agent_id: str = Query("agent-demo-hi"),
    CallSid: str = Form("default"),
    SpeechResult: str = Form(""),
):
    """Twilio webhook when caller finishes speaking on their mobile phone."""
    agent = _get_agent_or_demo(agent_id)
    base_url = os.getenv("PUBLIC_WEBHOOK_URL", "").rstrip("/")
    lang_code = agent["language_code"]

    history = twilio_call_histories.setdefault(CallSid, [])
    if SpeechResult.strip():
        history.append({"role": "user", "content": SpeechResult.strip()})

    messages = [{"role": "system", "content": agent["system_prompt"]}] + history
    raw_reply = llm_chat(messages, max_tokens=650)
    raw_reply = re.sub(r'<think>.*?</think>', '', raw_reply, flags=re.DOTALL).strip()

    slot_match = re.search(r'BOOKED_SLOT:\s*([^\n|]+)\|([^\n]+)', raw_reply)
    if slot_match:
        agent.setdefault("booked_slots", []).append({
            "booking_id": f"SLOT-{uuid.uuid4().hex[:6].upper()}",
            "customer_name": slot_match.group(1).strip(),
            "preferred_time": slot_match.group(2).strip(),
            "service": agent.get("action", "Site Visit"),
            "status": "Confirmed",
        })
        raw_reply = re.sub(r'BOOKED_SLOT:.*', '', raw_reply).strip()

    history.append({"role": "assistant", "content": raw_reply})
    audio_url = _make_twilio_audio_url(raw_reply, lang_code, base_url, provider="free") if base_url else None

    gather_url = f"{base_url}/api/twilio/gather?agent_id={agent_id}"
    play_tag = f"<Play>{audio_url}</Play>" if audio_url else f"<Say language='{lang_code}'>{raw_reply}</Say>"
    twiml = (
        f'<?xml version="1.0" encoding="UTF-8"?>'
        f'<Response>'
        f'<Gather input="speech" language="{lang_code}" speechTimeout="auto" action="{gather_url}" method="POST">'
        f'{play_tag}'
        f'</Gather>'
        f'</Response>'
    )
    return Response(content=twiml, media_type="application/xml")


async def _dial_via_livekit_sip(agent: Dict[str, Any], phone_number: str) -> Dict[str, Any]:
    """Dial real mobile via Twilio 75-min Programmable Voice OR LiveKit SIP Outbound Trunk."""
    clean_num = re.sub(r"[\s\-]", "", phone_number.strip())
    if len(clean_num) == 10 and clean_num.isdigit():
        clean_num = f"+91{clean_num}"
    elif not clean_num.startswith("+"):
        clean_num = f"+{clean_num}"

    # Priority 1: Twilio Programmable Voice (works with 75-free-minute trial!)
    tw_sid = os.getenv("TWILIO_ACCOUNT_SID", "")
    tw_tok = os.getenv("TWILIO_AUTH_TOKEN", "")
    tw_from = os.getenv("TWILIO_FROM_NUMBER", "")
    public_url = os.getenv("PUBLIC_WEBHOOK_URL", "").rstrip("/")

    if tw_sid and tw_tok and tw_from and public_url:
        try:
            voice_url = f"{public_url}/api/twilio/voice?agent_id={agent['agent_id']}"
            r = http_requests.post(
                f"https://api.twilio.com/2010-04-01/Accounts/{tw_sid}/Calls.json",
                data={"To": clean_num, "From": tw_from, "Url": voice_url, "Method": "POST"},
                auth=(tw_sid, tw_tok),
                timeout=12,
            )
            data = r.json()
            if r.status_code in (200, 201):
                return {
                    "status": "dispatched",
                    "mode": "twilio_voice",
                    "room_name": data.get("sid", ""),
                    "phone_number": clean_num,
                    "message": f"Real mobile call ringing on {clean_num} from {tw_from}!",
                }
            return {
                "status": "sip_error",
                "mode": "browser_webrtc_fallback",
                "phone_number": clean_num,
                "message": f"Twilio returned {r.status_code}: {data.get('message', r.text)}",
            }
        except Exception as e:
            return {
                "status": "sip_error",
                "mode": "browser_webrtc_fallback",
                "phone_number": clean_num,
                "message": f"Twilio call error: {e}",
            }

    # Priority 2: LiveKit SIP Outbound Trunk
    lk_url = os.getenv("LIVEKIT_URL", "")
    lk_key = os.getenv("LIVEKIT_API_KEY", "")
    lk_secret = os.getenv("LIVEKIT_API_SECRET") or os.getenv("LIVEKIT_SECRET", "")
    trunk_id = os.getenv("OUTBOUND_TRUNK_ID", "")

    if not (lk_url and lk_key and lk_secret and trunk_id):
        return {
            "status": "sip_not_configured",
            "mode": "browser_webrtc_fallback",
            "message": "LiveKit SIP Trunk credentials not configured. Switching to live In-Browser Voice Call.",
            "phone_number": clean_num,
        }

    from livekit import api as lk_api_mod
    from livekit.protocol.sip import CreateSIPParticipantRequest

    room_name = f"call-{agent['agent_id']}-{uuid.uuid4().hex[:6]}"
    lk_api = lk_api_mod.LiveKitAPI(url=lk_url, api_key=lk_key, api_secret=lk_secret)

    try:
        meta = json.dumps({
            "agent_id": agent["agent_id"],
            "business_name": agent["business_name"],
            "language_code": agent["language_code"],
            "language_name": agent["language_name"],
            "system_prompt": agent["system_prompt"],
            "phone_number": clean_num,
        })

        # 1. Dispatch AI Voice Worker to the room
        await lk_api.agent_dispatch.create_dispatch(
            lk_api_mod.CreateAgentDispatchRequest(
                agent_name="agent-bharath-worker",
                room=room_name,
                metadata=meta,
            )
        )

        # 2. Dial the real mobile number via LiveKit SIP Trunk (Twilio Outbound)
        sip_res = await lk_api.sip.create_sip_participant(
            CreateSIPParticipantRequest(
                sip_trunk_id=trunk_id,
                sip_call_to=clean_num,
                room_name=room_name,
                participant_identity=f"sip_{clean_num}",
                participant_name="Customer",
                play_dialtone=True,
            )
        )

        return {
            "status": "dispatched",
            "mode": "pstn_sip",
            "room_name": room_name,
            "sip_call_id": getattr(sip_res, "sip_call_id", ""),
            "phone_number": clean_num,
            "message": f"Real phone call initiated to {clean_num} via LiveKit SIP Trunk ({trunk_id})!",
        }
    except Exception as e:
        return {
            "status": "sip_error",
            "mode": "browser_webrtc_fallback",
            "phone_number": clean_num,
            "message": f"Carrier SIP error: {e}",
        }
    finally:
        await lk_api.aclose()


@app.post("/api/calls/outbound")
async def dispatch_outbound_call(req: OutboundCallRequest):
    """Real Mobile Outbound Call Dispatcher via LiveKit SIP Trunk."""
    agent = compiled_agents.get(req.agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return await _dial_via_livekit_sip(agent, req.phone_number)


@app.post("/api/upload-contacts")
async def upload_contacts_file(
    agent_id: str = Form(...),
    file: UploadFile = File(...),
):
    """Parse uploaded CSV/TXT/PDF contact list and queue calls without calling immediately."""
    agent = compiled_agents.get(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    content_bytes = await file.read()
    raw_text = ""
    if file.filename and file.filename.lower().endswith(".pdf"):
        try:
            reader = PdfReader(io.BytesIO(content_bytes))
            raw_text = "\n".join([page.extract_text() or "" for page in reader.pages])
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Could not read contacts PDF: {e}")
    else:
        raw_text = content_bytes.decode("utf-8", errors="ignore")

    contacts = parse_contacts_text(raw_text)
    if not contacts:
        raise HTTPException(status_code=400, detail="No valid phone numbers found in the uploaded file.")

    agent["contacts_queue"] = contacts
    return {"agent_id": agent_id, "count": len(contacts), "contacts": contacts}


@app.post("/api/contacts/parse-text")
def parse_contacts_paste(req: ContactsPasteRequest):
    """Parse pasted CSV/text contact list and queue calls."""
    agent = compiled_agents.get(req.agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    contacts = parse_contacts_text(req.raw_text)
    if not contacts:
        raise HTTPException(status_code=400, detail="No valid phone numbers found.")

    agent["contacts_queue"] = contacts
    return {"agent_id": req.agent_id, "count": len(contacts), "contacts": contacts}


@app.post("/api/campaign/start")
async def start_calling_campaign(req: CampaignStartRequest):
    """Arrange & execute the outbound calling campaign for the queued contacts via LiveKit SIP."""
    agent = compiled_agents.get(req.agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    queue = agent.get("contacts_queue", [])
    if not queue:
        raise HTTPException(status_code=400, detail="No contacts queued. Please upload a contact list first.")

    dispatched_count = 0
    for c in queue:
        res = await _dial_via_livekit_sip(agent, c["phone"])
        if res.get("status") == "dispatched":
            c["status"] = "SIP Ringing"
            c["outcome"] = f"Room: {res.get('room_name')}"
            dispatched_count += 1
        elif res.get("status") == "sip_error":
            c["status"] = "Carrier Rejected"
            c["outcome"] = res.get("message", "SIP Error")[:80]
        else:
            c["status"] = "AI Call Scheduled"
            c["outcome"] = f"Assigned to {agent['business_name']} ({agent['language_name']})"

    agent["contacts_queue"] = queue
    agent["campaign_status"] = "running"

    return {
        "agent_id": req.agent_id,
        "mode": "pstn_sip" if dispatched_count > 0 else "ai_queue_ready",
        "total_calls": len(queue),
        "dispatched_calls": dispatched_count,
        "contacts": queue,
    }


@app.get("/api/sip/softphone-info")
def get_softphone_info():
    """Return $0 Software SIP Calling details (Zoiper / Linphone -> LiveKit SIP URI)."""
    lk_url = os.getenv("LIVEKIT_URL", "wss://vani-7a7s9pkf.livekit.cloud")
    # Convert wss://<project>.livekit.cloud -> <project>.sip.livekit.cloud
    host = lk_url.replace("wss://", "").replace("https://", "").split("/")[0]
    project_slug = host.split(".")[0] if host else "vani-7a7s9pkf"
    sip_domain = f"{project_slug}.sip.livekit.cloud"
    return {
        "sip_domain": sip_domain,
        "sip_uri": f"sip:+16292893427@{sip_domain}",
        "inbound_trunk_id": "ST_kZAoMPtscrLu",
        "dispatch_rule_id": "SDR_RLTWEAK2ecU3",
        "cost": "$0.00 (Free Wi-Fi / 4G SIP Softphone)",
        "steps": [
            "Install Zoiper or Linphone (free) on your phone or PC.",
            f"Dial or add SIP URI: sip:+16292893427@{sip_domain} (TCP/TLS/UDP).",
            "Ensure your LiveKit voice worker is running to answer incoming SIP rooms.",
        ],
    }


@app.get("/api/agents")
def list_agents():
    return list(compiled_agents.values())


def _normalize_whatsapp_number(phone: str) -> str:
    digits = re.sub(r"\D", "", phone or "")
    if len(digits) == 10:
        return f"91{digits}"
    return digits


def _send_whatsapp_alert(to_phone: str, message: str, callmebot_apikey: str = "") -> Dict[str, Any]:
    """Send an automated WhatsApp message branded as AgentBharath via CallMeBot or Twilio WhatsApp Sandbox."""
    digits = _normalize_whatsapp_number(to_phone)
    if not digits:
        return {"status": "error", "detail": "Invalid WhatsApp phone number."}

    cb_key = (callmebot_apikey or os.getenv("CALLMEBOT_API_KEY", "")).strip()
    if cb_key:
        try:
            r = http_requests.get(
                "https://api.callmebot.com/whatsapp.php",
                params={"phone": f"+{digits}", "text": message, "apikey": cb_key},
                timeout=12,
            )
            if r.status_code == 200:
                return {"status": "sent", "provider": "callmebot", "to": f"+{digits}"}
            return {"status": "error", "provider": "callmebot", "detail": r.text[:200]}
        except Exception as e:
            return {"status": "error", "provider": "callmebot", "detail": str(e)}

    twilio_sid = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
    twilio_token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
    default_from = os.getenv("TWILIO_FROM_NUMBER", "+17372212163").strip()
    twilio_wa_from = os.getenv("TWILIO_WHATSAPP_FROM", f"whatsapp:{default_from}").strip()
    if twilio_sid and twilio_token:
        try:
            r = http_requests.post(
                f"https://api.twilio.com/2010-04-01/Accounts/{twilio_sid}/Messages.json",
                auth=(twilio_sid, twilio_token),
                data={
                    "From": twilio_wa_from,
                    "To": f"whatsapp:+{digits}",
                    "Body": message,
                },
                timeout=12,
            )
            data = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
            if r.status_code in (200, 201):
                return {
                    "status": "sent",
                    "provider": "twilio_whatsapp",
                    "sid": data.get("sid"),
                    "to": f"+{digits}",
                }
            return {
                "status": "error",
                "provider": "twilio_whatsapp",
                "detail": data.get("message", r.text[:200]),
            }
        except Exception as e:
            return {"status": "error", "provider": "twilio_whatsapp", "detail": str(e)}

    return {
        "status": "not_configured",
        "detail": "No Twilio or CallMeBot credentials configured.",
    }


class WhatsAppSendRequest(BaseModel):
    agent_id: Optional[str] = None
    phone: str
    message: str
    callmebot_apikey: Optional[str] = None


@app.post("/api/whatsapp/send")
def send_whatsapp_message(req: WhatsAppSendRequest):
    """Automatically dispatch an AgentBharath-branded WhatsApp message to the owner."""
    if req.agent_id and req.agent_id in compiled_agents:
        compiled_agents[req.agent_id]["owner_whatsapp"] = req.phone
    return _send_whatsapp_alert(req.phone, req.message, req.callmebot_apikey or "")
