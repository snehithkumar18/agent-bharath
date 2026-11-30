# 🇮🇳 AgentBharat — Universal Voice Agent Platform for India

> **Scaler × Wispr Flow Hackathon (Round 2 Prototype)**  
> **Live Prototype:** [https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app)  
> **Theme:** Livelihoods and small business  
> **Team:** AGENT BHARATH  
> **Lead Developer:** BARKAM SNEHITH KUMAR (`snehithkumarbarkam@gmail.com`)

---

## 🚀 Overview

**AgentBharat** is an AI platform where non-technical, vernacular Indian business owners (real estate brokers, single-doctor clinics, coaching institutes, and automobile garages) can configure, guardrail, and deploy an autonomous inbound and missed-call recovery voice agent **entirely by speaking—with zero typing, zero coding, and zero prompt engineering.**

A business owner simply dictates their business rules in their native language (Hinglish, Telugu, Tamil, Marathi, English) using **Wispr Flow**. The system automatically extracts their operational rules into a standardized **4-Pillar JSON Schema**, locks strict anti-hallucination guardrails (e.g., non-negotiable price floors and policy disqualifiers), and deploys a voice representative that handles customer calls and delivers evening WhatsApp debriefs.

---

## 🏗️ System Architecture

```
[ Business Owner Speaks via Wispr Flow ]
                   │
                   ▼
     [ Universal 4-Pillar Parser ]
  ┌────────────────┼────────────────┐
  ▼                ▼                ▼
[ Pillar 1 ]     [ Pillar 2 ]     [ Pillar 3 ]     [ Pillar 4 ]
 OFFERINGS       PRICING FLOOR    QUALIFICATION    FULFILLMENT ACTION
(Catalog items) (Strict ₹ floor) (Disqualifiers)  (Visits, bookings)
  │                │                │                │
  └────────────────┴────────┬───────┴────────────────┘
                            ▼
           [ Visible Guardrail Canvas ]
         (Locked Anti-Hallucination Rules)
                            │
                            ▼
        [ In-Browser Judge Sandbox & Calling ]
       (Adversarial Stress-Testing: Haggling / Breach)
                            │
                            ▼
      [ Post-Call WhatsApp Lead Card & 30s Audio ]
```

---

## ⚡ Quickstart (One-Command Launch)

As required by the hackathon, **this app starts with no secret keys required**. It includes a graceful zero-key simulation pipeline so evaluators can run and test the complete end-to-end prototype immediately:

```bash
# 1. Clone repository
git clone https://github.com/your-username/agent-bharath.git
cd agent-bharath

# 2. Start both frontend and backend in one command
docker compose up --build
```

* **Frontend UI:** Open [http://localhost:3000](http://localhost:3000)
* **Backend API:** Open [http://localhost:8000/docs](http://localhost:8000/docs)

*(Optional: If you wish to connect live cloud APIs for Sarvam, Deepgram, or Groq, simply populate `.env` based on `.env.example`).*

---

## 🧪 Judge Evaluation & Test Walkthrough

The prototype includes a complete, end-to-end interactive workflow designed for judges to stress-test:

### Step 1: Voice Setup Studio (Creator View)
1. Open [http://localhost:3000](http://localhost:3000).
2. Dictate business rules by speaking, or click any of the 4 pre-configured Indian industry presets:
   * **Real Estate Broker:** Indore Prime Realty (2BHK flat, ₹22,000 fixed rent, strictly family only).
   * **Dental Clinic:** Dr. Verma Dental Centre (OPD appointments, ₹500 consultation floor).
   * **Coaching Center:** Lakshya JEE Academy (Class 10 CBSE, ₹3,500/month floor).
   * **Auto Garage:** SpeedCraft Car Service (₹2,499 base service floor).
3. Observe the right-hand **Locked Guardrail Canvas** dynamically update with non-negotiable price limits and negative constraints.
4. Click **"Lock Guardrails & Enter Judge Sandbox"**.

### Step 2: The In-Browser Judge Sandbox
Test whether the agent upholds its locked guardrails when subjected to adversarial caller behavior:
* **Haggling Attack:** The simulated caller attempts to force a ₹4,000 discount below the floor price.  
  👉 *Verification:* The agent firmly refuses and holds the exact floor price without conceding.
* **Policy Breach Attack:** A bachelor caller attempts to rent the family-only property.  
  👉 *Verification:* The agent politely but strictly declines based on the owner's locked policy.
* **Legitimate Booking:** The caller satisfies all conditions.  
  👉 *Verification:* The agent schedules the visit and triggers post-call dispatch.

### Step 3: WhatsApp Action Hub & 8:00 PM Audio Debrief
* Inspect the simulated **WhatsApp Lead Alert Card** generated for the business owner with verified budget and appointment status.
* Click **Play** on the **30-Second Audio Debrief Player** to hear the personal audio secretary summarize the day's call outcomes.
* Test the **Voice-Back Bar** by typing/speaking *"Shift Sunday meeting to 3 PM"* to see the card state update dynamically.

---

## 🛠️ Technology Stack

* **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Web Audio API, Web Speech Synthesis.
* **Backend:** Python 3.11, FastAPI, Pydantic, Uvicorn.
* **Voice Pipeline Integration:**
  * **Input & Dictation:** Wispr Flow + Web Speech Recognition.
  * **Prototype Voice Output (TTS — `$0` Unlimited):** Microsoft Edge Neural TTS (`edge-tts`) with browser Web Speech fallback, used in this public hackathon prototype so evaluators can test unlimited calls without credit limits.
  * **Production Voice Output (Roadmap):** Ultra-realistic, low-latency regional neural voices (**Sarvam AI Bulbul / ElevenLabs**) will be enabled for real production deployments.
  * **Speech-to-Text (STT):** Deepgram Nova-2.
  * **Reasoning LLM:** Groq (`qwen/qwen3.8-27b`).
* **Containerization:** Multi-stage Dockerfiles & Docker Compose.

---

## 📄 License & Team

Built for the **Scaler × Wispr Flow "Build for Bharat" Hackathon 2026**.  
Team: **AGENT BHARATH** (BARKAM SNEHITH KUMAR).
