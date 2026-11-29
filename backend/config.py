import os
from dotenv import load_dotenv

load_dotenv()

PORT = int(os.getenv("BACKEND_PORT", "8000"))

# Sarvam AI TTS (Bulbul v3 - real Indian voices)
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY", "")
SARVAM_MODEL = "bulbul:v3"
SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech"

# Groq LLM
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "qwen/qwen3.8-27b")
GROQ_BASE_URL = "https://api.groq.com/openai/v1"

# Deepgram STT
DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY", "")

# LiveKit
LIVEKIT_URL = os.getenv("LIVEKIT_URL", "")
LIVEKIT_API_KEY = os.getenv("LIVEKIT_API_KEY", "")
LIVEKIT_SECRET = os.getenv("LIVEKIT_SECRET", "")

# Language -> Sarvam speaker mapping
LANGUAGE_SPEAKERS = {
    "hi-IN": "ritu",
    "te-IN": "kavitha",
    "ta-IN": "kavitha",
    "kn-IN": "kavitha",
    "mr-IN": "ritu",
    "bn-IN": "ritu",
    "gu-IN": "ritu",
    "ml-IN": "kavitha",
    "pa-IN": "ritu",
    "en-IN": "priya",
}

# $0 Unlimited Edge-TTS Indian Neural Voices
EDGE_TTS_VOICES = {
    "hi-IN": "hi-IN-SwaraNeural",
    "te-IN": "te-IN-ShrutiNeural",
    "ta-IN": "ta-IN-PallaviNeural",
    "kn-IN": "kn-IN-SapnaNeural",
    "mr-IN": "mr-IN-AarohiNeural",
    "bn-IN": "bn-IN-TanishaaNeural",
    "gu-IN": "gu-IN-DhwaniNeural",
    "ml-IN": "ml-IN-SobhanaNeural",
    "pa-IN": "hi-IN-SwaraNeural",
    "en-IN": "en-IN-NeerjaNeural",
}
