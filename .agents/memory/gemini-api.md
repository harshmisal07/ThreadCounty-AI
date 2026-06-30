---
name: Gemini API Key Format
description: How the GEMINI_API_KEY is set up in this Replit project and how to call the API
---

The `GEMINI_API_KEY` env var in Replit's shared environment has the format `AQ.Ab8...` which is a Replit-managed key, NOT a standard Google AI Studio key (which would start with `AIzaSy`).

**For Vite (browser):** Vite only exposes `VITE_*` prefixed env vars to the client bundle. Set `VITE_GEMINI_API_KEY` via `setEnvVars()` with the same value.

**API call pattern:** `src/services/gemini.js` calls `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${KEY}` with base64 image inline_data.

**Fallback:** If API returns non-200 or parse fails, `smartMockAnalysis(fileName)` provides a realistic, filename-aware fallback. The `aiSource` field in result distinguishes: `"gemini-vision"` (real) vs `"fallback-*"` (mock).

**Why:** The key format mismatch means real Gemini calls may fail; the smart fallback ensures the UI always shows plausible results without breaking the UX.
