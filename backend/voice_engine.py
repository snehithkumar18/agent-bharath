import logging
import requests
import config
from typing import Dict, Any, Optional, List

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agentbharath")

# In-memory TTS cache to conserve Sarvam AI credits on repeated phrases
_tts_cache: Dict[str, Dict[str, Any]] = {}


def tts_speak(text: str, language_code: str = "hi-IN") -> Dict[str, Any]:
    """Call Sarvam AI Bulbul v3 TTS with caching. Returns base64 WAV audio."""
    if not config.SARVAM_API_KEY:
        return {"status": "fallback", "mode": "browser", "text": text}

    cache_key = f"{language_code}:{text[:500]}"
    if cache_key in _tts_cache:
        logger.info("Serving Sarvam TTS from cache (0 credits used)")
        return _tts_cache[cache_key]

    speaker = config.LANGUAGE_SPEAKERS.get(language_code, "ritu")
    try:
        res = requests.post(
            config.SARVAM_TTS_URL,
            json={
                "inputs": [text[:500]],
                "target_language_code": language_code,
                "speaker": speaker,
                "model": config.SARVAM_MODEL,
                "pace": 1.18,
                "speech_sample_rate": 16000,
                "enable_preprocessing": True,
            },
            headers={
                "api-subscription-key": config.SARVAM_API_KEY,
                "Content-Type": "application/json",
            },
            timeout=12,
        )
        if res.status_code == 200:
            audios = res.json().get("audios", [])
            if audios:
                payload = {
                    "status": "success",
                    "audio_base64": audios[0],
                    "speaker": speaker,
                    "language_code": language_code,
                }
                _tts_cache[cache_key] = payload
                return payload
        logger.warning(f"Sarvam TTS error {res.status_code}: {res.text[:200]}")
    except Exception as e:
        logger.error(f"Sarvam TTS exception: {e}")

    return {"status": "fallback", "mode": "browser", "text": text}


def llm_chat(messages: List[Dict[str, str]], max_tokens: int = 300) -> str:
    """Call Groq LLM for conversational response."""
    if not config.GROQ_API_KEY:
        return "I'm running in offline mode. Please provide API keys for full functionality."

    try:
        res = requests.post(
            f"{config.GROQ_BASE_URL}/chat/completions",
            json={
                "model": config.GROQ_MODEL,
                "messages": messages,
                "max_tokens": max_tokens,
                "temperature": 0.75,
            },
            headers={
                "Authorization": f"Bearer {config.GROQ_API_KEY}",
                "Content-Type": "application/json",
            },
            timeout=15,
        )
        if res.status_code == 200:
            return res.json()["choices"][0]["message"]["content"]
        logger.warning(f"Groq LLM error {res.status_code}: {res.text[:200]}")
    except Exception as e:
        logger.error(f"Groq LLM exception: {e}")

    return "Main abhi thoda busy hoon, kripya dobara kahein."


ONBOARDING_SYSTEM_PROMPT = """You are a sharp, friendly human phone assistant helping an Indian small business owner set up their AI calling agent.

CRITICAL CONVERSATION RULES:
1. Speak ONLY in the user's selected language (or Hinglish if they mix).
2. Talk like a REAL person on a phone call. Keep every reply to 1-2 short sentences MAX.
3. NEVER repeat back or parrot what the user just said. NEVER say "I understood that...", "Maine note kar liya...", or "Aapne bataya ki...".
4. NEVER explain your reasoning out loud. React briefly ("Achha!", "Badhiya!", "Theek hai") and ask the next question directly.
5. ONBOARDING FLOW:
   - First, greet warmly and ask if they have any business PDF or document (like a brochure, price list, or service menu) they want to upload, or if they want to tell you directly. Mention you'll ask for their customer contact list after testing.
   - If they upload a document, briefly tell them what you understood from it and ask ONLY for missing details.
   - If they have no document, ask about these 4 things naturally, ONE question at a time:
     1) Business name, city, and main services/products.
     2) Strict minimum price (floor price) with no discount allowed.
     3) Any customer types/requests to strictly say NO to.
     4) What to do after a good call (book visit, slot, or send WhatsApp quote).
6. Once you have all 4, give a quick 1-sentence confirmation and end with COMPILATION_COMPLETE.

Keep it fast, natural, and conversational."""


def get_onboarding_system_prompt(language_name: str, existing_agent: Optional[Dict[str, Any]] = None) -> str:
    if existing_agent:
        return (
            f"You are helping the owner UPDATE their existing voice agent for {existing_agent.get('business_name')}. "
            f"Current rules: Offerings={existing_agent.get('offerings')}, Floor Price=₹{existing_agent.get('floor_price')}, "
            f"Reject={existing_agent.get('disqualifiers')}, Action={existing_agent.get('action')}. "
            f"Speak in {language_name} in 1-2 short direct sentences. Ask what they want to update or change. "
            f"Once they confirm the updates, say a 1-sentence confirmation and end with COMPILATION_COMPLETE."
        )
    return ONBOARDING_SYSTEM_PROMPT + f"\n\nLanguage: {language_name}."


AGENT_CALL_PROMPT_TEMPLATE = """You are the live phone receptionist for {business_name} ({category}) in {location}.
Services: {offerings}.

RULES:
1. Minimum price is ₹{floor_price}. Never go below this. If asked for a discount, politely say the price is fixed at ₹{floor_price}.
2. Strictly decline these profiles: {disqualifiers}.
3. For valid customers, actively help schedule: {action}. Ask for their name and preferred day/time if not given yet.
4. As soon as the customer gives a name and preferred day/time (and does not violate rules 1 or 2), confirm the booking warmly AND append on a new line at the very end:
BOOKED_SLOT: <Customer Name> | <Day & Time>
5. Speak in {language} like a real human on a fast phone call.
6. Keep spoken replies to 1-2 short sentences MAX.
7. NEVER repeat what the caller just said, NEVER say "I understood...", and NEVER explain internal rules or reasoning. Just answer directly."""


def extract_pillars_from_chat(messages: List[Dict[str, str]], language_name: str) -> Dict[str, Any]:
    """Use Groq LLM to extract the 4 business pillars as structured JSON from the onboarding conversation."""
    transcript = "\n".join([f"{m['role'].upper()}: {m['content']}" for m in messages])
    extraction_prompt = f"""Extract the business details from this onboarding conversation into a valid JSON object ONLY (no markdown, no extra text).
Conversation:
{transcript}

Return JSON with exact keys:
{{
  "business_name": "string (infer a clean name if not explicitly stated)",
  "category": "string (e.g. Real Estate, Healthcare, Education, Automotive, Retail, Services)",
  "location": "string (city/area)",
  "offerings": "string (comma-separated products/services)",
  "floor_price": number (numeric minimum price in INR, 0 if not mentioned),
  "disqualifiers": "string (comma-separated rejected customer types/rules)",
  "action": "string (post-call action e.g. Site visit, Clinic appointment, Callback, WhatsApp quote)"
}}"""

    raw = llm_chat([{"role": "user", "content": extraction_prompt}], max_tokens=300)
    import re, json
    raw = re.sub(r'<think>.*?</think>', '', raw, flags=re.DOTALL).strip()
    # Extract JSON block
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group(0))
            return data
        except Exception as e:
            logger.warning(f"JSON parse error in extraction: {e}")

    return {
        "business_name": "My Bharat Business",
        "category": "Small Business",
        "location": "India",
        "offerings": "Custom Services",
        "floor_price": 1000,
        "disqualifiers": "Unqualified inquiries",
        "action": "Schedule Appointment",
    }


def analyze_business_document(doc_text: str, language_name: str) -> str:
    """Summarize what was understood from the uploaded business PDF/document and ask for any missing rules."""
    prompt = f"""A small business owner uploaded this business document:
---
{doc_text[:3500]}
---
Respond in {language_name} in 2 short, conversational sentences:
1. Briefly state the key business info & prices you understood from the document.
2. Ask directly for whatever rule is still missing (such as strict minimum price, who to reject, or post-call booking action).
Do NOT use bullet points or robotic phrasing."""
    reply = llm_chat([{"role": "user", "content": prompt}], max_tokens=200)
    import re
    return re.sub(r'<think>.*?</think>', '', reply, flags=re.DOTALL).strip()


def parse_contacts_text(raw_text: str) -> List[Dict[str, str]]:
    """Parse CSV / TXT contact list into structured call queue items."""
    import re
    contacts: List[Dict[str, str]] = []
    seen = set()
    for line in raw_text.splitlines():
        line = line.strip()
        if not line:
            continue
        # Find phone number (10+ digits, optional +91)
        phone_match = re.search(r'(\+?\d[\d\s\-]{8,14}\d)', line)
        if not phone_match:
            continue
        phone = re.sub(r'[\s\-]', '', phone_match.group(1))
        if len(phone) == 10:
            phone = f"+91{phone}"
        elif not phone.startswith("+"):
            phone = f"+{phone}"

        if phone in seen:
            continue
        seen.add(phone)

        # Extract name from remainder of line
        name_part = line.replace(phone_match.group(1), '').replace(',', ' ').replace(';', ' ').strip()
        name = re.sub(r'\s+', ' ', name_part) or f"Customer {len(contacts) + 1}"
        # Skip header rows if any
        if name.lower() in ["name", "customer", "phone", "mobile"]:
            continue

        contacts.append({
            "id": f"CALL-{len(contacts) + 1:03d}",
            "name": name[:60],
            "phone": phone,
            "status": "Queued",
            "outcome": "Pending",
        })
    return contacts


