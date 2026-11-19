# DANA STORE V2

A fresh, bilingual-ready Persian RTL storefront for DANA STORE and the Good Day coffee collection.

## Current implementation
- Responsive storefront and product catalog with six Good Day product entries.
- Cart with quantity controls and local persistence.
- Order-message generation for Instagram and WhatsApp handoff.
- Feature showcase for DANA Rewards, Smart Coffee Finder, Daily Price Manager, Campaign Studio, Instagram CRM, AI Sales Assistant, Analytics Dashboard, and WhatsApp Ordering.
- Order-box size presentation (Small / Medium / Large).
- No fabricated prices: customers are prompted to confirm current price and availability.

## Run locally
Open `index.html` in a browser or serve the repository root with any static web server.

## Product image assets
The product entries currently reference:
- `assets/pure-black.jpg`
- `assets/original.jpg`
- `assets/strong-italiano.jpg`
- `assets/no-sugar.jpg`
- `assets/classic.jpg`
- `assets/latte.jpg`

Add the six original product photos at these paths to replace the built-in coffee placeholders. Keep package artwork unchanged.

## Important
This is an initial front-end foundation. Admin authentication, persistent database, customer CRM, rewards ledger, live price management, campaign export, AI integration, and analytics data pipeline are not implemented yet. Do not treat the feature showcase as proof those backend services exist.

No existing DANA STORE production site is modified by this repository.
