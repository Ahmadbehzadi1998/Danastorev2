# DANA STORE — remaining operator setup

## Preview quality-gate changes

- CI uses the Node.js 22 LTS runtime, read-only repository permissions, a bounded job timeout, concurrency cancellation, and a manual workflow trigger.
- The full built-in Node test suite runs with `node --test tests/*.test.js`.
- AI chat and admin login have a free in-memory per-instance rate-limit fallback when shared KV credentials are absent. It prevents unlimited requests within a warm function instance but is not a globally consistent quota across serverless instances.
- Changes are isolated to a Preview branch. Production is not modified or promoted.

## Required manual configuration for the administrator's generative AI

The private admin AI workspace still requires a valid NVIDIA NIM account and model selection. No API key was available to this session, and no secret was created or guessed.

In Vercel → Project → Settings → Environment Variables, add these values for Preview first:

- `NVIDIA_NIM_API_KEY`: a newly issued NVIDIA NIM API key (keep it secret).
- `NVIDIA_NIM_MODEL`: the exact model identifier enabled in the NVIDIA NIM account.

The admin sign-in also requires:

- `ADMIN_PASSWORD_HASH`: a scrypt hash generated from a strong password selected by the store owner.
- `SESSION_SECRET`: a randomly generated secret with at least 32 bytes.

Do not put any of these values in GitHub, source files, chat, or issue comments. Do not reuse a password or API key that may have been exposed. Keep the admin AI disabled until all required values are configured and tested in Preview. Configure Production only after separate approval and a successful Preview verification.

## Free security controls and firewall limits

- The application keeps its existing CSP, HSTS, anti-framing, MIME-sniffing, referrer, and permissions headers.
- AI customer requests and admin login use application-level in-memory rate limits when shared KV is unavailable. This is a free best-effort fallback and is scoped to each warm serverless instance; it is not a replacement for a shared distributed limiter or edge WAF.
- Admin endpoints still require a valid signed session. Do not add a public bypass or disable origin validation.
- Vercel's managed XSS, SQLi and RCE rules remain in the current log-mode configuration. The Vercel API rejected System Bypass with HTTP 402 on this plan. No paid WAF bypass or paid firewall feature is used.
- A free code change cannot create an edge-level firewall, globally shared rate limiting, or safely override Vercel's platform firewall. Keep the application publicly accessible while retaining these protections.

## Verification scope

Run `node --test tests/*.test.js` in CI. Verify the Preview deployment and run browser/mobile checks before merging. Production is intentionally not changed by this branch.
