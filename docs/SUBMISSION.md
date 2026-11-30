# 🏆 Scaler × Wispr Flow Hackathon (Build for Bharat 2026) — Round 2 Submission Sheet

---

## 1. Project Information

* **Project Title:** AgentBharat — Universal Voice-First AI Agent Platform for India
* **Theme:** Livelihoods & Small Business
* **Team Name:** AGENT BHARATH
* **Lead Developer:** BARKAM SNEHITH KUMAR
* **Email:** `snehithkumarbarkam@gmail.com`
* **Live Deployment URL:** [https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app)
* **GitHub Repository:** [https://github.com/snehithkumar18/agent-bharath](https://github.com/snehithkumar18/agent-bharath)
* **Executive Pitch Deck (PDF):** [`docs/AgentBharat_Pitch_Deck.pdf`](AgentBharat_Pitch_Deck.pdf)
* **Demo Video File:** `https://youtu.be/rXz9owK8M8M` (Duration: Exactly 2m 57s)

---

> 💡 **Voice Configuration Note:** In the official demo video ([https://youtu.be/rXz9owK8M8M](https://youtu.be/rXz9owK8M8M)), we showcase the full production tier utilizing real **Sarvam AI Bulbul:v3** regional voices. For live evaluation on Vercel and local Docker testing, the platform runs in **100% Free Voice ($0)** mode using Edge-TTS & browser speech synthesis so evaluators can test end-to-end with **zero API keys and zero cost**.

## 2. Evaluation Criteria & Deliverable Mapping

| Evaluation Dimension | How AgentBharat Solves It | Verification Proof |
|---|---|---|
| **1. Voice-First for India** | 100% vernacular setup in 10 Indian languages. Business owners speak naturally or drag-and-drop brochures; zero typing or prompt engineering required. | **Step 1 & Step 2** of the live demo app and video. |
| **2. Real Impact on Livelihoods** | Stops the ₹1.2 Lakh Crore revenue drain for 63M Indian MSMEs by autonomously capturing 35–40% missed calls and managing outbound lead queues. | **Step 4 (Launch & Contacts)** and **Step 5 (WhatsApp Lead Cards + 8 PM Voice Debrief)**. |
| **3. Anti-Hallucination Guardrails** | Deterministic 5-pillar mathematical constraints locked in code: guaranteed non-negotiable floor price (₹22,000) and strict policy enforcement. | **Step 3 (Live Adversarial Test Call)** where the agent firmly withstands aggressive haggling. |
| **4. Zero-Key Immediate Testing** | Built-in browser evaluation pipeline with free Web Speech and Sarvam AI synthesis—judges can test end-to-end without signing up for API keys. | **Live Vercel Link** ([agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app)) and `docker compose up`. |
| **5. Production Readiness & Vision** | Comprehensive engineering roadmap covering Indian Telco SIP trunking (Exotel/Airtel), offline voice note updates, and DPDP Act compliance. | **[`docs/PRODUCTION_ROADMAP.md`](PRODUCTION_ROADMAP.md)** and **[`docs/AgentBharat_Pitch_Deck.pdf`](AgentBharat_Pitch_Deck.pdf)**. |

---

## 3. Judge Walkthrough Instructions

1. Navigate to: **[https://agent-bharath-five.vercel.app](https://agent-bharath-five.vercel.app)**
2. In **Step 1**, select **Hindi** and upload the pre-loaded **Indore Prime Realty Property Brochure**.
3. In **Step 2**, select **"Strictly Family Only"** and set the floor price to **₹22,000**, then click **"Deploy Agent"**.
4. In **Step 3**, click **"Start Live Call"** and test haggling:
   - Demand a discount to ₹18,000 $\rightarrow$ Agent firmly refuses.
   - Confirm visit for Sunday 11 AM $\rightarrow$ Agent locks the booking.
5. In **Step 4**, view the prioritized contact recovery queue.
6. In **Step 5**, play the **WhatsApp Audio Secretary Debrief** to hear the personal voice note in Hindi.
