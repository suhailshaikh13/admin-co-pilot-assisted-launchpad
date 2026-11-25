# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Dev server:** `npm run dev` (Vite, port 5173)
- **Build:** `npm run build` (runs `tsc -b && vite build`)
- **Lint:** `npm run lint` (ESLint)
- **Tests:** `npm run test` (Playwright, tests in `tests/`)
- **Preview production build:** `npm run preview`

## Architecture

This is a Zendesk Admin Center home page prototype — a single-page React app with no routing.

### Stack
- React 19 + TypeScript, Vite 8, styled-components 6
- **Zendesk-UI** (`@zendesk-ui/navigation`, `@zendesk-ui/assets`) — private Zendesk packages for global navigation shell (Product, Header, Nav, Main)
- SVGs imported as React components via `vite-plugin-svgr` (`?react` suffix)

### Layout (src/App.tsx)
The app uses Zendesk-UI's `<Product>` shell which provides `<Header>`, `<Nav>`, and `<Main>` regions. Inside `<Main>`:

```
StyledMain (overrides Main's default styling)
  └─ MainWrapper (flex row)
       ├─ HomeContentWrapper (Launchpad / Home / Setup guide)
       │    └─ LaunchpadTrialCanvas  ← RTLP (trial Launchpad) — default page
       └─ PanelSlider (right side, always open on Launchpad)
            └─ CopilotPanel (variant="launchpad")
```

Default page is **Launchpad** with Copilot open on the right. Home remains available via the nav.

### Assisted Launchpad flows (in progress)
Entry-point quick prompts on the Launchpad Copilot empty state:
1. **Help to get live quickly** — scaffold in `getGoLiveQuicklyResponse` (`src/services/bedrock.ts`)
2. **Help me choose a plan** — scaffold in `getChoosePlanResponse` (`src/services/bedrock.ts`)

Prompt constants: `LAUNCHPAD_GET_LIVE_QUERY` / `LAUNCHPAD_CHOOSE_PLAN_QUERY` in `src/launchpad/types.ts`.

Response copy reviews: use the `copilot-system-prompt` skill (`~/.agents/skills/copilot-system-prompt`).

The copilot panel slides in/out via width animation on `PanelSlider`. The `$hasCopilot` / `$roundedRight` transient props control responsive spacing and border-radius transitions.

### Key conventions
- All styling uses styled-components with transient props (`$propName`) to avoid DOM forwarding
- Components are in `src/components/`, all flat (no nesting)
- `ThemeProvider` from Zendesk-UI wraps the app at the root (`src/main.tsx`)

### Working practices
- When starting a new worktree, always run a new dev server, using a new and unique port number. This is useful so the user can preview changes right away.

### Cloud Agents (solo prototypes)
- Branch new work from **`cursor/env-setup-beac`** (or any branch that includes `.cursor/cloud-agent-install.sh` and `.cursor/cloud-agent-start.sh`). Branches off bare `main` without those files will fail Cloud Agent install.
- Environment secrets: **`ARTIFACTORY_USERNAME`** and **`ARTIFACTORY_API_KEY`** (same as GitHub Actions).
- On agent boot, **`start`** serves Vite at **http://127.0.0.1:5173** unless you set `DEV_PORT`. Playwright uses system Chrome when Playwright browser downloads fail.
- Example: `git checkout cursor/env-setup-beac && git checkout -b prototype/my-idea`
