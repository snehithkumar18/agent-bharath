import os
import json
import logging
import certifi
from dotenv import load_dotenv

os.environ["SSL_CERT_FILE"] = certifi.where()
load_dotenv(".env")

from livekit import agents
from livekit.agents import AgentSession, Agent
from livekit.plugins import openai, deepgram, silero, sarvam

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("agent-bharath-worker")

DEFAULT_PROMPT = (
    "You are the polite, respectful phone receptionist for Hyderabad Prime Realty in Gachibowli, Hyderabad. "
    "You offer 2BHK and 3BHK semi-furnished flats with modular kitchen and covered parking at a fixed minimum rent of ₹22,000/month. "
    "Bachelors and students are strictly not allowed. Speak warmly in Hindi in 2 complete sentences."
)


class AgentBharathVoiceAgent(Agent):
    def __init__(self, instructions: str) -> None:
        super().__init__(instructions=instructions)


async def entrypoint(ctx: agents.JobContext):
    logger.info(f"Agent Bharath joining room: {ctx.room.name}")

    meta = {}
    try:
        if ctx.job.metadata:
            meta = json.loads(ctx.job.metadata)
        elif ctx.room.metadata:
            meta = json.loads(ctx.room.metadata)
    except Exception as e:
        logger.warning(f"Metadata parse warning: {e}")

    language_code = meta.get("language_code", "hi-IN")
    business_name = meta.get("business_name", "Hyderabad Prime Realty")
    system_prompt = meta.get("system_prompt", DEFAULT_PROMPT)

    lang_short = language_code.split("-")[0] if "-" in language_code else "hi"
    stt_model = "nova-3" if lang_short == "te" else "nova-2"
    speaker = "kavitha" if language_code in ("te-IN", "ta-IN", "kn-IN") else "ritu"

    session = AgentSession(
        vad=silero.VAD.load(),
        stt=deepgram.STT(model=stt_model, language=lang_short if lang_short in ("hi", "te", "ta", "en") else "en"),
        llm=openai.LLM(
            base_url="https://api.groq.com/openai/v1",
            api_key=os.getenv("GROQ_API_KEY"),
            model=os.getenv("GROQ_MODEL", "qwen/qwen3.8-27b"),
            temperature=0.7,
        ),
        tts=sarvam.TTS(
            model="bulbul:v3",
            speaker=speaker,
            target_language_code=language_code,
        ),
    )

    await ctx.connect()
    await session.start(
        room=ctx.room,
        agent=AgentBharathVoiceAgent(instructions=system_prompt),
    )

    await session.generate_reply(
        instructions=f"The caller has answered the phone. Greet them warmly and respectfully on behalf of {business_name} in {meta.get('language_name', 'Hindi')} and ask how you can help."
    )


if __name__ == "__main__":
    agents.cli.run_app(
        agents.WorkerOptions(
            entrypoint_fnc=entrypoint,
            agent_name="agent-bharath-worker",
        )
    )
