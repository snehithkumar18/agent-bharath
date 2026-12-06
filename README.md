# AgentBharat — Voice-First AI Receptionist & Guardrail Platform

[![CI](https://github.com/snehithkumar18/agent-bharath/actions/workflows/ci.yml/badge.svg)](https://github.com/snehithkumar18/agent-bharath/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20App-agent--bharath--five.vercel.app-4f46e5?style=flat-square&logo=vercel)](https://agent-bharath-five.vercel.app)
[![Demo Video](https://img.shields.io/badge/Demo%20Video-YouTube-dc2626?style=flat-square&logo=youtube)](https://youtu.be/rXz9owK8M8M)
[![Docker](https://img.shields.io/badge/Docker-Zero--Key%20Ready-059669?style=flat-square&logo=docker)](#local-quickstart-zero-keys-required)

**A voice-first AI phone receptionist for Indian small businesses (real estate, clinics, coaching, garages) that compiles spoken business rules or brochure PDFs into a multilingual voice agent with locked floor-price guardrails.**  
**Built with React 18 + TypeScript + Vite (`frontend/`), Python FastAPI (`backend/`), Groq LLM (`qwen/qwen3.8-27b`), Sarvam AI (`bulbul:v3` MP3 TTS), and Server-Sent Events (SSE) progressive sentence streaming.**  
**Starts cleanly with zero API keys via deterministic LLM fallbacks + `$0 Edge-TTS` / Browser Web Speech, and automatically fails over mid-call if Sarvam AI credits hit `401/402/403/429`.**

* **Live Deployment:** [https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app) *(Verified HTTP `200` on 2026-12-06; backed by Render FastAPI at `https://agent-bharath.onrender.com`)*
* **Demo Video:** [https://youtu.be/rXz9owK8M8M](https://youtu.be/rXz9owK8M8M) *(2m 57s hackathon cut)* • **60–90s Script & Notes:** [`docs/DEMO_SCRIPT_60_90S.md`](docs/DEMO_SCRIPT_60_90S.md) *(`[verify]` — 60–90s re-cut script ready to record)*
* **Demo Account:** Click **1-Click Demo Account Login** (`demo@agentbharath.in` / `demo123`) to inspect the pre-seeded **Hyderabad Prime Realty** Hindi agent (`₹22,000` rent floor, family-only policy).

![AgentBharat Live Voice Flow — Hyderabad Prime Realty Guardrail Check](./docs/assets/voice-flow-preview.png)

---

## What is Real vs Mocked

| Capability | Status | Exact Implementation & Limits |
|---|---|---|
| **Voice Output (TTS)** | **Real + Auto-Fallback** | Calls Sarvam AI `bulbul:v3` (`output_audio_codec: "mp3"`) via HTTP in `backend/voice_engine.py`, streamed sentence-by-sentence over SSE. On `401/402/403/429`, quota errors, or missing `SARVAM_API_KEY`, a circuit breaker shifts that turn and subsequent turns to `edge-tts`, then Browser `window.speechSynthesis`. |
| **LLM Reasoning & PDF Parsing** | **Real + Deterministic Fallback** | Uses Groq Chat Completions (`reasoning_effort: "none"` for Qwen) + `pypdf` PDF text extraction (`POST /api/upload-document`). When `GROQ_API_KEY` is unset, falls back to keyword-routed responses in `_zero_key_llm_fallback()`. |
| **Voice Input (STT / Mic)** | **Real in Browser; Worker `[verify]`** | Web app uses Browser `SpeechRecognition` / `webkitSpeechRecognition` (`startWisprDictation` in `App.tsx`, Chrome/Edge). A separate `livekit_worker.py` script configures Deepgram + Silero VAD + LiveKit Agents (`[verify]` — not exercised in web CI). |
| **Guardrails & Slot Booking** | **Prompt-Guided + Keyword Checks** | Injects `floor_price`, `working_hours`, and `disqualifiers` into the system prompt (`AGENT_CALL_PROMPT_TEMPLATE`), classifies turns by caller keywords (`haggling_blocked` / `disqualified`), and parses `BOOKED_SLOT: <Name> \| <Time>` markers from replies. |
| **Auth, Agents & Persistence** | **Seeded In-Memory Mock** | `users_db` and `compiled_agents` live in Python dictionaries (`backend/main.py`) pre-seeded with Hyderabad Hindi & Telugu demos. No external database; state resets on API restart. |
| **WhatsApp Lead Alerts & Audio Debrief** | **Deep-Link Real; Auto-Push Optional** | Generates real `https://wa.me/<number>?text=...` links in the UI and synthesizes on-demand audio debriefs via `/api/tts`. Optional server-side send via CallMeBot / Twilio API is disabled unless env keys are set. |
| **PSTN / SIP Outbound Calling** | **Env-Gated / Simulated Queue** | `POST /api/calls/outbound` and `/api/campaign/start` attempt Twilio Programmable Voice or LiveKit SIP if credentials are present (`[verify]`); otherwise return fallback/scheduled queue states for browser testing. |

---

## System Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser Client (React 18 + TypeScript + Vite)"]
        Mic["SpeechRecognition<br/>(isFinal 160ms Auto-Send)"]
        UI["UI & Guardrail State"]
        SSEClient["SSE ReadableStream<br/>Chunked Audio Queue"]
        WebSpeech["Browser Web Speech<br/>(Last-Resort Fallback)"]
    end

    subgraph API["FastAPI Backend (Python 3.11)"]
        Stream["/api/stream/* & /api/test-call"]
        LLMRouter["llm_chat()<br/>(Groq + Zero-Key Fallback)"]
        TTSRouter["tts_speak() / stream_tts_chunks()<br/>(Circuit Breaker + LRU Cache)"]
        MemDB[("In-Memory Store<br/>users_db, compiled_agents")]
    end

    subgraph CloudAI["Cloud Inference (When Keys Set)"]
        Groq["Groq API<br/>(qwen/qwen3.8-27b)"]
        Sarvam["Sarvam AI API<br/>(bulbul:v3 MP3)"]
    end

    subgraph Failover["Zero-Key / Quota Failover"]
        DetLLM["_zero_key_llm_fallback()"]
        EdgeTTS["edge-tts Neural MP3 ($0)"]
    end

    subgraph Optional["Env-Gated External Services [verify]"]
        SIP["Twilio / LiveKit SIP Worker"]
        WA["wa.me Deep Link / Twilio WA"]
    end

    Mic --> Stream
    Stream --> LLMRouter
    Stream --> MemDB
    LLMRouter -->|GROQ_API_KEY present| Groq
    LLMRouter -->|Missing key / error| DetLLM
    Stream --> TTSRouter
    TTSRouter -->|SARVAM_API_KEY active| Sarvam
    TTSRouter -->|401/402/403/429 or no key| EdgeTTS
    Stream -->|SSE meta + MP3 chunks| SSEClient
    SSEClient -->|fallback status| WebSpeech
    SSEClient --> UI
    API -.->|Optional credentials| SIP
    UI -.-> WA
```

---

## 60–90 Second Demo Script

Full shot list and recording checklist live in [`docs/DEMO_SCRIPT_60_90S.md`](docs/DEMO_SCRIPT_60_90S.md). Summary flow:

1. **`0:00–0:12`** Open [https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app), note the **`HD Voice (Sarvam AI)`** badge, click **1-Click Demo Account Login** (`Hyderabad Prime Realty`).
2. **`0:12–0:25`** Click **3. Test Agent** -> **Start Live Voice Test Call** and hear the Hindi greeting.
3. **`0:25–0:48`** Speak (or click **Test Haggling Attack**): ask for `₹18,000` rent -> watch SSE stream text first and Sarvam HD voice reject the discount while holding `₹22,000` (`haggling_blocked`).
4. **`0:48–1:05`** Show the zero-key / quota failover path switching cleanly to **`Free Voice ($0)`**, then book a `Sunday 11:00 AM` slot and inspect `BOOKED_SLOT` + WhatsApp link.
5. **`1:05–1:20`** End on the Mermaid architecture diagram and Real-vs-Mocked table in `README.md`.

*(Existing full hackathon recording: [https://youtu.be/rXz9owK8M8M](https://youtu.be/rXz9owK8M8M); 60–90s trimmed cut marked `[verify]` until recorded.)*

---

## Tech Stack

* **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons (`frontend/src/App.tsx`)
* **Backend:** Python 3.11, FastAPI, Pydantic, `requests` HTTP connection pooling, `pypdf`, `edge-tts` (`backend/main.py`, `backend/voice_engine.py`)
* **Testing & CI:** `pytest`, `ruff`, `mypy`, ESLint, `tsc`, GitHub Actions (`.github/workflows/ci.yml`)
* **Deployment:** Vercel (frontend static build + SPA rewrites), Render (`render.yaml` / backend API), Docker Compose (`docker-compose.yml`)

---

## Local Quickstart (Zero Keys Required)

### Option 1: Docker Compose (One Command)
```bash
git clone https://github.com/snehithkumar18/agent-bharath.git
cd agent-bharath
docker compose up --build
```
* **Frontend UI:** [http://localhost:3000](http://localhost:3000)
* **Backend Swagger Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

*(Optional: copy `.env.example` to `.env` and populate `GROQ_API_KEY` and `SARVAM_API_KEY` for cloud inference and HD TTS. Without `.env`, the app starts using deterministic fallbacks and free TTS.)*

### Option 2: Run Tests & Checks Locally
```bash
# Backend lint, syntax/type checks & pytest
cd backend
pip install -r requirements.txt pytest ruff mypy
ruff check . --select E9,F63,F7,F82,F401,F841
pytest tests -v

# Frontend lint, typecheck & production build
cd ../frontend
npm ci
npm run lint
npm run typecheck
npm run build
```

---

## Project Structure & Documentation

```text
├── .github/workflows/ci.yml     # Backend (ruff, mypy/py_compile, pytest) + Frontend (eslint, tsc, build)
├── backend/
│   ├── main.py                  # FastAPI routes, SSE streams, seeded Hyderabad demos, Twilio/WA hooks
│   ├── voice_engine.py          # Groq LLM client, Sarvam MP3 TTS + credit circuit breaker, Edge-TTS fallback
│   ├── config.py                # Env settings and Indian language voice mappings
│   ├── models.py                # Pydantic schemas for guardrails and simulation
│   ├── livekit_worker.py        # Optional LiveKit Agents + Deepgram + Silero VAD worker [verify]
│   └── tests/                   # Pytest API & unit tests
├── frontend/
│   ├── src/App.tsx              # Voice onboarding, SSE audio queue, test-call sandbox, WhatsApp hub
│   └── eslint.config.mjs        # ESLint configuration
├── docs/
│   ├── assets/voice-flow-preview.png
│   ├── DEMO_SCRIPT_60_90S.md    # Concise 60-90s engineering demo script
│   ├── PRODUCTION_ROADMAP.md    # Planned production telco / UPI scaling notes
│   └── AgentBharat_Pitch_Deck.pdf
└── docker-compose.yml
```

*(Note: Early hackathon context and macro market estimates appear in [`docs/AgentBharat_Pitch_Deck.pdf`](docs/AgentBharat_Pitch_Deck.pdf) and [`docs/PRODUCTION_ROADMAP.md`](docs/PRODUCTION_ROADMAP.md) `[verify]`.)*
