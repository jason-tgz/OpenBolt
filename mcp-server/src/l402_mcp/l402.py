"""L402 challenge parsing and BOLT11 minimal amount decoder."""

import re
import math
from dataclasses import dataclass


@dataclass
class L402Challenge:
    macaroon: str
    invoice: str


_L402_RE = re.compile(
    r'[Ll]402\s+'
    r'macaroon="(?P<macaroon>[^"]+)"'
    r'[,\s]+'
    r'invoice="(?P<invoice>[^"]+)"'
)

_BOLT11_AMOUNT_RE = re.compile(
    r'^ln(?:bc|tb|bcrt)(?P<amount>\d+)(?P<multiplier>[munp])?1',
    re.IGNORECASE,
)

_MULTIPLIERS: dict[str, float] = {
    "m": 1e-3,
    "u": 1e-6,
    "n": 1e-9,
    "p": 1e-12,
}


def parse_l402_challenge(header: str) -> L402Challenge:
    """Parse a WWW-Authenticate header containing an L402 challenge.

    Expected format:
        L402 macaroon="<base64>", invoice="<bolt11>"
    """
    match = _L402_RE.search(header)
    if not match:
        raise ValueError(f"Could not parse L402 challenge from header: {header!r}")
    return L402Challenge(
        macaroon=match.group("macaroon"),
        invoice=match.group("invoice"),
    )


def decode_bolt11_amount_sats(invoice: str) -> int | None:
    """Extract the amount in satoshis from a BOLT11 invoice string.

    Returns None if the invoice has no encoded amount (zero-amount invoice).

    BOLT11 human-readable part encodes amount as:
        ln + <network> + <amount><multiplier> + "1" + <data>
    where the amount is in BTC and multiplier is m/u/n/p.
    """
    match = _BOLT11_AMOUNT_RE.match(invoice)
    if not match:
        return None

    amount_str = match.group("amount")
    multiplier_char = match.group("multiplier")

    if not amount_str:
        return None

    amount_btc = int(amount_str)
    if multiplier_char:
        amount_btc_float = amount_btc * _MULTIPLIERS[multiplier_char.lower()]
    else:
        amount_btc_float = float(amount_btc)

    sats = math.ceil(amount_btc_float * 1e8)
    return sats
