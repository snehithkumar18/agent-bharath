# 📊 AgentBharat — Executive Pitch Deck

> **Scaler × Wispr Flow Hackathon 2026 • Round 2 Build Phase Submission**  
> **Theme:** Livelihoods & Small Business  
> **PDF Deck:** [`docs/AgentBharat_Pitch_Deck.pdf`](AgentBharat_Pitch_Deck.pdf)  
> **Live Prototype:** [https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app)  
> **GitHub:** [https://github.com/snehithkumar18/agent-bharath](https://github.com/snehithkumar18/agent-bharath)

---

## 1. Problem and Solution (Mandated Topic 1)
* **Who Has the Problem:** India's 63 million small business owners (real estate brokers, single-doctor clinics, coaching academies, auto repair garages) miss **35%–40% of their customer phone calls** because they are physically serving in-store clients, conducting site visits, or busy after 7 PM. Every missed call is lost revenue directly captured by local competitors.
* **Why Existing Alternatives Fail:**
  - *Full-time Human Receptionist:* Costs ₹15,000–₹25,000/month ($200–$300), high churn, lacks 24/7 coverage, and makes unauthorized pricing concessions when pressured.
  - *Western SaaS Voice Bots (Vapi, Bland, Retell):* Cost $0.12–$0.25/min in USD, require complex English prompt engineering and desktop dashboards, and hallucinate discounts under haggling.
* **How AgentBharat Solves It:**
  - **Zero-Typing Voice/PDF Onboarding:** Merchants dictate rules in their native tongue (Hindi, Hinglish, Tamil, Telugu, etc.) or drag-and-drop a business brochure.
  - **Deterministic 5-Pillar Commerce Guardrails:** Hardcodes non-negotiable floor prices (e.g., ₹22,000) and strict binary policies ("Strictly Family Only") in code.
  - **Autonomous Phone Handling:** Answers calls in 10 Indian languages with natural code-switching and zero discount leakage.
  - **WhatsApp Action Hub & Evening Voice Debrief:** Sends instant verified lead cards and an 8:00 PM personal audio summary to the owner's WhatsApp.

---

## 2. Who It Is For & Market Size (Mandated Topic 2)
* **Target Users:**
  1. *Real Estate Brokers (1.8M in India):* 50+ calls/day for rental flats while conducting site walkthroughs.
  2. *Single-Doctor Clinics & Dentists (800,000 in India):* Inability to answer appointment calls during procedures or surgeries.
  3. *Coaching Institutes & Tutors (1.2M in India):* Inquiries flood in during lecture hours when teachers cannot pick up.
  4. *Automobile Garages (1.5M in India):* Mechanics with grease on hands unable to handle customer calls.
* **Market Sizing (TAM / SAM / SOM):**
  - **TAM (Total Addressable Market):** 63 Million MSMEs across India.
  - **SAM (Serviceable Available Market):** 12.5 Million high-call-volume service businesses.
  - **SOM (Serviceable Obtainable Market):** 250,000 businesses in Tier 1 and Tier 2 cities in Years 1–2.
  - **Annual Revenue Leakage Recovered:** ₹1.2 Lakh Crore ($15 Billion) in uncaptured Indian small business revenue.

---

## 3. What It Depends On & What Happens If Tools Get Costly or Fail (Mandated Topic 3)
| Component / Layer | Primary Provider | Zero-Downtime Fallback Architecture (If Tool Stops Working) | Cost Escalation Mitigation (If Tool Gets Costly) |
|---|---|---|---|
| **Speech-to-Text (ASR)** | Wispr Flow API / Deepgram Nova-2 | Instant fallback to **Browser Web Speech API** or local self-hosted **Whisper-large-v3** container. | Quantized **Whisper-base ONNX** runs on edge at ₹0.00 incremental cost. |
| **LLM Reasoning & Rules** | Groq Llama-3.3-70B (Sub-200ms) | Hot-failover to **OpenRouter, DeepSeek-V3, or Cloudflare Workers AI** with prompt caching. | Fine-tuned self-hosted **Llama-3-8B on AWS Inferentia2** reduces per-token cost by 80%. |
| **Text-to-Speech (TTS)** | Sarvam AI (Bulbul:v3) / Cartesia | Graceful fallback to **Browser SpeechSynthesis** (zero keys required) or **Piper-TTS** Indian models. | Pre-cached audio buffers for top 50 common customer responses reduce TTS calls by 60%. |
| **Telephony & SIP** | Exotel / Airtel IQ / Twilio | Multi-carrier redundancy: if Exotel routes fail, calls switch to **Tata Tele SIP Trunk** in < 2 seconds. | Direct Indian Telco SIP volume commitments cap minute cost at ₹0.18/minute. |

* **Decoupled Architecture Guarantee:** No single vendor can break AgentBharat. The live app uses low-latency **Sarvam AI HD (`bulbul:v3`) MP3 streaming**, and automatically detects credit/quota exhaustion (HTTP 401/402/403/429) or missing keys to shift seamlessly mid-call to **Free Voice ($0 Edge-TTS & Browser Web Speech)** without crashing or delaying callers.

---

## 4. Launch Plan & How We Reach First Users and Grow (Mandated Topic 4)
* **Phase 1: Pilot in High-Value Hubs (Months 1–3):**
  - Launch with **100 Real Estate Brokers in Indore** (Madhya Pradesh) and **50 Dental Clinics in Hyderabad**.
  - 100% zero hardware: activated via a 2-minute WhatsApp voice note.
  - Target: 95%+ lead qualification accuracy, zero discount leakage, and 30+ recovered visits per merchant/month.
* **Phase 2: Viral WhatsApp Distribution Engine (Months 4–6):**
  - Every time an agent confirms a call, the customer receives a WhatsApp card: *"Powered by AgentBharat"*.
  - Merchants invite peers with 1 click: *"Get your own AI phone secretary free"*.
  - Organic viral coefficient K > 0.85 driven by B2B trade network trust.
* **Phase 3: Association Partnerships & Expansion (Months 7–12):**
  - Partner with city trade bodies: **CREDAI** (Realtors), **Indian Dental Association (IDA)**, and local Vyapar Mandals.
  - Scale to 10,000 active paying businesses within 12 months with gross margins > 76%.
* **Freemium Pricing Model:**
  - *Free Forever:* 50 calls/month free for micro-merchants with viral watermark.
  - *Pro Plan (₹799/month):* 500 calls/month, dedicated +91 number, evening voice debrief, outbound recovery.
  - *Business Plan (₹1,999/month):* 2,000 calls/month, multi-branch routing, CRM & Google Sheets sync.

---

## 5. Engineering Roadmap to Telco Scale
* **Phase 1 (Q1-Q2 2026):** Direct Indian Telco SIP Trunking with Exotel, Tata Tele, and Airtel IQ; instant 10-digit virtual +91 numbers; automated GSM call-forwarding.
* **Phase 2 (Q3 2026):** Offline PSTN voice bridge for Tier-3/4 towns; merchants update catalog rules by leaving a WhatsApp voice note.
* **Phase 3 (Q4 2026):** Sub-300ms WebRTC Edge Engine; Indian edge clusters in Mumbai and Chennai with full-duplex interruption handling (barge-in).
* **Phase 4 (2027):** Bharat UPI Voice Pay; dynamic UPI QR code dispatch over WhatsApp during live calls to capture instant booking tokens.
