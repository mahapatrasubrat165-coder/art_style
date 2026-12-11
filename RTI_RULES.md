# RTI / Art AI — implementation notes

This branch is a non-production implementation branch. It is not deployed.

## Current behavior
- `POST /api/rti/chat` is the customer-facing assistant API.
- Customer-facing identity is always **Art AI**. Provider names are not returned; provider names are also sanitized from generated replies.
- Report/complaint/scam keywords are handled before any provider call. That path uses fixed rules and does not call Gemini, GroqCloud or OpenRouter.
- The fixed rules cover agency identity, founders, respectful complaint handling, contact-number privacy, team joining and agency contact hours.
- Normal requests rotate across configured Gemini, GroqCloud and OpenRouter sources. One request is attempted per source; no retry loop is used.
- Chat context is limited to four messages, 1,200 characters per message, 3,000 characters total and 192 generated tokens.
- Portfolio and story knowledge is read from Cloudinary/Firebase and cached for 60 seconds. Hosting prices are included from the current website plans. Story expiry is never promised unless an expiry field is actually available.
- Art AI is intended to work 24/7 during normal traffic. Human operator contact hours remain 07:00–22:30 IST.

## Traffic and quota protection
- Default global traffic tripwire: 50 non-rule requests per rolling minute.
- Default concurrent AI request tripwire: 25.
- When traffic protection trips, RTI returns a fixed busy response and holds provider-backed chat until the next 07:00 IST.
- A provider quota/billing exhaustion response blocks that provider until the next 00:00 IST. If all configured providers are exhausted, RTI holds provider-backed chat until the next 07:00 IST. Midnight token-counter reset does not clear a 07:00 hold.
- Optional daily token budgets are configured with:
  - `RTI_GEMINI_DAILY_TOKEN_LIMIT`
  - `RTI_GROQ_DAILY_TOKEN_LIMIT`
  - `RTI_OPENROUTER_DAILY_TOKEN_LIMIT`
- A value of `0` means no internal daily token cap. Provider-side 429/quota responses are still observed.
- Traffic and token counters currently live in the running Node process. A backend restart resets those counters and the temporary circuit state. Persistent shared counters are a required follow-up before relying on this for multi-instance production traffic.

## Owner panel
The Owner Workspace has an **RTI / Art AI** tab with live status, provider readiness, in-process token counts, traffic thresholds and the configured hold state.

## Not yet implemented / needs owner confirmation
- Report messages currently start a rule-based guided response; they are not yet stored as a formal support ticket.
- Google review posting cannot be completed by a normal website form alone. The customer must finish submitting the review in Google Maps. The exact official “Write a review” URL for the ART Style listing is required before the review flow can be connected safely.
- No voice provider is configured. “Free voice” cannot be guaranteed until a provider and its actual free-tier limits are confirmed.
- The public chat UI, appointment/contact action buttons, review form and full redesigned UI are follow-up UI work. This branch currently adds the backend route and Owner Workspace monitoring only.
- The existing owner-only provider test panel is retained; it is separate from the customer-facing Art AI route.
