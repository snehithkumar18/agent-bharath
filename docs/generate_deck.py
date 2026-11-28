import os
from reportlab.lib.pagesizes import landscape, letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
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
        # Slide dimensions
        width, height = landscape(letter)

        # Header bar (slides 2+)
        if self._pageNumber > 1:
            self.setFillColor(colors.HexColor('#7c3aed'))
            self.rect(40, height - 35, width - 80, 2, fill=True, stroke=False)
            
            self.setFont("Helvetica-Bold", 8)
            self.setFillColor(colors.HexColor('#64748b'))
            self.drawString(40, height - 28, "AGENT BHARAT  |  SCALER x WISPR FLOW HACKATHON 2026")
            
            self.setFont("Helvetica", 8)
            self.drawRightString(width - 40, height - 28, "Theme: Livelihoods & Small Business")

            # Footer
            self.setFont("Helvetica", 8)
            self.setFillColor(colors.HexColor('#94a3b8'))
            self.drawString(40, 20, "Confidential - Team AGENT BHARATH - Scaler x Wispr Flow Round 2 Submission")
            page_text = f"Slide {self._pageNumber} of {page_count}"
            self.drawRightString(width - 40, 20, page_text)

        self.restoreState()

def build_pdf(filename):
    doc = SimpleDocTemplate(
        filename,
        pagesize=landscape(letter),
        leftMargin=40,
        rightMargin=40,
        topMargin=45,
        bottomMargin=35
    )

    styles = getSampleStyleSheet()
    
    # Custom Palette
    c_primary = colors.HexColor('#7c3aed')      # Violet 600
    c_dark = colors.HexColor('#0f172a')         # Slate 900
    c_slate = colors.HexColor('#334155')        # Slate 700
    c_muted = colors.HexColor('#64748b')        # Slate 500
    c_bg_card = colors.HexColor('#f8fafc')      # Slate 50
    c_emerald = colors.HexColor('#059669')      # Emerald 600
    c_border = colors.HexColor('#e2e8f0')       # Slate 200

    title_cover = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=38,
        leading=44,
        textColor=c_dark
    )

    subtitle_cover = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=24,
        textColor=c_primary
    )

    slide_title = ParagraphStyle(
        'SlideTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=c_dark
    )

    slide_kicker = ParagraphStyle(
        'SlideKicker',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=c_primary
    )

    body_text = ParagraphStyle(
        'BodyDark',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=c_slate
    )

    card_title = ParagraphStyle(
        'CardTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=14,
        textColor=c_dark
    )

    card_body = ParagraphStyle(
        'CardBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=c_slate
    )

    stat_num = ParagraphStyle(
        'StatNum',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=c_primary,
        alignment=1
    )

    stat_label = ParagraphStyle(
        'StatLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=c_dark,
        alignment=1
    )

    story = []

    # =========================================================================
    # SLIDE 1: COVER
    # =========================================================================
    story.append(Spacer(1, 40))
    story.append(Paragraph("BUILD FOR BHARAT • ROUND 2 BUILD PROTOTYPE", ParagraphStyle(
        'SubKicker', fontName='Helvetica-Bold', fontSize=10, textColor=c_primary, leading=12
    )))
    story.append(Spacer(1, 10))
    story.append(Paragraph("AGENT BHARAT", title_cover))
    story.append(Spacer(1, 6))
    story.append(Paragraph("The Voice-First AI Agent Factory for India's 63 Million Small Businesses", subtitle_cover))
    story.append(Spacer(1, 15))
    story.append(Paragraph(
        "Zero text prompt engineering. Zero typing. Built with Wispr Flow code-switching dictation, "
        "Sarvam AI regional voice synthesis, and locked anti-hallucination guardrails.",
        body_text
    ))
    story.append(Spacer(1, 45))

    meta_table_data = [
        [
            Paragraph("<b>Team:</b> AGENT BHARATH", body_text),
            Paragraph("<b>Hackathon:</b> Scaler × Wispr Flow 2026", body_text),
            Paragraph("<b>Theme:</b> Livelihoods & Small Business", body_text),
        ],
        [
            Paragraph("<b>Author:</b> BARKAM SNEHITH KUMAR", body_text),
            Paragraph("<b>Submission Date:</b> November 2026", body_text),
            Paragraph("<b>Status:</b> Round 2 Production Build", body_text),
        ]
    ]
    meta_table = Table(meta_table_data, colWidths=[240, 240, 240])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(meta_table)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 2: THE PROBLEM IN BHARAT
    # =========================================================================
    story.append(Paragraph("01 / PROBLEM STATEMENT", slide_kicker))
    story.append(Paragraph("Bharat's Small Businesses Lose 30–40% of Daily Revenue to Missed Calls", slide_title))
    story.append(Spacer(1, 12))

    # 3 Stat Cards
    stat_row = [
        [
            Paragraph("63 Million", stat_num),
            Paragraph("38% Calls Lost", stat_num),
            Paragraph("0% English Prompts", stat_num)
        ],
        [
            Paragraph("Micro, Small & Medium Enterprises across Tier-1, 2, and 3 India driving 30% of GDP.", stat_label),
            Paragraph("Customer calls ring out during site visits, clinic surgeries, or busy shop floor hours.", stat_label),
            Paragraph("Traditional agent platforms (Bland, Vapi) demand complex English prompt engineering.", stat_label)
        ]
    ]
    t_stats = Table(stat_row, colWidths=[240, 240, 240])
    t_stats.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f5f3ff')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#ddd6fe')),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
    ]))
    story.append(t_stats)
    story.append(Spacer(1, 15))

    problem_cards = [
        [
            Paragraph("<b>The Prompt Engineering Chasm</b><br/><br/>"
                      "Existing AI voice builders assume enterprise developers writing system prompts in English. "
                      "A real estate broker in Indore or a dentist in Vijayawada cannot write regex, token guardrails, or state machines.", card_body),
            Paragraph("<b>Lethal Hallucination & Discount Leaks</b><br/><br/>"
                      "Generalist LLMs collapse under aggressive Indian bargaining. When a customer says 'bhaiya discount dedo', "
                      "unbounded agents fold and promise unauthorized ₹15k deals on ₹22k properties.", card_body),
            Paragraph("<b>Voice-First Reality of Bharat</b><br/><br/>"
                      "Indian merchants run their entire trade over voice notes, phone calls, and WhatsApp. "
                      "Typing dashboards fail. Any viable tool must be configured purely by speaking naturally.", card_body),
        ]
    ]
    t_probs = Table(problem_cards, colWidths=[240, 240, 240])
    t_probs.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_probs)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 3: TARGET USERS & PERSONAS
    # =========================================================================
    story.append(Paragraph("02 / TARGET USERS", slide_kicker))
    story.append(Paragraph("High-Ticket Service MSMEs in Tier-2 and Tier-3 Bharat", slide_title))
    story.append(Spacer(1, 14))

    personas = [
        [
            Paragraph("<b>Rajesh Sharma • Real Estate Broker</b><br/>"
                      "<i>Indore, Madhya Pradesh • Speaks Hinglish</i><br/><br/>"
                      "• <b>Pain:</b> Misses 12 rental inquiries every Sunday while showing physical properties.<br/>"
                      "• <b>Risk:</b> Agents discount rent or book bachelors in family-only apartments.<br/>"
                      "• <b>Value:</b> AgentBharat qualifies budget, enforces ₹22k floor, books Sunday site visits.", card_body),
            Paragraph("<b>Dr. Haritha Rao • Dental Specialist</b><br/>"
                      "<i>Vijayawada, Andhra Pradesh • Speaks Telugu / English</i><br/><br/>"
                      "• <b>Pain:</b> In surgery 6 hours/day; clinic receptionist mishandles emergency tooth pain calls.<br/>"
                      "• <b>Risk:</b> Wrong clinic timing given, OPD fee haggling, missed root canal appointments.<br/>"
                      "• <b>Value:</b> Voice agent collects symptoms, checks slot, sends instant WhatsApp confirmation.", card_body),
            Paragraph("<b>Vikram Patel • Automobile Workshop</b><br/>"
                      "<i>Ahmedabad, Gujarat • Speaks Gujarati / Hindi</i><br/><br/>"
                      "• <b>Pain:</b> Loud garage floor prevents answering calls; customers go to authorized centers.<br/>"
                      "• <b>Risk:</b> Quoting vague repair estimates before car inspection.<br/>"
                      "• <b>Value:</b> Agent locks base inspection fee at ₹499 and logs car model for workshop pickup.", card_body)
        ]
    ]
    t_personas = Table(personas, colWidths=[240, 240, 240])
    t_personas.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_personas)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 4: THE SOLUTION - 4-PILLAR VOICE AGENT FACTORY
    # =========================================================================
    story.append(Paragraph("03 / THE SOLUTION", slide_kicker))
    story.append(Paragraph("AgentBharat: Zero-Prompting Voice Factory with Locked Guardrails", slide_title))
    story.append(Spacer(1, 14))

    pillars = [
        [
            Paragraph("<b>1. Spoken Onboarding</b><br/><br/>"
                      "Merchant selects their native language (10 Indian languages). Sarvam AI speaks warm greeting. "
                      "Merchant speaks business rules naturally using Wispr Flow code-switching.", card_body),
            Paragraph("<b>2. 4-Pillar Universal Schema</b><br/><br/>"
                      "Automatically structures unstructured speech into:<br/>"
                      "• Business Identity & Offerings<br/>"
                      "• Hard Non-Negotiable Price Floor<br/>"
                      "• Negative Disqualifier Policies<br/>"
                      "• Post-Call Fulfillment Action", card_body),
            Paragraph("<b>3. Zero-Discount Engine</b><br/><br/>"
                      "Deterministic system guardrails block price negotiation. "
                      "Even when callers aggressively demand discounts, the agent stands firm with zero hallucination.", card_body),
            Paragraph("<b>4. WhatsApp Lead Card & Debrief</b><br/><br/>"
                      "Instantly sends a rich WhatsApp card with full lead qualification plus a 30-second audio debrief player "
                      "for rapid 1-tap owner callback.", card_body),
        ]
    ]
    t_pillars = Table(pillars, colWidths=[175, 185, 180, 180])
    t_pillars.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_pillars)
    story.append(Spacer(1, 15))

    # Architecture summary
    arch_box = [
        [
            Paragraph("<b>End-to-End User Experience:</b> Merchant Speaks (Wispr Flow)  ➡️  Deterministic 4-Pillar Compilation  ➡️  In-Browser Test Call (Vani Orb)  ➡️  WhatsApp Lead Card & 30s Audio Secretary", card_body)
        ]
    ]
    t_arch = Table(arch_box, colWidths=[720])
    t_arch.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#faf5ff')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#d8b4fe')),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 14),
    ]))
    story.append(t_arch)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 5: DOWNSTREAM DEPENDENCIES & TECH STACK
    # =========================================================================
    story.append(Paragraph("04 / DEPENDENCIES & ARCHITECTURE", slide_kicker))
    story.append(Paragraph("Production Pipeline & Downstream Technical Stack", slide_title))
    story.append(Spacer(1, 14))

    deps = [
        [
            Paragraph("<b>Component</b>", card_title),
            Paragraph("<b>Technology Provider</b>", card_title),
            Paragraph("<b>Purpose in AgentBharat</b>", card_title),
            Paragraph("<b>Zero-Key Resilient Fallback</b>", card_title),
        ],
        [
            Paragraph("Creator Speech Dictation", card_body),
            Paragraph("<b>Wispr Flow SDK</b>", card_body),
            Paragraph("Code-switching multilingual dictation for creator business onboarding.", card_body),
            Paragraph("In-browser Web Speech API fallback", card_body),
        ],
        [
            Paragraph("Regional Voice Synthesis", card_body),
            Paragraph("<b>Sarvam AI (Bulbul v2)</b>", card_body),
            Paragraph("Authentic Indian-accented speech across 10 Indian languages.", card_body),
            Paragraph("Web Audio SpeechSynthesis fallback", card_body),
        ],
        [
            Paragraph("Real-Time STT Pipeline", card_body),
            Paragraph("<b>Deepgram Nova-2</b>", card_body),
            Paragraph("Ultra-low latency STT for caller audio streaming.", card_body),
            Paragraph("Pre-compiled interactive scenario harness", card_body),
        ],
        [
            Paragraph("Conversational LLM Engine", card_body),
            Paragraph("<b>Groq (Llama-3-70B-Versatile)</b>", card_body),
            Paragraph("Sub-400ms inference with strict 4-pillar guardrails.", card_body),
            Paragraph("Deterministic local guardrail rules engine", card_body),
        ],
        [
            Paragraph("Carrier Telephony (Roadmap)", card_body),
            Paragraph("<b>Exotel / Twilio SIP Trunk</b>", card_body),
            Paragraph("Inbound 10-digit virtual phone numbers and call forwarding.", card_body),
            Paragraph("In-browser WebRTC call sandbox", card_body),
        ],
        [
            Paragraph("Fulfillment Dispatch", card_body),
            Paragraph("<b>WhatsApp Business API</b>", card_body),
            Paragraph("Lead qualification cards and 30s voice debrief dispatch.", card_body),
            Paragraph("Interactive simulated WhatsApp dashboard", card_body),
        ],
    ]
    t_deps = Table(deps, colWidths=[150, 160, 220, 190])
    t_deps.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#ede9fe')),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_deps)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 6: GO-TO-MARKET & LAUNCH PLAN
    # =========================================================================
    story.append(Paragraph("05 / LAUNCH PLAN & GO-TO-MARKET", slide_kicker))
    story.append(Paragraph("A Viral WhatsApp-Driven Distribution Engine for Bharat", slide_title))
    story.append(Spacer(1, 14))

    gtm_cards = [
        [
            Paragraph("<b>Phase 1: Pilot in High-Value Verticals</b><br/><br/>"
                      "• Launch with 50 real estate brokers in Indore & 30 dental clinics in Hyderabad/Vijayawada.<br/>"
                      "• Zero upfront hardware: activate via WhatsApp voice note in 2 minutes.<br/>"
                      "• Target: 95% qualification accuracy and 0% discount leakage.", card_body),
            Paragraph("<b>Phase 2: Viral WhatsApp Referral Loop</b><br/><br/>"
                      "• When an agent resolves a call, the caller receives a WhatsApp card: 'Powered by AgentBharat'.<br/>"
                      "• Merchants invite peer business owners with 1 tap: 'Get your own AI phone secretary'.<br/>"
                      "• Organic viral coefficient K > 0.8 among local trade associations.", card_body),
            Paragraph("<b>Phase 3: Unit Economics & Freemium</b><br/><br/>"
                      "• <b>Free Tier:</b> 50 calls/month included forever for micro-merchants.<br/>"
                      "• <b>Pro Tier:</b> ₹999/month for unlimited calls, custom business hours, and WhatsApp CRM sync.<br/>"
                      "• Blended gross margin > 72% at scale on Groq + Sarvam API pricing.", card_body),
        ]
    ]
    t_gtm = Table(gtm_cards, colWidths=[240, 240, 240])
    t_gtm.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_bg_card),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_gtm)
    story.append(PageBreak())

    # =========================================================================
    # SLIDE 7: HACKATHON EVALUATION SUMMARY & REPO
    # =========================================================================
    story.append(Paragraph("06 / EVALUATION CRITERIA & CONCLUSION", slide_kicker))
    story.append(Paragraph("Built for Bharat • Ready for Evaluation", slide_title))
    story.append(Spacer(1, 14))

    eval_items = [
        [
            Paragraph("<b>Evaluation Criterion</b>", card_title),
            Paragraph("<b>How AgentBharat Delivers</b>", card_title),
            Paragraph("<b>Verification in Demo / Code</b>", card_title),
        ],
        [
            Paragraph("Voice-First for India", card_body),
            Paragraph("Full natural speech creation in 10 Indian mother tongues. No typing or English required.", card_body),
            Paragraph("Step 1 Language Gate & Sarvam conversational onboarding.", card_body),
        ],
        [
            Paragraph("Real Problem in Theme", card_body),
            Paragraph("Recovers lost revenue for 63M MSMEs suffering 30-40% call dropoff without staff overhead.", card_body),
            Paragraph("WhatsApp Lead Card with 30s Audio Secretary debrief.", card_body),
        ],
        [
            Paragraph("Zero-Key Execution", card_body),
            Paragraph("Clean containerization runs out of the box with docker compose up without API keys.", card_body),
            Paragraph("docker-compose.yml + intelligent deterministic fallback.", card_body),
        ],
        [
            Paragraph("Anti-Hallucination Guardrails", card_body),
            Paragraph("Deterministic 4-pillar schema locks prices and prevents unauthorized haggling concession.", card_body),
            Paragraph("Live Judge Adversarial Stress-Test buttons in sandbox.", card_body),
        ],
    ]
    t_eval = Table(eval_items, colWidths=[180, 280, 260])
    t_eval.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#ede9fe')),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_eval)
    story.append(Spacer(1, 25))

    footer_cta = [
        [
            Paragraph("<b>GitHub Repository:</b> https://github.com/snehithkumar18/agent-bharath &nbsp;&nbsp;|&nbsp;&nbsp; <b>Team:</b> AGENT BHARATH", ParagraphStyle(
                'FooterCTA', fontName='Helvetica-Bold', fontSize=10, textColor=colors.HexColor('#4338ca'), alignment=1
            ))
        ]
    ]
    t_cta = Table(footer_cta, colWidths=[720])
    t_cta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#e0e7ff')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#a5b4fc')),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_cta)

    doc.build(story, canvasmaker=NumberedCanvas)

if __name__ == '__main__':
    pdf_path = os.path.join(os.path.dirname(__file__), 'AgentBharat_Pitch_Deck.pdf')
    build_pdf(pdf_path)
    print(f"Successfully generated: {pdf_path}")
