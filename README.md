# Admin Copilot Assisted Launchpad

Prototype exploring admin-copilot–assisted flows on top of Trial Launchpad (RTLP).

Scaffolded from [zendesk/Admin-Copilot-Prototype](https://github.com/zendesk/Admin-Copilot-Prototype) for local design exploration.

## Run locally

```bash
npm install --legacy-peer-deps
npm run dev
```

Requires Zendesk jFrog access (`~/.npmrc`) for `@zendesk-ui/*` packages.

## What’s set up

- **RTLP** (trial Launchpad) as the main canvas
- **Admin Copilot** panel on the right with two entry prompts:
  1. Help to get live quickly
  2. Help me choose a plan

## Share later

Build and host (e.g. Vercel / GitHub Pages) when ready to send a link.
