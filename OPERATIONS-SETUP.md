# DANA STORE — remaining operator setup

## Preview quality-gate changes

- CI uses the Node.js 22 LTS runtime, read-only repository permissions, a bounded job timeout, concurrency cancellation, and a manual workflow trigger.
- The full built-in Node test suite runs with `node --test tests/*.test.js`.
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

## Security rollout

The current Vercel managed XSS, SQLi and RCE rules are configured in log mode. Do not force global WAF blocks without reviewing matched traffic; managed-rule false positives can affect legitimate customers and search crawlers. Review matching traffic first, then promote high-confidence rules through Preview before Production.

## Verification scope

Run `node --test tests/*.test.js` in CI. Verify the Preview deployment and run browser/mobile checks before merging. Production is intentionally not changed by this branch.
