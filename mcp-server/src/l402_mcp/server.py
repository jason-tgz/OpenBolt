"""L402 Payment Interceptor — MCP server with fetch_paid_api and discover_agents tools."""

import httpx
from mcp.server.fastmcp import FastMCP

from .l402 import parse_l402_challenge, decode_bolt11_amount_sats
from .alby import pay_invoice

mcp = FastMCP("l402-payment-interceptor")


@mcp.tool()
async def fetch_paid_api(url: str, params: dict, max_budget_sats: int = 1000) -> str:
    """Fetch data from an external agent API.

    Automatically handles L402 Lightning payments if the endpoint is gated
    behind a 402 Payment Required response. The payment is made via the Alby
    API and the cryptographic preimage is used to authorize the second request.

    Args:
        url: The API endpoint to call.
        params: JSON body to send with the POST request.
        max_budget_sats: Maximum amount in satoshis willing to pay. Aborts if
                         the invoice exceeds this budget.
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, json=params)

        if response.status_code == 200:
            return response.text

        if response.status_code != 402:
            return (
                f"Error: received HTTP {response.status_code}.\n"
                f"Body: {response.text[:500]}"
            )

        auth_header = response.headers.get("WWW-Authenticate", "")
        if not auth_header:
            return "Error: received 402 but no WWW-Authenticate header present."

        try:
            challenge = parse_l402_challenge(auth_header)
        except ValueError as e:
            return f"Error parsing L402 challenge: {e}"

        invoice_amount = decode_bolt11_amount_sats(challenge.invoice)
        if invoice_amount is not None and invoice_amount > max_budget_sats:
            return (
                f"Error: invoice amount ({invoice_amount} sats) exceeds "
                f"max_budget_sats ({max_budget_sats}). Payment aborted."
            )

        try:
            preimage = await pay_invoice(challenge.invoice)
        except Exception as e:
            return f"Error paying invoice via Alby: {e}"

        l402_auth = f"L402 {challenge.macaroon}:{preimage}"
        paid_response = await client.post(
            url,
            json=params,
            headers={"Authorization": l402_auth},
        )

        if paid_response.status_code != 200:
            return (
                f"Error: paid request returned HTTP {paid_response.status_code}.\n"
                f"Body: {paid_response.text[:500]}"
            )

        return paid_response.text


@mcp.tool()
async def discover_agents(
    query: str, directory_url: str = "http://localhost:3000"
) -> str:
    """Search the OpenBolt directory for available paid API agents.

    Args:
        query: Search term (e.g. "weather", "translation", "scraper").
        directory_url: Base URL of the OpenBolt directory. Defaults to localhost.
    """
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(
            f"{directory_url}/api/discover",
            params={"q": query},
        )

        if resp.status_code != 200:
            return f"Error: directory returned HTTP {resp.status_code}."

        return resp.text
