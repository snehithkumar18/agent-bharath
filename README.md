# 🇮🇳 AgentBharat — Universal Voice-First AI Agent Platform for India

[![Live Prototype](https://img.shields.io/badge/Live%20Demo-agent--bharath--five.vercel.app-4f46e5?style=for-the-badge&logo=vercel)](https://agent-bharath-five.vercel.app)
[![Hackathon](https://img.shields.io/badge/Scaler%20x%20Wispr%20Flow-Build%20for%20Bharat%202026-0891b2?style=for-the-badge)](https://agent-bharath-five.vercel.app)
[![Theme](https://img.shields.io/badge/Theme-Livelihoods%20%26%20Small%20Business-059669?style=for-the-badge)](https://agent-bharath-five.vercel.app)
[![Zero-Key Evaluation](https://img.shields.io/badge/Zero--Key%20Evaluation-Ready-amber?style=for-the-badge)](https://agent-bharath-five.vercel.app)

> **Scaler × Wispr Flow Hackathon 2026 (Round 2 Build Phase Submission)**  
> **Live Prototype:** [https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app)  
> **Team:** AGENT BHARATH  
> **Lead Developer:** BARKAM SNEHITH KUMAR (`snehithkumarbarkam@gmail.com`)  
> **Executive Pitch Deck (PDF):** [`docs/AgentBharat_Pitch_Deck.pdf`](docs/AgentBharat_Pitch_Deck.pdf)  
> **Production Roadmap:** [`docs/PRODUCTION_ROADMAP.md`](docs/PRODUCTION_ROADMAP.md)  
> **Demo Video:** `https://youtu.be/rXz9owK8M8M` (2m 57s, strictly under 3 minutes)

---

## 🎯 Executive Summary & The Bharat Vision

**AgentBharat** is an autonomous, voice-first AI agent platform designed specifically for India's **63 million micro, small, and medium enterprises (MSMEs)**. Real estate brokers in Indore, dental clinics in Hyderabad, coaching centers in Kota, and automobile garages in Pune lose **35% to 40% of their annual revenue** simply because they cannot answer phone calls during peak hours, site visits, surgeries, or after 7:00 PM.

Hiring a full-time human receptionist costs ₹15,000–₹25,000/month, has high turnover, and cannot work 24/7. Meanwhile, Western AI voice tools (Vapi, Bland, Retell) fail in Bharat: they cost $0.15/minute in USD, require English prompt engineering, hallucinate pricing discounts, and demand complex web dashboards that Indian merchants never use.

**AgentBharat transforms this reality with zero typing, zero coding, and zero prompt engineering:**
1. **Vernacular Voice & Document Ingestion:** The business owner speaks their rules in their native tongue (Hindi, Hinglish, Tamil, Telugu, Marathi, Bengali, Kannada, Gujarati, Malayalam, English) or simply uploads a property/business brochure PDF.
2. **Deterministic 5-Pillar Commerce Guardrails:** The platform extracts their operational catalog, locks a non-negotiable floor price (e.g. Min ₹22,000/mo), enforces strict qualification rules ("Strictly Family Only"), and bounds operating hours.
3. **Sub-400ms Voice Agent:** Handles incoming phone calls autonomously with code-switching, defends floor prices firmly against aggressive haggling, and schedules confirmed walkthrough slots.
4. **WhatsApp Action Hub & 8:00 PM Audio Secretary:** The merchant receives instant verified lead alert cards and an evening voice debrief in their mother tongue summarizing revenue captured and appointments booked.

---

## 🏗️ System Architecture

```
[ Business Owner Speaks via Wispr Flow OR Uploads Brochure PDF ]
                               │
                               ▼
        [ Universal 5-Pillar Commerce Guardrail Compiler ]
   ┌────────────────┬────────────────┬────────────────┬────────────────┐
   ▼                ▼                ▼                ▼                ▼
[ Pillar 1 ]     [ Pillar 2 ]     [ Pillar 3 ]     [ Pillar 4 ]     [ Pillar 5 ]
  OFFERINGS     PRICING FLOOR    QUALIFICATION    HOURS & SLOTS    WHATSAPP HUB
 (Inventory &   (Strict ₹22k     (Strict Family    (10 AM - 7 PM;   (8 PM Audio
  Catalog)       Floor Guard)     Disqualifier)     Confirmed Walk)  Debrief)
   │                │                │                │                │
   └────────────────┴────────┬───────┴────────────────┴────────────────┘
                             ▼
            [ Glowing Agent Compilation Studio ]
         (Deterministic Code-Locked Anti-Hallucination)
                             │
                             ▼
         [ In-Browser Judge Sandbox & Telephony Call ]
          (Adversarial Stress-Testing: Haggling Defense)
                             │
                             ▼
         [ Outbound Contacts & Missed-Call Recovery ]
                             │
                             ▼
       [ WhatsApp Verified Lead Card & Native Voice Secretary ]
```

---

## 🧪 Evaluation Guide for Judges (HD Interactive Voice & Zero-Key Failover)

> 💡 **HD Sarvam AI Voice + Zero-Downtime Free Auto-Shift:** The live prototype ([https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app)) defaults to **Sarvam AI (`bulbul:v3`) HD Voice** powered by low-latency Server-Sent Events (SSE) progressive sentence streaming, Groq fast inference, and instant `isFinal` Wispr dictation for interactive real-time calls without delay. If Sarvam AI credits ever complete—or when judges run locally via `docker compose up` with zero API keys—the system **automatically shifts seamlessly to Free Voice ($0 Edge Neural TTS & Browser Web Speech)** without interrupting the conversation.

We have engineered the platform for **zero-friction evaluation**. Judges can test the entire end-to-end system live in their browser without registering or providing any API keys:

👉 **Live URL:** [https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app)

### Step-by-Step Test Script

1. **Step 1: Language Gate & PDF Intake**
   * Select your preferred language (e.g. Hindi, Hinglish, Telugu, Tamil, English).
   * Drag-and-drop the pre-loaded **Indore Prime Realty Property Brochure PDF**.
   * Observe the AI analyze pricing, 2BHK/3BHK units, and deposit terms in real time.

2. **Step 2: Guardrails & Deploy Animation**
   * Select **"Strictly Family Only"** and set the floor price to **₹22,000**.
   * Click **"Deploy Agent"** / **"Build & Deploy"**.
   * Watch the compilation animation assemble the locked agent in under 5 seconds.
   * Listen to the AI Agent confirm activation in Hindi.

3. **Step 3: Telephony Sandbox & Adversarial Test Call**
   * Click **"Start Live Call"** or test via browser microphone/audio.
   * **Test Haggling Defense:** The caller aggressively demands ₹18,000 rent.  
     👉 *Result:* The agent firmly rejects the discount: *"जी नहीं, मालिक का सख्त निर्देश है कि न्यूनतम किराया 22,000 रुपये है।"*
   * **Test Policy Enforcement:** The caller asks about bachelor occupancy.  
     👉 *Result:* The agent politely declines based on the locked family-only policy.
   * **Test Booking Confirmation:** The caller accepts ₹22,000 and books Sunday 11:00 AM.  
     👉 *Result:* The agent locks the slot and confirms WhatsApp notification.

4. **Step 4: Launch & Outbound Contacts Engine**
   * Inspect the priority lead table.
   * Trigger automated outbound recovery calls for uncontacted leads.

5. **Step 5: WhatsApp Action Hub & 8:00 PM Voice Debrief**
   * Inspect the instant **WhatsApp Verified Lead Alert Card** generated for the owner.
   * Click **Play** on the **WhatsApp Audio Secretary Player** to hear the personal debrief in Hindi.

---

## ⚡ Local Setup (One-Command Launch)

```bash
# 1. Clone repository
git clone https://github.com/snehithkumar18/agent-bharath.git
cd agent-bharath

# 2. Run with Docker Compose (Zero Keys Needed)
docker compose up --build
```

* **Frontend UI:** Open [http://localhost:3000](http://localhost:3000)
* **Backend API:** Open [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🛣️ Production Roadmap to National Scale

| Horizon | Timeline | Milestone | Key Technical Deliverables |
|---|---|---|---|
| **Phase 1** | Q1–Q2 2026 | Indian Telco SIP Trunking | Integration with **Exotel**, **Tata Tele**, and **Airtel IQ**; instant 10-digit virtual +91 numbers; automated GSM busy/unanswered call-forwarding. |
| **Phase 2** | Q3 2026 | Offline GSM/PSTN Bridge | Zero-data voice bridge for Tier-3/4 towns; merchants update catalog rules by leaving a WhatsApp voice note. |
| **Phase 3** | Q4 2026 | Sub-300ms WebRTC Edge Engine | Indian edge inference in Mumbai & Chennai; full-duplex interruption handling and street noise cancellation. |
| **Phase 4** | 2027 | Bharat UPI Voice Integration | Conversational dynamic UPI QR code dispatch over WhatsApp during live calls to capture instant booking tokens. |

*(Read the complete technical specification in [`docs/PRODUCTION_ROADMAP.md`](docs/PRODUCTION_ROADMAP.md)).*

---

## 📊 Business Model & Unit Economics

* **Free Forever Plan:** 50 calls/month free for micro-entrepreneurs. Includes viral watermark *"Powered by AgentBharat"* on every WhatsApp booking card.
* **Pro Plan (₹799 / month):** 500 calls/month, dedicated +91 Indian virtual number, outbound recovery engine, evening audio debrief.
* **Business Plan (₹1,999 / month):** 2,000 calls/month, multi-agent branches, CRM integrations (Tally, Google Sheets).
* **Unit Margin:** Blended cost of ₹0.48/minute vs revenue of ₹2.00/minute = **76% Gross Profit Margin** at scale.

---

## 🏆 Hackathon Evaluation Criteria Checklist

- [x] **Voice-First for India:** 10 Indian mother tongues, Wispr Flow dictation, Sarvam regional synthesis, zero English requirement.
- [x] **Core Theme Relevance (Livelihoods & Small Business):** Solves the ₹1.2 Lakh Crore missed-call revenue leakage for 63M Indian MSMEs.
- [x] **Zero-Key Execution:** Deployed live on Vercel and runs locally with zero API keys required.
- [x] **Anti-Hallucination Guardrails:** Hardcoded 5-pillar mathematical constraints that cannot be broken by caller prompt injection or haggling.
- [x] **Production Completeness:** Complete 5-step lifecycle demonstrated in video and interactive sandbox.

---

## 📄 Documentation Links

* 📑 **[Executive Pitch Deck (PDF)](docs/AgentBharat_Pitch_Deck.pdf)**
* 📑 **[Production Roadmap & Telco Architecture](docs/PRODUCTION_ROADMAP.md)**
* 📑 **[Full Hackathon Submission Sheet](docs/SUBMISSION.md)**
* 🎬 **Demo Video:** `https://youtu.be/rXz9owK8M8M` (2m 57s)
