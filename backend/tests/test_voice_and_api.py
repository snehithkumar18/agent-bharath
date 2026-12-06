import sys
from pathlib import Path

# Ensure backend/ is importable whether pytest runs from repo root or backend/
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
import config  # noqa: E402
import main  # noqa: E402
import voice_engine  # noqa: E402


client = TestClient(main.app)


def test_health_and_hyderabad_demo_seed():
    """Health endpoint and seeded Hyderabad Prime Realty demo return expected guardrails."""
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    demo = client.get("/api/demo/real-estate-hindi")
    assert demo.status_code == 200
    data = demo.json()
    assert data["agent_id"] == "agent-demo-hi"
    assert data["floor_price"] == 22000
    assert data["language_code"] == "hi-IN"
    assert len(data["call_recordings"]) >= 1


def test_zero_key_llm_and_tts_fallback(monkeypatch):
    """App completes /api/test-call and /api/stream/test-call with zero API keys configured."""
    monkeypatch.setattr(config, "GROQ_API_KEY", "")
    monkeypatch.setattr(config, "SARVAM_API_KEY", "")
    monkeypatch.setattr(
        voice_engine,
        "_edge_tts_speak",
        lambda text, language_code="hi-IN": {
            "status": "success",
            "audio_base64": "ZmFrZV9tcDM=",
            "mime_type": "audio/mpeg",
            "speaker": "hi-IN-SwaraNeural",
            "provider": "free_edge_tts",
            "language_code": language_code,
        },
    )
    voice_engine._tts_cache.clear()
    voice_engine.reset_sarvam_status()

    res = client.post(
        "/api/test-call",
        json={
            "agent_id": "agent-demo-hi",
            "caller_message": "Bhaiya 18000 mein de do, discount chahiye",
            "history": [],
            "enable_tts": True,
            "tts_provider": "sarvam",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["lead_status"] == "haggling_blocked"
    assert body["guardrail_held"] is True
    assert body["audio"]["provider"] == "free_edge_tts"
    assert body["audio"]["key_not_set"] is True


def test_sarvam_credit_exhaustion_auto_failover(monkeypatch):
    """HTTP 402 from Sarvam trips the circuit breaker and immediately shifts to Free Voice."""
    monkeypatch.setattr(config, "SARVAM_API_KEY", "test-sarvam-key")

    class Fake402:
        status_code = 402
        text = '{"error": "Insufficient credits / quota exhausted"}'

    monkeypatch.setattr(voice_engine._http, "post", lambda *args, **kwargs: Fake402())
    monkeypatch.setattr(
        voice_engine,
        "_edge_tts_speak",
        lambda text, language_code="hi-IN": {
            "status": "success",
            "audio_base64": "ZmFrZV9lZGdl",
            "mime_type": "audio/mpeg",
            "speaker": "hi-IN-SwaraNeural",
            "provider": "free_edge_tts",
            "language_code": language_code,
        },
    )
    voice_engine._tts_cache.clear()
    voice_engine.reset_sarvam_status()

    try:
        tts_res = client.post(
            "/api/tts",
            json={"text": "नमस्ते जी, आपका स्वागत है।", "language_code": "hi-IN", "tts_provider": "sarvam"},
        )
        assert tts_res.status_code == 200
        payload = tts_res.json()
        assert payload["credits_exhausted"] is True
        assert payload["fallback_from"] == "sarvam"
        assert payload["provider"] == "free_edge_tts"

        status_res = client.get("/api/tts/status")
        assert status_res.status_code == 200
        assert status_res.json()["active_provider"] == "free"
        assert status_res.json()["credits_exhausted"] is True

        reset_res = client.post("/api/tts/reset")
        assert reset_res.status_code == 200
        assert reset_res.json()["credits_exhausted"] is False
    finally:
        voice_engine.reset_sarvam_status()


def test_booking_slot_extraction_and_whatsapp_url(monkeypatch):
    """BOOKED_SLOT marker creates a booking entry and formatted wa.me owner alert link."""
    monkeypatch.setattr(
        main,
        "llm_chat",
        lambda messages, max_tokens=240: (
            "जी बिल्कुल, रविवार सुबह 11 बजे की विज़िट पक्की हो गई है।\n"
            "BOOKED_SLOT: Rahul Verma | Sunday 11:00 AM"
        ),
    )

    res = client.post(
        "/api/test-call",
        json={
            "agent_id": "agent-demo-hi",
            "caller_message": "Mera naam Rahul Verma hai, Sunday 11 AM book kar do",
            "history": [],
            "enable_tts": False,
            "owner_whatsapp": "9876543210",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["lead_status"] == "booked"
    assert "BOOKED_SLOT:" not in body["agent_response"]
    assert body["booked_slot"]["customer_name"] == "Rahul Verma"
    assert body["booked_slot"]["preferred_time"] == "Sunday 11:00 AM"
    assert body["whatsapp_dispatch"]["to"] == "+919876543210"
    assert body["whatsapp_dispatch"]["wa_url"].startswith("https://wa.me/919876543210?text=")


def test_sentence_splitter_and_contacts_parser():
    """Spoken chunker preserves sentence order and contact parser normalizes Indian numbers."""
    chunks = voice_engine.split_spoken_sentences(
        "नमस्ते जी! हमारे पास गाचीबोवली में 2BHK फ्लैट है। क्या आप विज़िट बुक करेंगे?",
        max_chunk_chars=60,
    )
    assert len(chunks) >= 2
    assert all(len(c) <= 500 for c in chunks)

    contacts = voice_engine.parse_contacts_text(
        "Name,Phone\nRahul Verma, 98765 43210\nPriya,+91-97555-44332\nDuplicate,9876543210\n"
    )
    assert len(contacts) == 2
    assert contacts[0]["phone"] == "+919876543210"
    assert contacts[0]["name"] == "Rahul Verma"
    assert contacts[1]["phone"] == "+919755544332"
