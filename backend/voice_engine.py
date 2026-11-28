import logging
import requests
import config
from typing import Dict, Any, Optional, List

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agentbharath")


def tts_speak(text: str, language_code: str = "hi-IN") -> Dict[str, Any]:
    """Call Sarvam AI Bulbul v3 TTS. Returns base64 WAV audio."""
    if not config.SARVAM_API_KEY:
        return {"status": "fallback", "mode": "browser", "text": text}

    speaker = config.LANGUAGE_SPEAKERS.get(language_code, "ritu")
    try:
        res = requests.post(
            config.SARVAM_TTS_URL,
            json={
                "inputs": [text[:500]],
                "target_language_code": language_code,
                "speaker": speaker,
                "model": config.SARVAM_MODEL,
                "speech_sample_rate": 8000,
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
                return {
                    "status": "success",
                    "audio_base64": audios[0],
                    "speaker": speaker,
                    "language_code": language_code,
                }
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


ONBOARDING_SYSTEM_PROMPT = """You are AgentBharat's onboarding assistant. You are having a friendly, warm VOICE CONVERSATION with an Indian small business owner who wants to create a voice calling agent for their business.

CRITICAL RULES:
1. Speak in the SAME language the user speaks (Hindi, Telugu, Tamil, Kannada, etc). If they speak Hinglish, respond in Hinglish.
2. Be warm, conversational, and natural - like a friendly business consultant on a phone call. Use filler words naturally ("Arey wah!", "Bahut badhiya!", "Chalo theek hai").
3. Keep responses SHORT (2-3 sentences max) since this is a voice conversation.
4. You need to extract exactly 4 things from the user, ONE AT A TIME through natural conversation:
   - PILLAR 1: Business name, type, location, and what services/products they offer
   - PILLAR 2: Their strict minimum price (floor price) below which NO discount should ever be given
   - PILLAR 3: What type of customers or requests they want to strictly REJECT (dealbreakers)
   - PILLAR 4: What action to take after a successful call (schedule visit, book appointment, send quote)
5. After each user response, acknowledge warmly, then naturally transition to the next pillar.
6. When you have ALL 4 pillars, say "COMPILATION_COMPLETE" at the very end of your message and summarize what you captured.
7. NEVER ask for more than one pillar at a time.
8. If the user's first message is about their business, treat that as Pillar 1 and move to Pillar 2.

You are currently greeting the user for the first time. Start with a warm greeting in their language and ask them to tell you about their business."""


def get_onboarding_system_prompt(language_name: str) -> str:
    return ONBOARDING_SYSTEM_PROMPT + f"\n\nThe user selected {language_name} as their language. Greet and speak in {language_name}."


AGENT_CALL_PROMPT_TEMPLATE = """You are a professional voice calling agent for {business_name} ({category}).
Location: {location}
Services: {offerings}

STRICT RULES (NEVER VIOLATE):
1. The minimum price is ₹{floor_price}. NEVER offer any discount below this. If the caller asks for a lower price, politely but FIRMLY refuse.
2. These profiles are STRICTLY REJECTED: {disqualifiers}. If the caller matches any of these, politely decline service.
3. For qualified leads, schedule: {action}
4. Speak naturally in {language}. Be professional but warm.
5. Always introduce yourself when the call starts.
6. Keep responses concise (2-3 sentences) since this is a phone call.
7. If the caller gets aggressive about pricing, hold firm. Say the price is set by the owner and cannot be changed.

Start by greeting the caller warmly."""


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

