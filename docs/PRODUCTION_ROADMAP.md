# 🚀 AgentBharat — Production Engineering Roadmap & Enterprise Scaling

> **Scaler × Wispr Flow Hackathon 2026**  
> **Project:** AgentBharat — Universal Voice-First AI Agent Platform for India  
> **Document Purpose:** Engineering architectural blueprint for scaling from hackathon prototype to telco-grade national infrastructure serving 1,000,000+ Indian MSMEs.

---

## 1. Executive Summary

While the Round 2 Build Prototype successfully demonstrates end-to-end vernacular creation, guardrail compilation, telephony defense, and WhatsApp debriefing, scaling to national production requires addressing unique Indian infrastructure challenges:
- High network latency on 2G/3G/4G cellular connections.
- Acoustic noise in Indian commercial environments (traffic, street vendors, ceiling fans).
- Low tolerance for software maintenance among non-technical Tier-2/3/4 merchants.
- Strict data sovereignty requirements under India's **Digital Personal Data Protection (DPDP) Act 2023**.

This document outlines the 4-phase technical roadmap to production readiness.

---

## 2. Four-Phase Production Scaling Roadmap

```
  2026 Q1-Q2: Phase 1          2026 Q3: Phase 2             2026 Q4: Phase 3            2027: Phase 4
┌────────────────────────┐  ┌────────────────────────┐  ┌────────────────────────┐  ┌────────────────────────┐
│ Indian Telco SIP Trunk │  │ Offline GSM Voice      │  │ Sub-300ms WebRTC Edge  │  │ Bharat UPI Voice Pay   │
│ & Virtual +91 Numbers  │  │ & Voice-Note Ingestion │  │ & Indian Edge Clusters │  │ & Automated Tokens     │
└───────────┬────────────┘  └───────────┬────────────┘  └───────────┬────────────┘  └───────────┬────────────┘
            │                           │                           │                           │
            ▼                           ▼                           ▼                           ▼
  Exotel / Airtel IQ /        PSTN Telephony Bridge      Mumbai / Chennai Voice     Dynamic UPI QR codes
  Tata Tele SIP Gateway       for feature-phone owners    Cluster with interruption  sent during live calls
```

---

### Phase 1: Indian Telco SIP Trunking & Native +91 Number Provisioning (Q1–Q2 2026)

#### Key Architectural Objectives:
1. **Direct Indian Telco Partnerships:**
   - Integrate with **Exotel**, **Airtel IQ**, and **Tata Tele Business Services** via direct SIP Trunking.
   - Provision localized 10-digit virtual Indian phone numbers (+91-98xxx / +91-70xxx) in under 30 seconds upon agent creation.
2. **Automated GSM Call-Forwarding Bridge:**
   - The merchant does not need to change their existing business phone number.
   - Through simple USSD codes (e.g. `*67*<VirtualNumber>#` for conditional call forwarding on busy or no-reply), missed calls automatically route to the AgentBharat voice worker.
3. **Telephony Failover Architecture:**
   - Multi-carrier load balancing: if Airtel SIP latency exceeds 150ms, calls automatically fail over to Exotel or Tata Tele.

---

### Phase 2: Offline GSM Voice Bridge & WhatsApp Voice-Note Ingestion (Q3 2026)

#### Key Architectural Objectives:
1. **Zero-App, Zero-Web Adoption for Tier-3/4 Bharat:**
   - Over 40% of small Indian merchants do not use laptops or desktop computers.
   - **WhatsApp Voice-Note Catalog Updates:** The merchant forwards a simple WhatsApp voice note:  
     *"Bhaiya, flat ka rent 22,000 se badha kar 23,000 kar do, aur Sunday ko subah 11 baje ke baad hi dikhana."*
   - Wispr Flow Whisper ASR transcribes the voice note, extracts the updated constraints, and patches the live agent configuration in real time without opening any website.
2. **PSTN Feature-Phone Bridge:**
   - Merchants can call their own dedicated voice management number from any basic feature phone (JioPhone, Nokia 105) and update their policies using interactive vernacular voice prompts.

---

### Phase 3: Sub-300ms WebRTC Edge Engine & Indian Voice Clusters (Q4 2026)

#### Key Architectural Objectives:
1. **Colocated Edge Compute in India:**
   - Deploy high-speed inference clusters in **AWS ap-south-1 (Mumbai)** and **Airtel Nxtra Data Centers (Chennai)**.
   - Reduce network hop times from 180ms (foreign servers) down to **25ms domestic round-trip**.
2. **Full-Duplex Natural Interruption Handling (Barge-In):**
   - In Indian business calls, callers constantly interrupt with clarifications (*"Ruko bhaiya, flat 2BHK hai ya 3BHK?"*).
   - Implement real-time acoustic speech detection: the moment the caller starts speaking, the agent's playback stream is cut off in < 50ms, ensuring a human-level conversation feel.
3. **Indian Acoustic Noise Suppression:**
   - Custom DeepFilterNet models trained on Indian ambient background noise (honking, ceiling fans, market chatter) to ensure clean ASR recognition even in busy roadside shops.

---

### Phase 4: Bharat UPI Voice Pay & Conversational Token Capture (2027)

#### Key Architectural Objectives:
1. **In-Call Payment Tokenization:**
   - While the caller is on the phone agreeing to a flat visit or clinic appointment, the voice agent triggers an instant WhatsApp UPI payment link:
     *"Sir, aapka slot hold karne ke liye ₹500 ka token advance lagega. Maine aapke WhatsApp par UPI payment link bhej di hai."*
2. **Automated Webhook Reconciliation:**
   - When the caller completes payment via Google Pay, PhonePe, or Paytm, the Razorpay/Cashfree webhook updates the lead status on the merchant's WhatsApp card from **"Scheduled"** to **"Token Confirmed"**.

---

## 3. Compliance, Security & Data Sovereignty

AgentBharat is built from day one to comply with the **Digital Personal Data Protection (DPDP) Act 2023**:

1. **Local Data Residency:** All voice recordings, transcripts, and customer metadata remain stored strictly within Indian territory (AWS Mumbai / Equinix Mumbai).
2. **Automatic PII Redaction:**
   - Real-time regex and NLP filters strip out Aadhaar numbers, PAN cards, bank account details, and credit card numbers from call transcripts before storage.
3. **Tenant Data Isolation:**
   - Each merchant's business catalog and customer lead cards reside in isolated, encrypted PostgreSQL schemas with row-level security (RLS).
4. **Consent-First Outbound Telephony:**
   - Automated outbound missed-call recovery complies with **TRAI DND (Do-Not-Disturb)** registry checks, ensuring agents only call back customers who initiated contact within the last 24 hours.

---

## 4. Cost Structure & Unit Economics at Scale

| Infrastructure Component | Provider | Cost per Call Minute (INR) | Optimization Strategy |
|---|---|---|---|
| **Telephony SIP Trunk** | Exotel / Airtel IQ | ₹0.18 | High-volume carrier rate commitments |
| **Speech-to-Text (ASR)** | Wispr Flow / Whisper Edge | ₹0.08 | Quantized streaming edge models |
| **LLM Reasoning & Rules** | Groq Llama-3-70B | ₹0.07 | Speculative decoding & token caching |
| **Regional Text-to-Speech** | Sarvam AI / Cartesia | ₹0.15 | Cached audio buffers for frequent greetings |
| **Total Blended Cost** | | **₹0.48 / minute** | |

At our **Pro Tier price of ₹799 for 500 minutes**, our cost of goods sold (COGS) is `500 × ₹0.48 = ₹240`, delivering an industry-leading **70% to 76% Gross Profit Margin**.
