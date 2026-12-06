# 🎬 60–90 Second Demo Script & Recording Notes

> **Goal:** Crisp 60–90 second technical walkthrough tailored for engineering recruiters, AI/GenAI reviewers, and founders.  
> **Live URL:** [https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app)

---

## Pre-Recording Checklist (30 Seconds Before Hit Record)
1. Use Chrome or Edge (needed for browser `SpeechRecognition` / `SpeechSynthesis`).
2. Wake up the Render API first by visiting `https://agent-bharath-five.vercel.app` (app pre-warms `/api/health` on load).
3. Keep mic permission allowed on `https://agent-bharath-five.vercel.app`.
4. Have `README.md` open in a second browser tab on GitHub to end on the Mermaid architecture diagram.

---

## Shot-by-Shot Script (Target: ~75–85 Seconds)

### `[0:00 – 0:12]` 1. Open Live App & Sign Into Hyderabad Demo Account
- **On Screen:** Open `https://agent-bharath-five.vercel.app`. Point out the **`HD Voice (Sarvam AI)`** badge in the top navigation bar, then click **1-Click Demo Account Login** (`demo@agentbharath.in`).
- **Voiceover:**  
  *"AgentBharat is a voice-first AI phone receptionist for Indian SMBs. I'll log into the seeded Hyderabad Prime Realty demo workspace — notice it defaults to Sarvam AI Bulbul v3 HD voice over SSE streaming."*

### `[0:12 – 0:25]` 2. Open Voice Test Sandbox (`3. Test Agent`)
- **On Screen:** Click **3. Test Agent** in the header bar. Click **Start Live Voice Test Call** and pause while the Hindi greeting plays out loud.
- **Voiceover (cue before audio):**  
  *"Let's start a live voice call and test an adversarial discount request."*

### `[0:25 – 0:48]` 3. Speak Request & Show Agent Answering with Guardrails
- **On Screen:** Click **Speak as Customer** and say: *"Bhaiya 18,000 mein de do, discount chahiye."* (Or click **Test Haggling Attack** if recording without mic). Let the streaming text appear first, then let Sarvam AI voice speak the Hindi refusal holding the `₹22,000` floor price and `haggling_blocked` status badge.
- **Voiceover (only after AI finishes speaking):**  
  *"Groq streams the text turn via SSE first, then sentence-level Sarvam MP3 chunks queue back-to-back while enforcing the ₹22,000 non-negotiable rent floor."*

### `[0:48 – 1:05]` 4. Show Zero-Key / Credit-Exhaustion Failover
- **On Screen:** Click the **`HD Voice (Sarvam AI)`** badge (or show the **Free Voice ($0)** switch / zero-key Docker terminal output) and run a follow-up turn (*"Okay, ₹22,000 is fine, book Sunday 11 AM for Rahul Verma"*). Show `BOOKED_SLOT` updating the Confirmed Slots panel and WhatsApp card link.
- **Voiceover:**  
  *"If Sarvam credits hit a 402/429 quota error or the app boots with zero API keys under Docker, it fails over cleanly to Free Voice Edge-TTS and browser speech without breaking the call — and extracts `BOOKED_SLOT` for WhatsApp dispatch."*

### `[1:05 – 1:20]` 5. End on the System Architecture Diagram
- **On Screen:** Switch to the GitHub repository tab scrolled to the **System Architecture (Mermaid diagram)** + **"What is Real vs Mocked"** table in `README.md`.
- **Voiceover:**  
  *"Here is the full request path: browser Web Speech and SSE audio queue on React + TypeScript, FastAPI streaming and credit-circuit-breaker on Python, Groq + Sarvam in production, and zero-key deterministic fallbacks for local evaluation. Thanks for watching."*

---

## Recording & Publishing Notes
* **Why `demo@agentbharath.in`:** Uses the pre-seeded `हैदराबाद प्राइम रियल्टी (Hyderabad Prime Realty)` agent (`hi-IN`, `₹22,000` floor, bachelor disqualifier) in `backend/main.py` so judges do not spend 40 seconds uploading a PDF before hearing a live call.
* **No Mic Fallback:** If browser mic capture is unavailable in a VM, `Test Haggling Attack` and `Test Book Slot` hit the exact same `/api/stream/test-call` endpoint.
* **Audio Clarity Rule:** Stay silent while Sarvam / Edge-TTS is speaking so reviewers can hear the actual Hindi latency and pronunciation cleanly.
