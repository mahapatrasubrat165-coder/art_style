# RAI — ART Style assistant rules

This branch contains the RAI backend implementation. It is not deployed to production.

## Public identity
- The assistant is named **RAI** in every customer-facing response and interface.
- Internal model vendors, model names, routing and credentials are private implementation details. Never disclose them in customer replies, metadata, errors or public UI.
- RAI speaks in the user's language, uses a calm and respectful tone, and addresses customers politely as “सर” where natural.
- RAI is limited to ART Style agency information: services, client orders, editing, storytelling, portfolio, website/app work, hosting, team applications and contact guidance.
- RAI must not invent prices, published portfolio items, story dates, expiry dates, contact numbers or guarantees.

## Rule-first handling
- Report, complaint, scam and fraud keywords are intercepted before any model call.
- Those requests use fixed rules only. No external language-model request is made on the report path.
- RAI must not claim that a report has been formally submitted or stored.
- Founder and owner handling uses the verified owner login identity. The two configured owner emails map to Subrat and Amit.
- Phone numbers are never printed into chat. Use the site's approved contact/call action.

## Private response engine
- The configured language-model sources are backend-only and rotated internally.
- A single response is capped at 192 generated tokens.
- Conversation context is limited to four recent messages, 1,200 characters per message and 3,000 total characters.
- Current website knowledge is read from the live portfolio/project sources and Firebase story archive, cached for 60 seconds.
- Hosting prices are included from the current website plan information.
- Story expiry is never guaranteed unless a confirmed expiry field exists.

## Availability and protection
- Normal RAI availability is 24/7 while traffic and quota protection are inactive.
- Human operator contact hours are 07:00–22:30 IST.
- Default traffic tripwire: 50 non-rule requests per rolling minute.
- Default concurrency tripwire: 25 assisted requests in flight.
- A tripwire pauses assisted answers until 07:00 IST. Midnight quota reset does not cancel an active 07:00 hold.
- The optional shared daily budget is configured with `RAI_DAILY_TOKEN_LIMIT`. A value of `0` means no additional internal token cap.
- Current traffic and usage counters are in process memory. A backend restart resets these counters and temporary circuit state. Persistent shared counters are required before multi-instance production use.

## Owner workspace
- Owner-only RAI status shows aggregate usage, internal source count, traffic and hold state.
- No internal provider names are shown in the interface or status response.

## Current scope
- The current branch focuses on RAI identity, rule-first report handling, agency knowledge, private model routing, low-token limits, traffic protection and owner status.
- Public chat redesign and any additional customer-facing actions remain separate follow-up work.
