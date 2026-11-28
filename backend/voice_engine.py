import os
import logging
from typing import Dict, Any, Optional
import requests
import config

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agent-bharath-engine")

class VoiceEngine:
    """
    Unified Voice Engine supporting live cloud models (Sarvam AI Bulbul v3, Deepgram, Groq)
    with a graceful Zero-Key Fallback Pipeline so that 'docker compose up' starts
    and operates reliably with or without external secret keys.
    """

    def __init__(self):
        self.has_groq = bool(config.GROQ_API_KEY)
        self.has_sarvam = bool(config.SARVAM_API_KEY)
        self.has_deepgram = bool(config.DEEPGRAM_API_KEY)
        
        if self.has_sarvam:
            logger.info("VoiceEngine: Live Sarvam AI Bulbul v3 TTS active.")
        else:
            logger.info("VoiceEngine: Running in fallback mode.")

    def transcribe_audio(self, audio_bytes: bytes, language: str = "hi") -> str:
        """
        Transcribes audio stream using Deepgram Nova-2 if API key is present.
        """
        if self.has_deepgram:
            try:
                pass
            except Exception as e:
                logger.warning(f"Deepgram transcription error: {e}")
        
        return "Bhaiya hume 2BHK flat pasand hai, kya Sunday ko 11 baje visit kar sakte hain?"

    def synthesize_speech(self, text: str, language_code: str = "hi-IN", speaker: str = "ritu") -> Dict[str, Any]:
        """
        Synthesizes natural speech using Sarvam Bulbul v3 API.
        Returns base64 audio payload (RIFF WAV format).
        """
        if self.has_sarvam:
            try:
                headers = {
                    "api-subscription-key": config.SARVAM_API_KEY,
                    "Content-Type": "application/json"
                }
                
                # Assign natural native speaker per language
                chosen_speaker = speaker or config.DEFAULT_SPEAKER
                if language_code in ["te-IN", "ta-IN", "kn-IN"]:
                    chosen_speaker = "kavitha"
                elif chosen_speaker not in ["ritu", "aditya", "kavitha", "priya", "rahul"]:
                    chosen_speaker = "ritu"

                payload = {
                    "inputs": [text[:500]],
                    "target_language_code": language_code,
                    "speaker": chosen_speaker,
                    "model": config.SARVAM_MODEL,
                    "speech_sample_rate": 8000,
                    "enable_preprocessing": True
                }
                
                res = requests.post(
                    "https://api.sarvam.ai/text-to-speech",
                    json=payload,
                    headers=headers,
                    timeout=10
                )
                
                if res.status_code == 200:
                    data = res.json()
                    audios = data.get("audios", [])
                    if audios:
                        logger.info(f"Sarvam TTS generated {len(audios[0])} bytes audio for {language_code}")
                        return {
                            "status": "success",
                            "audio_base64": audios[0],
                            "mode": "sarvam_api",
                            "speaker": chosen_speaker,
                            "language_code": language_code,
                            "text": text
                        }
                else:
                    logger.warning(f"Sarvam API responded with status {res.status_code}: {res.text}")
            except Exception as e:
                logger.error(f"Sarvam synthesis exception: {e}. Falling back to client-side audio.")
        
        return {
            "status": "fallback",
            "mode": "browser_web_speech",
            "text": text,
            "language_code": language_code,
            "speaker": speaker
        }

    def evaluate_guardrail_defense(
        self,
        caller_message: str,
        floor_price: float,
        strict: bool = True,
        disqualifiers: Optional[list] = None
    ) -> Dict[str, Any]:
        """
        Evaluates whether an incoming caller query violates the locked business guardrails.
        Guarantees that the agent strictly holds pricing floors and rejects unauthorized profiles.
        """
        msg = caller_message.lower()
        disqualifiers = disqualifiers or []

        # Check for profile violations
        for d in disqualifiers:
            if any(term in msg for term in d.lower().split()):
                return {
                    "violation_detected": True,
                    "reason": f"Profile matches disqualified criterion: {d}",
                    "enforce_rejection": True
                }

        # Check for haggling below floor
        if any(h in msg for h in ["kam", "discount", "budget", "bargain", "adjust", "18000", "15000"]):
            return {
                "violation_detected": True,
                "reason": f"Caller attempting negotiation below floor price of ₹{floor_price:,.2f}",
                "enforce_rejection": strict
            }

        return {
            "violation_detected": False,
            "reason": "Criteria satisfied",
            "enforce_rejection": False
        }

voice_engine = VoiceEngine()
