# Admin Copilot Assisted Launchpad

Prototype exploring admin-copilot–assisted flows on top of Trial Launchpad (RTLP).

Scaffolded from [zendesk/Admin-Copilot-Prototype](https://github.com/zendesk/Admin-Copilot-Prototype) for local design exploration and feedback collection.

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
- **Surface** overlay (`index.html`) — asks for the reviewer’s name and collects in-prototype feedback

## Feedback (Surface)

The Surface widget is already embedded. Before sharing widely:

1. Open [Surface](https://surface-zendesk1.vercel.app)
2. Create a prototype for this project
3. Replace `data-prototype-id` in `index.html` with the new ID

Feedback lands in the Surface dashboard for that prototype ID.

## Share later

Build and host (e.g. Vercel / GitHub Pages) when ready to send a link. Reviewers get the name gate + feedback tools automatically via Surface.
