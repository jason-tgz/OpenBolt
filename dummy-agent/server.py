"""Dummy L402-gated weather agent for end-to-end testing.

Simulates an API that:
1. Returns HTTP 402 with an L402 challenge on unauthenticated requests.
2. Validates the L402 Authorization header and returns mock data on success.

For local testing, uses a known test preimage/payment-hash pair so the MCP
server can complete the flow without a real Lightning payment.
"""

import hashlib
import base64
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

app = FastAPI(title="Dummy Weather Agent (L402)")

TEST_PREIMAGE_HEX = "0" * 64
TEST_PAYMENT_HASH = hashlib.sha256(bytes.fromhex(TEST_PREIMAGE_HEX)).hexdigest()

TEST_MACAROON = base64.b64encode(
    b"test-macaroon-for-local-dev"
).decode()

TEST_INVOICE = (
    f"lnbc100n1ptest{TEST_PAYMENT_HASH[:20]}"
)

MOCK_WEATHER = {
    "location": "San Francisco, CA",
    "temperature_f": 62,
    "condition": "Partly Cloudy",
    "humidity_pct": 72,
    "wind_mph": 12,
    "forecast": [
        {"day": "Tomorrow", "high_f": 65, "low_f": 54, "condition": "Sunny"},
        {"day": "Day After", "high_f": 60, "low_f": 50, "condition": "Fog"},
    ],
}


def _parse_l402_auth(auth_header: str) -> tuple[str, str] | None:
    """Parse 'L402 <macaroon>:<preimage>' into (macaroon, preimage)."""
    if not auth_header.startswith("L402 "):
        return None
    payload = auth_header[5:].strip()
    if ":" not in payload:
        return None
    macaroon, preimage = payload.rsplit(":", 1)
    return macaroon, preimage


def _validate_preimage(preimage_hex: str) -> bool:
    """Check that SHA-256(preimage) matches the test payment hash."""
    try:
        preimage_bytes = bytes.fromhex(preimage_hex)
    except ValueError:
        return False
    return hashlib.sha256(preimage_bytes).hexdigest() == TEST_PAYMENT_HASH


@app.post("/weather")
async def weather(request: Request):
    auth = request.headers.get("Authorization", "")

    if auth:
        parsed = _parse_l402_auth(auth)
        if parsed:
            macaroon, preimage = parsed
            if macaroon == TEST_MACAROON and _validate_preimage(preimage):
                return JSONResponse(content=MOCK_WEATHER)

        return JSONResponse(
            status_code=401,
            content={"error": "Invalid L402 credentials"},
        )

    return JSONResponse(
        status_code=402,
        content={"error": "Payment Required"},
        headers={
            "WWW-Authenticate": (
                f'L402 macaroon="{TEST_MACAROON}", invoice="{TEST_INVOICE}"'
            )
        },
    )


@app.get("/info")
async def info():
    """Public metadata about this agent."""
    return {
        "name": "Dummy Weather Agent",
        "description": "Returns mock weather data for San Francisco. L402-gated at 100 sats.",
        "price_sats": 100,
        "test_preimage": TEST_PREIMAGE_HEX,
        "test_macaroon": TEST_MACAROON,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8402)
