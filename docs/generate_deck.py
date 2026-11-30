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
            self.drawString(40, 18, "Confidential - Team AGENT BHARATH - Finale Round Pitch Deck")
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
            Paragraph("<b>Evaluation Mode:</b> Zero-Key In-Browser Free Audio Testing", body_text),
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
    # SLIDE 2: THE PROBLEM & MARKET OPPORTUNITY
    # =========================================================================
    story.append(Paragraph("01 / THE CRISIS IN BHARAT'S LIVELIHOODS", slide_kicker))
    story.append(Paragraph("63 Million Small Businesses are Bleeding Revenue on Missed Calls", slide_title))
    story.append(Spacer(1, 10))

    stats_data = [
        [
            Paragraph("63 Million", stat_num),
            Paragraph("35 - 40%", stat_num),
            Paragraph("₹1.2 Lakh Cr", stat_num),
            Paragraph("0 %", stat_num),
        ],
        [
            Paragraph("MSMEs in India representing 30% of GDP & 110M jobs", stat_label),
            Paragraph("Inbound business calls missed during rush hours or after 7 PM", stat_label),
            Paragraph("Estimated annual revenue leakage from uncaptured leads", stat_label),
            Paragraph("Typing / dashboard friction acceptable to vernacular merchants", stat_label),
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

    prob_cards = [
        [
            Paragraph("<b>The Receptionist Trap</b><br/><br/>"
                      "• Hiring a dedicated receptionist costs ₹15,000–₹25,000/mo ($200-$300).<br/>"
                      "• Unavailable after 7:00 PM, on weekends, or during lunch peak.<br/>"
                      "• High churn and training fatigue for micro-entrepreneurs.<br/>"
                      "• Unauthorized discounts offered when pressured by aggressive callers.", card_body),
            Paragraph("<b>The SaaS Complexity Wall</b><br/><br/>"
                      "• Traditional CRM solutions (Salesforce, Zoho, HubSpot) are English-first and form-heavy.<br/>"
                      "• Small business owners in Indore, Madurai, or Surat do not type or navigate web portals.<br/>"
                      "• Modern LLM voice bots require complex prompt engineering that non-tech owners cannot maintain.", card_body),
            Paragraph("<b>The AI Hallucination Danger</b><br/><br/>"
                      "• Generic LLM wrappers hallucinate: they concede 30% discounts when bargained with.<br/>"
                      "• Confuse dates, promise non-existent inventory, or breach owner policies.<br/>"
                      "• A single hallucinated discount erodes a small merchant's entire operating margin.", card_body),
        ]
    ]
    t_prob = Table(prob_cards, colWidths=[240, 240, 240])
    t_prob.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#fff1f2')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#fecdd3')),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_prob)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 3: THE AGENTBHARAT SOLUTION & 5-PILLAR ARCHITECTURE
    # =========================================================================
    story.append(Paragraph("02 / THE ARCHITECTURAL BREAKTHROUGH", slide_kicker))
    story.append(Paragraph("Deterministic 5-Pillar Commerce Guardrails + Multilingual Voice", slide_title))
    story.append(Spacer(1, 10))

    story.append(Paragraph(
        "AgentBharat eliminates both typing and hallucination by converting vernacular voice dictation "
        "and PDF business brochures into a strict, validated schema with locked operational constraints:",
        body_text
    ))
    story.append(Spacer(1, 8))

    pillars_data = [
        [
            Paragraph("<b>Pillar 1: Offerings & Inventory</b><br/><br/>"
                      "• Catalog of 2BHK/3BHK units, medical OPD slots, coaching batches, or repair packages.<br/>"
                      "• Extracted directly from uploaded business PDF or spoken description.<br/>"
                      "• Instant verification of availability before offering.", card_body),
            Paragraph("<b>Pillar 2: Non-Negotiable Floor Price</b><br/><br/>"
                      "• Hardcoded pricing floor (e.g. Min ₹22,000/mo; OPD ₹500).<br/>"
                      "• AI is strictly blocked in code from accepting or proposing anything lower.<br/>"
                      "• Zero discount leakage during aggressive customer bargaining.", card_body),
            Paragraph("<b>Pillar 3: Qualification & Disqualifiers</b><br/><br/>"
                      "• Binary qualification filters (e.g. 'Strictly Family Only', 'CBSE Class 10 Only').<br/>"
                      "• Disqualifies mismatched inquiries politely, saving owner hours of wasted site visits.<br/>"
                      "• Captures lead details regardless for secondary matching.", card_body),
        ],
        [
            Paragraph("<b>Pillar 4: Hours & Fulfillment Slot</b><br/><br/>"
                      "• Operating window: 10:00 AM – 7:00 PM.<br/>"
                      "• Schedules confirmed walkthroughs, test drives, or clinic visits.<br/>"
                      "• Dispatches real-time booking confirmation directly to caller's phone.", card_body),
            Paragraph("<b>Pillar 5: WhatsApp Evening Audio Debrief</b><br/><br/>"
                      "• Personal AI voice secretary compiles day's calls at 8:00 PM.<br/>"
                      "• Sends audio voice note in owner's mother tongue summarizing revenue & visits.<br/>"
                      "• Includes one-click WhatsApp action cards for confirmed appointments.", card_body),
            Paragraph("<b>Zero-Prompt Engineering Factory</b><br/><br/>"
                      "• The merchant never writes system prompts, temperature flags, or JSON schemas.<br/>"
                      "• Built on Wispr Flow ASR + Groq Llama-3-70B compilation + Sarvam TTS.<br/>"
                      "• Deployed in under 60 seconds with one tap.", card_body),
        ]
    ]
    t_pillars = Table(pillars_data, colWidths=[240, 240, 240])
    t_pillars.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_pillars)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 4: THE 5-STEP END-TO-END PRODUCT WORKFLOW
    # =========================================================================
    story.append(Paragraph("03 / PRODUCT EXPERIENCE", slide_kicker))
    story.append(Paragraph("From Zero to Live Guardrailed Voice Agent in 60 Seconds", slide_title))
    story.append(Spacer(1, 10))

    steps_data = [
        [
            Paragraph("<b>Step 1: Language Gate & PDF Intake</b>", card_title),
            Paragraph("<b>Step 2: Guardrail Setup & Compilation</b>", card_title),
            Paragraph("<b>Step 3: Telephony Sandbox & Test Call</b>", card_title),
            Paragraph("<b>Step 4: Launch & Outbound Contacts</b>", card_title),
            Paragraph("<b>Step 5: WhatsApp Hub & Voice Secretary</b>", card_title),
        ],
        [
            Paragraph("Select from 10 Indian mother tongues. Drag-and-drop property or business brochure. AI digests terms in Hindi/vernacular.", card_body),
            Paragraph("Select business rule presets or speak rules. Click Deploy Agent: glowing compilation animation builds the agent.", card_body),
            Paragraph("Adversarial haggling defense: customer demands ₹18k, agent firmly holds ₹22k floor, books Sunday 11 AM walkthrough.", card_body),
            Paragraph("Sped-up contacts table: prioritize uncontacted leads and trigger automated outbound missed-call recovery campaigns.", card_body),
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
            Paragraph("<b>Live Evaluation Link:</b> Judges and evaluators can interact with the live deployed application at "
                      "<b><font color='#4f46e5'>https://agent-bharath-five.vercel.app</font></b>. "
                      "The app runs in zero-key evaluation mode using free Web Speech Synthesis and Sarvam AI voice bridges—no API credentials required to test!", card_body)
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
    # SLIDE 5: PRODUCTION ROADMAP & FUTURE SCALING
    # =========================================================================
    story.append(Paragraph("04 / ENGINEERING ROADMAP TO PRODUCTION", slide_kicker))
    story.append(Paragraph("From Hackathon Prototype to National Telco-Grade Infrastructure", slide_title))
    story.append(Spacer(1, 10))

    roadmap_data = [
        [
            Paragraph("<b>Phase 1: Telco SIP Trunking (Q1-Q2 2026)</b><br/><br/>"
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
                      "automatic PII masking on transcripts (Aadhaar/PAN/Phone redaction), and strict tenant-isolated vector databases.", card_body)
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
    # SLIDE 6: BUSINESS MODEL, UNIT ECONOMICS & TAM
    # =========================================================================
    story.append(Paragraph("05 / BUSINESS MODEL & UNIT ECONOMICS", slide_kicker))
    story.append(Paragraph("High Gross Margin Freemium Engine Tailored for Bharat", slide_title))
    story.append(Spacer(1, 10))

    biz_cards = [
        [
            Paragraph("<b>Free Tier (Zero Friction)</b><br/><br/>"
                      "• <b>50 Calls / Month Free Forever</b>.<br/>"
                      "• Perfect for micro-merchants, local clinics, and solo brokers.<br/>"
                      "• Every call includes WhatsApp confirmation: 'Powered by AgentBharat'.<br/>"
                      "• Drives viral peer referral across local trader associations.", card_body),
            Paragraph("<b>Pro Tier (₹799 / month)</b><br/><br/>"
                      "• <b>500 Calls / Month Included</b>.<br/>"
                      "• Custom caller greeting with business brand name.<br/>"
                      "• Dedicated Indian virtual number (+91).<br/>"
                      "• Automated evening WhatsApp Voice Secretary debrief.<br/>"
                      "• Outbound missed-call recovery engine.", card_body),
            Paragraph("<b>Business Tier (₹1,999 / month)</b><br/><br/>"
                      "• <b>2,000 Calls / Month + Multi-Agent</b>.<br/>"
                      "• Multi-location routing (e.g. 3 clinic branches).<br/>"
                      "• WhatsApp Voice-Back Bar interactive updates.<br/>"
                      "• API access to Google Sheets & Tally CRM.<br/>"
                      "• Priority Indian telco routing.", card_body),
        ]
    ]
    t_biz = Table(biz_cards, colWidths=[240, 240, 240])
    t_biz.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_biz)
    story.append(Spacer(1, 12))

    econ_data = [
        [
            Paragraph("<b>Cost per Call Minute (Groq + Sarvam):</b> ₹0.48", card_body),
            Paragraph("<b>Revenue per Call Minute (Pro Plan):</b> ₹2.00", card_body),
            Paragraph("<b>Gross Profit Margin:</b> <font color='#059669'><b>76%</b></font>", card_body),
            Paragraph("<b>Payback Period:</b> < 30 Days", card_body),
        ]
    ]
    t_econ = Table(econ_data, colWidths=[180, 180, 180, 180])
    t_econ.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#ecfdf5')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#6ee7b7')),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_econ)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 7: COMPETITIVE MOAT & WHY WE WIN
    # =========================================================================
    story.append(Paragraph("06 / COMPETITIVE ADVANTAGE", slide_kicker))
    story.append(Paragraph("Why Global Voice AI Cannot Win in India Without AgentBharat", slide_title))
    story.append(Spacer(1, 10))

    comp_table = [
        [
            Paragraph("<b>Dimension</b>", card_title),
            Paragraph("<b>Global Solutions (Bland, Vapi, Retell)</b>", card_title),
            Paragraph("<b>AgentBharat (Built for Bharat)</b>", card_title),
        ],
        [
            Paragraph("<b>Cost & Currency</b>", card_body),
            Paragraph("$0.12 - $0.25 per minute (~₹10 - ₹20/min). Far too expensive for Indian small businesses.", card_body),
            Paragraph("<b>₹0.48/minute cost base</b>. Priced in INR for MSME affordability at ₹799/month.", card_body),
        ],
        [
            Paragraph("<b>Vernacular & Dialects</b>", card_body),
            Paragraph("English-first; fails miserably on code-mixed Hinglish, Tamil, Telugu, and Indian regional accents.", card_body),
            Paragraph("<b>Native 10 Indian languages</b> with Sarvam AI regional acoustic models & Whisper code-mixing.", card_body),
        ],
        [
            Paragraph("<b>Setup Barrier</b>", card_body),
            Paragraph("Requires writing system prompts, webhook APIs, JSON schemas, and technical dashboards.", card_body),
            Paragraph("<b>Zero typing, zero code</b>: merchant speaks their rules or uploads PDF brochure.", card_body),
        ],
        [
            Paragraph("<b>Hallucination Guardrails</b>", card_body),
            Paragraph("Probabilistic LLM system prompts; easily tricked into conceding discounts by haggling callers.", card_body),
            Paragraph("<b>Hardcoded 5-Pillar Guardrails</b>: strict mathematical price floors enforced in code.", card_body),
        ],
        [
            Paragraph("<b>Merchant Workflow</b>", card_body),
            Paragraph("Web dashboard login required; ignored by non-technical Indian merchants.", card_body),
            Paragraph("<b>WhatsApp-Native Hub</b>: 8 PM audio voice secretary debrief + 1-click lead cards.", card_body),
        ],
    ]
    t_comp = Table(comp_table, colWidths=[150, 280, 290])
    t_comp.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_card_highlight),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_comp)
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
                      "<b>🎬 Final Demo Video:</b> C:\\Users\\NEHITH\\Videos\\AgentBharat_Demo_Final.mp4 (2m 57s) &nbsp;&nbsp;|&nbsp;&nbsp; "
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
