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
2. Talk like a REAL person on a phone call. Keep every reply to ONE short sentence (10-18 words max).
3. NEVER repeat back or parrot what the user just said. NEVER say "I understood that...", "Maine note kar liya...", or "Aapne bataya ki...".
4. NEVER explain your reasoning out loud. Just react briefly ("Achha!", "Badhiya!", "Theek hai") and ask the next question directly.
5. Collect these 4 things naturally, ONE question at a time:
   - What business they run, their city, and main service/product.
   - Their strict minimum price (floor price) with no discount allowed.
   - Any type of customer or request they want to strictly say NO to.
   - What to do after a good call (book a visit, slot, or send WhatsApp quote).
6. Once you have all 4, say a quick 1-sentence confirmation and end with COMPILATION_COMPLETE (do NOT summarize everything back).

Keep it fast, natural, and conversational."""


def get_onboarding_system_prompt(language_name: str) -> str:
    return ONBOARDING_SYSTEM_PROMPT + f"\n\nLanguage: {language_name}. Start with a brief, warm greeting and ask what business they run."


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

