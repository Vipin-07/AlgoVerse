# Architecture

AlgoVerse is a multi-page static DSA learning site with an optional Node/Express API.

- `public/`: HTML routes, sitemap and robots. The page names retain their existing URLs.
- `public/assets/`: shared styles, client scripts, images and video.
- `api/`: Express application plus direct Vercel function wrappers.
- `tests/`: local smoke checks covering pages, shared assets, API aliases, demo behavior and browser password helpers.

The browser calls relative `/api/*` routes; Express supports these locally and Vercel provides the equivalent functions. Groq and Stripe keys are server-side environment variables. Account features are local browser demonstrations, not secure multi-user authentication. Checkout redirects to Stripe only if separately configured; webhook verification and entitlement storage must be implemented before selling access.

No server-side data store or production authentication is provided in the current version.
