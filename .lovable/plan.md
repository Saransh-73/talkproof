# TalkProof MVP plan

Build TalkProof as a usable, responsive claim-verification product, not a marketing page. The uploaded brief is the source of product behavior and visual direction.

## Product experience
- Replace the template home with a research launch dashboard and consistent TalkProof navigation.
- Add session workspace, history, and settings pages; make claim inspection available from the workspace.
- Provide General, Investor, Academic, and Custom Sources modes, plus Quick and Deep Verify controls.
- Support a guided Investor Pitch and Academic Presentation demonstration with progressive transcript, claim, research, and verdict states. Clearly label fixture evidence and results as simulated.
- Keep live verification honest: missing Speechmatics, Bright Data, or AI/ML API configuration must produce a readable setup/error state, never fabricated live evidence or verdicts.
- Add microphone and recording/document input affordances with accurate browser/provider capability states; support manual claim submission and per-claim status updates where services permit.

## Persistence and quality
- Save completed sessions in IndexedDB and local preferences in browser storage, with history revisit/delete/clear flows.
- Add settings for default mode/depth, chunking, source count, and concurrent checks.
- Use a TalkProof-specific semantic design system, responsive desktop/mobile layouts, accessible controls, and page-specific metadata.
- Add focused tests for verdict distinctions, error-vs-evidence handling, and local persistence; exercise the core demo flow in the preview.

## Technical details
- Use the existing TanStack Start and React stack; create distinct route files for `/`, `/session/$sessionId`, `/history`, and `/settings`.
- Keep pure claim/evidence logic separate from UI and provider adapters. Provider credentials stay server-side; the live path must not silently fall back to demo behavior.
- Use Lovable Cloud only for the server-side provider boundary, without adding app-owned accounts or requiring a database. Prefer available app connectors for provider credentials; none were found for the named services, so request secure provider connections before wiring authenticated calls. Leave any provider integration unverified until a real connection can be exercised.
