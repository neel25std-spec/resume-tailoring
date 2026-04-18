"""Minimal OpenRouter client built on httpx for OpenAI-compatible chat calls."""

from __future__ import annotations

from typing import Any

import httpx

from config import MODEL_ID, OPENROUTER_API_KEY, OPENROUTER_BASE_URL


def _build_headers(extra_headers: dict[str, str] | None = None) -> dict[str, str]:
    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    }
    if extra_headers:
        headers.update(extra_headers)
    return headers


async def create_chat_completion(
    messages: list[dict[str, Any]],
    *,
    temperature: float = 0.1,
    response_format: dict[str, Any] | None = None,
    extra_headers: dict[str, str] | None = None,
) -> str:
    """Send a chat completion request to OpenRouter and return the text content."""
    if not OPENROUTER_API_KEY:
        raise ValueError("OPENROUTER_API_KEY is not set.")

    payload: dict[str, Any] = {
        "model": MODEL_ID,
        "messages": messages,
        "temperature": temperature,
    }
    if response_format:
        payload["response_format"] = response_format

    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(
            f"{OPENROUTER_BASE_URL}/chat/completions",
            headers=_build_headers(extra_headers),
            json=payload,
        )

    try:
        response.raise_for_status()
    except httpx.HTTPStatusError as exc:
        detail = exc.response.text.strip()
        raise ValueError(f"OpenRouter request failed: {detail or exc}") from exc

    data = response.json()
    content = data.get("choices", [{}])[0].get("message", {}).get("content")
    if not isinstance(content, str) or not content.strip():
        raise ValueError("OpenRouter returned an empty response.")

    return content.strip()
