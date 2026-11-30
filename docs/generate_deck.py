import os
from reportlab.lib.pagesizes import landscape, letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        width, height = landscape(letter)

        if self._pageNumber > 1:
            # Top accent bar
            self.setFillColor(colors.HexColor('#4f46e5')) # Indigo 600
            self.rect(40, height - 32, width - 80, 2.5, fill=True, stroke=False)
            
            # Header labels
            self.setFont("Helvetica-Bold", 8)
            self.setFillColor(colors.HexColor('#475569'))
            self.drawString(40, height - 25, "AGENT BHARAT  |  SCALER x WISPR FLOW HACKATHON 2026")
            
            self.setFont("Helvetica", 8)
            self.drawRightString(width - 40, height - 25, "Theme: Livelihoods & Small Business  |  Live App: agent-bharath-five.vercel.app")

            # Footer
            self.setFont("Helvetica", 8)
            self.setFillColor(colors.HexColor('#94a3b8'))
            self.drawString(40, 18, "Confidential - Team AGENT BHARATH - Finale Round Build Phase Deck")
            page_text = f"Slide {self._pageNumber} of {page_count}"
            self.drawRightString(width - 40, 18, page_text)

        self.restoreState()

def build_pdf(filename):
    doc = SimpleDocTemplate(
        filename,
        pagesize=landscape(letter),
        leftMargin=36,
        rightMargin=36,
        topMargin=38,
        bottomMargin=30
    )

    styles = getSampleStyleSheet()
    
    # Palette
    c_primary = colors.HexColor('#4f46e5')      # Indigo 600
    c_secondary = colors.HexColor('#0891b2')    # Cyan 600
    c_dark = colors.HexColor('#0f172a')         # Slate 900
    c_slate = colors.HexColor('#334155')        # Slate 700
    c_muted = colors.HexColor('#64748b')        # Slate 500
    c_bg_card = colors.HexColor('#f8fafc')      # Slate 50
    c_card_highlight = colors.HexColor('#eef2ff') # Indigo 50
    c_emerald = colors.HexColor('#059669')      # Emerald 600
    c_amber = colors.HexColor('#d97706')        # Amber 600
    c_border = colors.HexColor('#cbd5e1')       # Slate 300

    title_cover = ParagraphStyle(
        'CoverTitle', parent=styles['Normal'],
        fontName='Helvetica-Bold', fontSize=34, leading=38, textColor=c_dark
    )
    subtitle_cover = ParagraphStyle(
        'CoverSubtitle', parent=styles['Normal'],
        fontName='Helvetica-Bold', fontSize=16, leading=20, textColor=c_primary
    )
    slide_title = ParagraphStyle(
        'SlideTitle', parent=styles['Normal'],
        fontName='Helvetica-Bold', fontSize=20, leading=24, textColor=c_dark
    )
    slide_kicker = ParagraphStyle(
        'SlideKicker', parent=styles['Normal'],
        fontName='Helvetica-Bold', fontSize=8, leading=10, textColor=c_primary
    )
    body_text = ParagraphStyle(
        'BodyDark', parent=styles['Normal'],
        fontName='Helvetica', fontSize=8.5, leading=12, textColor=c_slate
    )
    card_title = ParagraphStyle(
        'CardTitle', parent=styles['Normal'],
        fontName='Helvetica-Bold', fontSize=9.5, leading=12, textColor=c_dark
    )
    card_body = ParagraphStyle(
        'CardBody', parent=styles['Normal'],
        fontName='Helvetica', fontSize=8, leading=11, textColor=c_slate
    )
    stat_num = ParagraphStyle(
        'StatNum', parent=styles['Normal'],
        fontName='Helvetica-Bold', fontSize=20, leading=22, textColor=c_primary, alignment=1
    )
    stat_label = ParagraphStyle(
        'StatLabel', parent=styles['Normal'],
        fontName='Helvetica-Bold', fontSize=8, leading=10, textColor=c_dark, alignment=1
    )

    story = []

    # =========================================================================
    # SLIDE 1: COVER
    # =========================================================================
    story.append(Spacer(1, 25))
    story.append(Paragraph("SCALER x WISPR FLOW HACKATHON 2026 • ROUND 2 BUILD PHASE SUBMISSION", ParagraphStyle(
        'SubKicker', fontName='Helvetica-Bold', fontSize=9, textColor=c_primary, leading=11
    )))
    story.append(Spacer(1, 8))
    story.append(Paragraph("AGENT BHARAT 🇮🇳", title_cover))
    story.append(Spacer(1, 4))
    story.append(Paragraph("The Autonomous Voice-First AI Agent Platform for India's 63 Million Small Businesses", subtitle_cover))
    story.append(Spacer(1, 12))
    story.append(Paragraph(
        "Zero text prompt engineering. Zero typing. Built with Wispr Flow speech dictation, "
        "Sarvam AI regional voice synthesis, deterministic 5-pillar guardrails, and automated WhatsApp CRM debriefs.",
        body_text
    ))
    story.append(Spacer(1, 25))

    meta_table_data = [
        [
            Paragraph("<b>Team Name:</b> AGENT BHARATH", body_text),
            Paragraph("<b>Hackathon Theme:</b> Livelihoods & Small Business", body_text),
            Paragraph("<b>Lead Developer:</b> BARKAM SNEHITH KUMAR", body_text),
        ],
        [
            Paragraph("<b>Live Prototype URL:</b> <font color='#4f46e5'><u>agent-bharath-five.vercel.app</u></font>", body_text),
            Paragraph("<b>Zero-Key Docker:</b> docker compose up --build", body_text),
            Paragraph("<b>GitHub:</b> github.com/snehithkumar18/agent-bharath", body_text),
        ]
    ]
    t_meta = Table(meta_table_data, colWidths=[240, 250, 240])
    t_meta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_card_highlight),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#c7d2fe')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e0e7ff')),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_meta)
    story.append(Spacer(1, 20))

    banner_data = [
        [
            Paragraph("<b>10 Indian Languages</b><br/><font color='#64748b' size=7.5>Hindi, Hinglish, Telugu, Tamil, Marathi, Bengali, Kannada, Gujarati, Malayalam, English</font>", card_body),
            Paragraph("<b>Sub-400ms Latency</b><br/><font color='#64748b' size=7.5>Instant natural turn-taking with Groq Llama-3-70B and Sarvam streaming</font>", card_body),
            Paragraph("<b>Anti-Haggling Guardrails</b><br/><font color='#64748b' size=7.5>Firm floor price & policy enforcement guaranteed in deterministic code</font>", card_body),
            Paragraph("<b>WhatsApp Audio Debrief</b><br/><font color='#64748b' size=7.5>Evening voice debrief + instant verified lead alert cards to merchant</font>", card_body),
        ]
    ]
    t_banner = Table(banner_data, colWidths=[180, 180, 180, 180])
    t_banner.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_banner)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 2: PROBLEM AND SOLUTION (MANDATED REQUIREMENT 1)
    # =========================================================================
    story.append(Paragraph("01 / PROBLEM AND SOLUTION", slide_kicker))
    story.append(Paragraph("Who Has the Problem & How AgentBharat Solves It", slide_title))
    story.append(Spacer(1, 10))

    story.append(Paragraph(
        "<b>The Problem:</b> India's 63 million small business owners miss 35%–40% of customer phone calls every day "
        "because they are physically serving in-store clients, conducting site visits, or busy after 7 PM. "
        "Every missed call is lost revenue directly captured by local competitors. Traditional full-time receptionists cost ₹15,000–₹25,000/mo, "
        "have high turnover, and cannot work 24/7. Western AI voice tools fail completely: they cost $0.15/min in USD, require English prompt "
        "engineering, demand complex web dashboards, and hallucinate unauthorized discounts when callers haggle.",
        body_text
    ))
    story.append(Spacer(1, 12))

    prob_sol_cards = [
        [
            Paragraph("<b>Who Suffers the Problem</b><br/><br/>"
                      "• <b>Independent Real Estate Brokers:</b> Missing tenant inquiries while doing site walkthroughs.<br/>"
                      "• <b>Single-Doctor Clinics:</b> Cannot answer patient booking calls while performing dental or OPD procedures.<br/>"
                      "• <b>Coaching Academies:</b> Missing parent admissions inquiries during lecture hours.<br/>"
                      "• <b>Automobile Garages:</b> Mechanics with grease on hands unable to pick ringing phones.", card_body),
            Paragraph("<b>How AgentBharat Solves It</b><br/><br/>"
                      "• <b>Zero-Typing Voice Onboarding:</b> Merchants speak their rules in their mother tongue or upload a PDF brochure.<br/>"
                      "• <b>Deterministic 5-Pillar Guardrails:</b> Locks non-negotiable floor prices (₹22,000) and strict policies in code.<br/>"
                      "• <b>Autonomous Phone Handling:</b> Answers instantly in 10 Indian languages with natural code-switching.<br/>"
                      "• <b>WhatsApp Action Hub:</b> Sends verified lead cards and an 8 PM voice debrief to the owner's WhatsApp.", card_body),
        ]
    ]
    t_prob_sol = Table(prob_sol_cards, colWidths=[360, 360])
    t_prob_sol.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_prob_sol)
    story.append(Spacer(1, 12))

    roi_card = [
        [
            Paragraph("<b>Tangible Impact on Livelihoods:</b> By recovering 30+ missed calls monthly at an average deal value of ₹20,000, "
                      "AgentBharat directly adds ₹1,00,000+ in captured monthly revenue for micro-merchants at a cost of less than ₹799/month.", card_body)
        ]
    ]
    t_roi = Table(roi_card, colWidths=[720])
    t_roi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#ecfdf5')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#6ee7b7')),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_roi)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 3: WHO IT IS FOR & MARKET SIZE (MANDATED REQUIREMENT 2)
    # =========================================================================
    story.append(Paragraph("02 / WHO IT IS FOR & MARKET SIZE", slide_kicker))
    story.append(Paragraph("Target Users & Market Opportunity Across Bharat", slide_title))
    story.append(Spacer(1, 10))

    stats_data = [
        [
            Paragraph("63 Million", stat_num),
            Paragraph("12.5 Million", stat_num),
            Paragraph("250,000", stat_num),
            Paragraph("₹1.2 Lakh Cr", stat_num),
        ],
        [
            Paragraph("Total MSMEs in India (Total Addressable Market - TAM)", stat_label),
            Paragraph("High-Call Service Businesses (Serviceable Available Market - SAM)", stat_label),
            Paragraph("Tier 1 & 2 Focus in Years 1-2 (Serviceable Obtainable Market - SOM)", stat_label),
            Paragraph("Annual revenue leakage recovered through voice automation", stat_label),
        ]
    ]
    t_stats = Table(stats_data, colWidths=[180, 180, 180, 180])
    t_stats.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_stats)
    story.append(Spacer(1, 12))

    persona_cards = [
        [
            Paragraph("<b>Real Estate & Rental Brokers</b><br/><br/>"
                      "• <b>User Profile:</b> 1.8M independent property consultants across Indian cities.<br/>"
                      "• <b>Pain:</b> 50+ calls/day for flat inquiries while out on field walkthroughs.<br/>"
                      "• <b>AgentBharat Value:</b> Pre-qualifies tenants (families only), enforces floor rent (₹22,000), schedules Sunday slots.", card_body),
            Paragraph("<b>Single-Doctor Clinics & Dentists</b><br/><br/>"
                      "• <b>User Profile:</b> 800,000 private clinics, physiotherapists, and diagnostic labs.<br/>"
                      "• <b>Pain:</b> Cannot answer patient phone calls while performing treatments or surgeries.<br/>"
                      "• <b>AgentBharat Value:</b> Answers OPD inquiries, checks clinic hours (10 AM - 7 PM), and books patient appointments.", card_body),
            Paragraph("<b>Coaching Centers & Academies</b><br/><br/>"
                      "• <b>User Profile:</b> 1.2M private tutoring centers, JEE/NEET institutes, dance/music schools.<br/>"
                      "• <b>Pain:</b> Admissions inquiries flood in during evening hours when teachers are in class.<br/>"
                      "• <b>AgentBharat Value:</b> Explains fee schedules, filters by grade/board, and schedules demo classes.", card_body),
        ]
    ]
    t_persona = Table(persona_cards, colWidths=[240, 240, 240])
    t_persona.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_persona)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 4: THE 5-STEP PRODUCT WALKTHROUGH
    # =========================================================================
    story.append(Paragraph("03 / WORKING PROTOTYPE WALKTHROUGH", slide_kicker))
    story.append(Paragraph("From Zero to Deployed Vernacular Voice Agent in 60 Seconds", slide_title))
    story.append(Spacer(1, 10))

    steps_data = [
        [
            Paragraph("<b>Step 1: Language Gate & PDF Intake</b>", card_title),
            Paragraph("<b>Step 2: Guardrails & Deploy Animation</b>", card_title),
            Paragraph("<b>Step 3: Telephony Call & Transcript</b>", card_title),
            Paragraph("<b>Step 4: Launch & Outbound Contacts</b>", card_title),
            Paragraph("<b>Step 5: WhatsApp Hub & Voice Secretary</b>", card_title),
        ],
        [
            Paragraph("Select from 10 Indian mother tongues. Drag-and-drop property brochure PDF. AI digests pricing and terms in Hindi.", card_body),
            Paragraph("Select business guardrails ('Strictly Family Only', ₹22k floor). Click Deploy Agent: glowing compilation animation pulses.", card_body),
            Paragraph("Adversarial test call: customer haggles down to ₹18k, agent firmly defends ₹22k floor, books Sunday 11 AM walkthrough.", card_body),
            Paragraph("Prioritized contact table: view uncontacted leads and trigger automated outbound missed-call recovery campaigns.", card_body),
            Paragraph("Instant WhatsApp verified lead card + personal voice secretary audio debrief in owner's native language.", card_body),
        ],
        [
            Paragraph("<i>Verified in Demo (0:12 - 0:40)</i>", ParagraphStyle('It', parent=card_body, fontName='Helvetica-Oblique', textColor=c_primary)),
            Paragraph("<i>Verified in Demo (0:40 - 1:06)</i>", ParagraphStyle('It', parent=card_body, fontName='Helvetica-Oblique', textColor=c_primary)),
            Paragraph("<i>Verified in Demo (1:06 - 2:28)</i>", ParagraphStyle('It', parent=card_body, fontName='Helvetica-Oblique', textColor=c_primary)),
            Paragraph("<i>Verified in Demo (2:28 - 2:36)</i>", ParagraphStyle('It', parent=card_body, fontName='Helvetica-Oblique', textColor=c_primary)),
            Paragraph("<i>Verified in Demo (2:36 - 2:57)</i>", ParagraphStyle('It', parent=card_body, fontName='Helvetica-Oblique', textColor=c_primary)),
        ]
    ]
    t_steps = Table(steps_data, colWidths=[144, 144, 144, 144, 144])
    t_steps.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_card_highlight),
        ('BACKGROUND', (0,1), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING', (0,0), (-1,-1), 7),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_steps)
    story.append(Spacer(1, 14))

    callout_data = [
        [
            Paragraph("<b>Live Evaluation Link:</b> Evaluators can try the prototype directly at "
                      "<b><font color='#4f46e5'>https://agent-bharath-five.vercel.app</font></b>.<br/>"
                      "<i>* Note on Voices: In the official demo video (https://youtu.be/rXz9owK8M8M), we demonstrate the full production tier using real Sarvam AI regional voices. For live evaluation on Vercel and local testing, the platform runs in 100% Free Voice mode ($0 Edge-TTS & browser speech synthesis) so evaluators can test all 5 steps with zero API keys and zero cost!</i>", card_body)
        ]
    ]
    t_callout = Table(callout_data, colWidths=[720])
    t_callout.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#ecfdf5')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#6ee7b7')),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_callout)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 5: WHAT IT DEPENDS ON & FALLBACK STRATEGY (MANDATED REQUIREMENT 3)
    # =========================================================================
    story.append(Paragraph("04 / DEPENDENCY & COST RESILIENCE ARCHITECTURE", slide_kicker))
    story.append(Paragraph("What It Depends On & What Happens If Tools Get Costly or Fail", slide_title))
    story.append(Spacer(1, 10))

    deps_table = [
        [
            Paragraph("<b>Component / Layer</b>", card_title),
            Paragraph("<b>Primary Service</b>", card_title),
            Paragraph("<b>Failure Fallback (If Tool Stops Working)</b>", card_title),
            Paragraph("<b>Cost Escalation Mitigation (If Tool Gets Costly)</b>", card_title),
        ],
        [
            Paragraph("<b>Speech-to-Text (ASR)</b>", card_body),
            Paragraph("Wispr Flow API / Deepgram Nova-2", card_body),
            Paragraph("Automatic fallback to <b>Browser Web Speech API</b> or self-hosted <b>Whisper-large-v3</b> container on local edge.", card_body),
            Paragraph("Quantized <b>Whisper-base ONNX</b> runs on device at ₹0.00 incremental cost.", card_body),
        ],
        [
            Paragraph("<b>LLM Reasoning & Rules</b>", card_body),
            Paragraph("Groq Llama-3.3-70B (Sub-200ms)", card_body),
            Paragraph("Instant hot-failover to <b>OpenRouter, DeepSeek-V3, or Cloudflare Workers AI</b> with deterministic prompt caching.", card_body),
            Paragraph("Self-hosted fine-tuned <b>Llama-3-8B on AWS Inferentia2</b> reduces per-token cost by 80%.", card_body),
        ],
        [
            Paragraph("<b>Text-to-Speech (TTS)</b>", card_body),
            Paragraph("Sarvam AI (Bulbul:v3) / Cartesia", card_body),
            Paragraph("Graceful fallback to <b>Browser SpeechSynthesis</b> (zero keys) or self-hosted <b>Piper-TTS</b> Indian models.", card_body),
            Paragraph("Pre-cached audio buffers for top 50 common customer responses reduce TTS calls by 60%.", card_body),
        ],
        [
            Paragraph("<b>Telephony & SIP</b>", card_body),
            Paragraph("Exotel / Airtel IQ / Twilio", card_body),
            Paragraph("Multi-carrier redundancy: if Exotel routes fail, calls switch to <b>Tata Tele SIP Trunk</b> in < 2 seconds.", card_body),
            Paragraph("Direct Indian Telco SIP volume commitments cap minute cost at ₹0.18/minute.", card_body),
        ],
    ]
    t_deps = Table(deps_table, colWidths=[120, 150, 230, 220])
    t_deps.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_card_highlight),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_deps)
    story.append(Spacer(1, 10))

    dep_summary = [
        [
            Paragraph("<b>Core Resilience Guarantee:</b> The entire prototype and production architecture uses a decoupled provider adapter pattern. "
                      "No single API vendor can take down the platform. If all cloud AI APIs fail, the app gracefully degrades to local deterministic simulation mode.", card_body)
        ]
    ]
    t_dep_sum = Table(dep_summary, colWidths=[720])
    t_dep_sum.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#fef3c7')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#fde68a')),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING', (0,0), (-1,-1), 7),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_dep_sum)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 6: LAUNCH PLAN & GO-TO-MARKET (MANDATED REQUIREMENT 4)
    # =========================================================================
    story.append(Paragraph("05 / LAUNCH PLAN & GROWTH STRATEGY", slide_kicker))
    story.append(Paragraph("How We Will Reach Our First Users and Scale Organically", slide_title))
    story.append(Spacer(1, 10))

    gtm_cards = [
        [
            Paragraph("<b>Phase 1: Pilot in High-Value Hubs (Months 1-3)</b><br/><br/>"
                      "• Launch with <b>100 Real Estate Brokers</b> in Indore (Madhya Pradesh) and <b>50 Dental Clinics</b> in Hyderabad.<br/>"
                      "• Zero upfront hardware or setup: activated via a 2-minute WhatsApp voice note.<br/>"
                      "• KPI Goal: 95%+ lead qualification accuracy, zero discount leakage, and 30+ recovered visits per merchant/mo.", card_body),
            Paragraph("<b>Phase 2: Viral WhatsApp Distribution Loop (Months 4-6)</b><br/><br/>"
                      "• Every time the AI agent handles a call, the customer receives a WhatsApp confirmation: <i>'Powered by AgentBharat'</i>.<br/>"
                      "• Small business owners invite peers with 1-click: <i>'Get your own AI phone secretary free'</i>.<br/>"
                      "• Organic viral coefficient K > 0.85 driven by B2B peer trust.", card_body),
            Paragraph("<b>Phase 3: Association Partnerships & Scale (Months 7-12)</b><br/><br/>"
                      "• Partner with city trade bodies: <b>CREDAI</b> (Realtors), <b>Indian Dental Association (IDA)</b>, and local Vyapar Mandals.<br/>"
                      "• Offer bundled association onboarding workshops.<br/>"
                      "• Target: 10,000 active paying businesses within 12 months with gross margins > 76%.", card_body),
        ]
    ]
    t_gtm = Table(gtm_cards, colWidths=[240, 240, 240])
    t_gtm.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_gtm)
    story.append(Spacer(1, 12))

    pricing_cards = [
        [
            Paragraph("<b>Free Forever Tier:</b> 50 calls/month free forever for micro-merchants with viral watermark.", card_body),
            Paragraph("<b>Pro Plan (₹799/month):</b> 500 calls/mo, dedicated +91 number, evening voice debrief, outbound recovery.", card_body),
            Paragraph("<b>Business Plan (₹1,999/month):</b> 2,000 calls/mo, multi-branch routing, CRM & Google Sheets sync.", card_body),
        ]
    ]
    t_price = Table(pricing_cards, colWidths=[240, 240, 240])
    t_price.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_card_highlight),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#c7d2fe')),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_price)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 7: ENGINEERING ROADMAP TO TELCO SCALE
    # =========================================================================
    story.append(Paragraph("06 / ENGINEERING ROADMAP TO PRODUCTION", slide_kicker))
    story.append(Paragraph("Building National Telco-Grade Infrastructure for Bharat", slide_title))
    story.append(Spacer(1, 10))

    roadmap_data = [
        [
            Paragraph("<b>Phase 1: Indian Telco SIP Trunking (Q1-Q2 2026)</b><br/><br/>"
                      "• Direct Indian SIP Trunking with <b>Exotel</b>, <b>Tata Tele</b>, and <b>Airtel IQ</b>.<br/>"
                      "• 1-click provisioning of local 10-digit Indian virtual numbers (+91-98xxx).<br/>"
                      "• Automated GSM Call-Forwarding when the merchant's personal phone is busy/unanswered.", card_body),
            Paragraph("<b>Phase 2: Offline PSTN Bridge (Q3 2026)</b><br/><br/>"
                      "• Low-bandwidth GSM voice bridge for Tier-3/4 towns with spotty 4G data.<br/>"
                      "• Business owners can update catalog rules simply by leaving a WhatsApp voice note.<br/>"
                      "• True zero-tech adoption: operates even without a smartphone or computer.", card_body),
        ],
        [
            Paragraph("<b>Phase 3: Sub-300ms WebRTC Engine (Q4 2026)</b><br/><br/>"
                      "• Indian Edge Inference: deploy voice clusters in Mumbai & Chennai.<br/>"
                      "• Full-duplex natural interruption handling (caller speaks $\rightarrow$ agent stops speaking instantly).<br/>"
                      "• Dynamic acoustic echo cancellation and Indian street noise suppression.", card_body),
            Paragraph("<b>Phase 4: Bharat UPI Voice Pay (2027)</b><br/><br/>"
                      "• Conversational token collection: generates instant dynamic UPI QR links over WhatsApp during call.<br/>"
                      "• E.g., 'To hold your flat visit, pay ₹1,000 token on the WhatsApp link sent now.'<br/>"
                      "• Complete payment webhook loop updating lead card to 'Token Confirmed'.", card_body),
        ]
    ]
    t_road = Table(roadmap_data, colWidths=[360, 360])
    t_road.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_road)
    story.append(Spacer(1, 10))

    security_data = [
        [
            Paragraph("<b>Enterprise Governance & DPDP Act 2023 Compliance:</b> Complete end-to-end encryption for call audio, "
                      "automatic PII masking on transcripts (Aadhaar/PAN redaction), and strict tenant-isolated vector databases.", card_body)
        ]
    ]
    t_sec = Table(security_data, colWidths=[720])
    t_sec.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f1f5f9')),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_sec)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 8: HACKATHON EVALUATION SUMMARY & REPO LINKS
    # =========================================================================
    story.append(Paragraph("07 / HACKATHON EVALUATION CRITERIA & CONCLUSION", slide_kicker))
    story.append(Paragraph("Built for Bharat • Rigorously Verified • Finale Ready", slide_title))
    story.append(Spacer(1, 10))

    eval_items = [
        [
            Paragraph("<b>Evaluation Criterion</b>", card_title),
            Paragraph("<b>How AgentBharat Delivers</b>", card_title),
            Paragraph("<b>Verification in Demo Video & Live App</b>", card_title),
        ],
        [
            Paragraph("Voice-First for India", card_body),
            Paragraph("Full voice creation in 10 Indian mother tongues. No typing, English, or technical skills required.", card_body),
            Paragraph("Step 1 Language Gate + Wispr Flow dictation + Sarvam audio synthesis.", card_body),
        ],
        [
            Paragraph("Real Problem in Theme", card_body),
            Paragraph("Recovers lost revenue for 63M MSMEs losing 40% of calls without receptionist overhead.", card_body),
            Paragraph("Step 5 WhatsApp Lead Cards + 8:00 PM Voice Secretary debrief.", card_body),
        ],
        [
            Paragraph("Zero-Key Execution", card_body),
            Paragraph("Runs out of the box with docker compose up with zero API keys required.", card_body),
            Paragraph("Live on Vercel (agent-bharath-five.vercel.app) + local docker compose.", card_body),
        ],
        [
            Paragraph("Anti-Hallucination Guardrails", card_body),
            Paragraph("Deterministic 5-pillar schema locks floor prices and prevents unauthorized haggling concessions.", card_body),
            Paragraph("Adversarial test call in Step 3 where agent strictly defends ₹22,000 floor.", card_body),
        ],
        [
            Paragraph("Production Completeness", card_body),
            Paragraph("Includes all 5 steps: PDF intake, guardrails, telephony, outbound contacts, and WhatsApp debrief.", card_body),
            Paragraph("Complete 2m 57s demo video with zero audio overlap and human voice cues.", card_body),
        ],
    ]
    t_eval = Table(eval_items, colWidths=[160, 290, 270])
    t_eval.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_card_highlight),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_eval)
    story.append(Spacer(1, 14))

    links_card = [
        [
            Paragraph("<b>🚀 Live Application:</b> https://agent-bharath-five.vercel.app &nbsp;&nbsp;|&nbsp;&nbsp; "
                      "<b>📁 GitHub Repository:</b> https://github.com/snehithkumar18/agent-bharath<br/>"
                      "<b>🎬 Official Demo Video:</b> https://youtu.be/rXz9owK8M8M (2m 57s) &nbsp;&nbsp;|&nbsp;&nbsp; "
                      "<b>Team:</b> AGENT BHARATH", ParagraphStyle(
                'FooterLinks', fontName='Helvetica-Bold', fontSize=8.5, leading=12, textColor=colors.HexColor('#1e1b4b'), alignment=1
            ))
        ]
    ]
    t_links = Table(links_card, colWidths=[720])
    t_links.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#e0e7ff')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#818cf8')),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_links)

    doc.build(story, canvasmaker=NumberedCanvas)

if __name__ == '__main__':
    pdf_path = os.path.join(os.path.dirname(__file__), 'AgentBharat_Pitch_Deck.pdf')
    build_pdf(pdf_path)
    print(f"Successfully generated: {pdf_path}")
