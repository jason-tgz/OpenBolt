"""Alby API client for paying BOLT11 Lightning invoices."""

import httpx
from .config import settings

ALBY_PAY_URL = "https://api.getalby.com/payments/bolt11"


async def pay_invoice(invoice: str) -> str:
    """Pay a BOLT11 invoice via the Alby API.

    Returns the hex-encoded payment preimage.
    Raises httpx.HTTPStatusError on failure.
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            ALBY_PAY_URL,
            json={"invoice": invoice},
            headers={
                "Authorization": f"Bearer {settings.alby_access_token}",
                "Content-Type": "application/json",
            },
        )
        resp.raise_for_status()
        data = resp.json()
        preimage = data.get("payment_preimage")
        if not preimage:
            raise ValueError(
                f"Alby response missing payment_preimage: {data}"
            )
        return preimage
