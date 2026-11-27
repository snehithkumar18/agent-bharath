import os
from dotenv import load_dotenv

load_dotenv()

# Server Settings
PORT = int(os.getenv("BACKEND_PORT", "8000"))
SIMULATION_MODE = os.getenv("SIMULATION_MODE", "true").lower() == "true"

# STT Configuration (Deepgram)
DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY", "")
DEEPGRAM_MODEL = "nova-2"

# TTS Configuration (Sarvam AI for Indian regional voices)
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY", "")
SARVAM_MODEL = "bulbul:v2"
DEFAULT_SPEAKER = "anushka"  # Indian professional voice

# LLM Configuration (Groq / Llama 3.3)
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

# LiveKit WebRTC Configuration (Optional)
LIVEKIT_URL = os.getenv("LIVEKIT_URL", "")
LIVEKIT_API_KEY = os.getenv("LIVEKIT_API_KEY", "")
LIVEKIT_SECRET = os.getenv("LIVEKIT_SECRET", "")
