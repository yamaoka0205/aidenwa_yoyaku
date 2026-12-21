"""Party size → table capacity rules."""

from __future__ import annotations


def required_capacity(party_size: int) -> int | None:
    """Minimum table capacity that can seat the party, or None if human handoff is required."""
    if party_size < 1:
        raise ValueError("partySize must be >= 1")
    if party_size <= 2:
        return 2
    if party_size <= 4:
        return 4
    if party_size <= 6:
        return 6
    return None


def table_fits(capacity: int, party_size: int) -> bool:
    minimum = required_capacity(party_size)
    if minimum is None:
        return False
    return int(capacity) >= minimum
