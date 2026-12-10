# DANA STORE — remaining operator setup

## Automated fixes in this branch

- Customer chat has a deterministic, catalogue-grounded fallback when NVIDIA NIM is not configured. It never invents prices, stock, delivery fees, or payment status.
- Redis rate-limit expiry is set only when a counter is first created, so repeated requests no longer extend the fixed window indefinitely.
- Client IP selection prefers the platform single-IP header and otherwise uses the last appended proxy-chain address instead of the spoofable first entry.
- Customer assistant keyboard focus and status announcements are improved.
- CI uses Node.js 26 to match the Vercel runtime, has read-only repository permissions, and does not persist checkout credentials.
- Service worker cache version is incremented.

## Required manual configuration for the administrator's generative AI

The private admin AI workspace still requires a valid NVIDIA NIM account and model selection. No API key was available to this session, and no secret was created or guessed.

In Vercel → Project → Settings → Environment Variables, add these values for Production and Preview:

- `NVIDIA_NIM_API_KEY`: a newly issued NVIDIA NIM API key (keep it secret).
- `NVIDIA_NIM_MODEL`: the exact model identifier enabled in the NVIDIA NIM account.

Then redeploy. Do not paste the API key into GitHub, source files, chat, or issue comments. If an existing key may have been exposed, revoke it and issue a new one.

## Remaining security rollout

The current Vercel managed XSS, SQLi and RCE rules are configured in log mode. This branch does not force global WAF blocks because managed-rule false positives can affect legitimate customers and search crawlers. Review matching traffic first, then promote each high-confidence rule through Preview before Production.

## Verification scope

Run `node --test tests/*.test.js` in CI. Verify the Preview deployment before merging. Production is intentionally not changed by this branch.
