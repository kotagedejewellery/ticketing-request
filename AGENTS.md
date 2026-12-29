# Agent Instructions — Internal Request Hub

At the start of every session and after context compaction or recovery, read this file and all applicable `AGENTS.md` files, including `E:/AI Engineer/AGENTS.md`, before continuing work. Apply the latest cross-project SOP together with the project rules below. If the cross-project file cannot be read, report the limitation and do not claim its SOP was applied.

## Workflow

1. Read all applicable `AGENTS.md` files before working on the project.
2. Select the most relevant Matt Pocock skill, read its entire `SKILL.md`, and follow its workflow.
3. For coding work, use Ponytail as the standard for dependency and blast-radius analysis. Use level `full` for changes to behavior, business logic, data flow, permissions, shared code, bugs, or refactoring. Analysis for trivial changes may be proportional.
4. Use Graphify before understanding or changing non-trivial code or architecture. Read source directly only when Graphify context is insufficient. See [Graphify](#graphify).
5. After completing a logical change, update Graphify before handoff.
6. For UI/UX work, run `impeccable context` once per session and use Impeccable.

## Project layout

Next.js App Router application at the repository root. Read the Next.js guide in `node_modules/next/dist/docs/` when it exists before relying on remembered APIs; the version is pinned in `package.json`.

- `src/app/`: pages and API routes. `/` and `/lacak/[trackingToken]` are public, `/login` signs engineers in, `/engineer/**` requires a session.
- `src/components/`: `requester/`, `admin/`, `auth/`, `shared/`, and `ui/` primitives.
- `src/lib/domain/`: Zod schemas and business rules, free of I/O, with tests beside each module.
- `src/lib/infrastructure/`: Google Sheets storage (`sheet-store.ts`) and Fonnte WhatsApp notification.
- `src/lib/security/`: session cookie and login rate limit.

Project invariants:

- UI copy is Indonesian and understandable to non-technical requesters.
- `technicalClassification` and actor identity stay internal. Public tracking responses go through `getPublicTicket` and `getPublicTicketEvent`.
- Every protected API route checks `getActiveSessionUser()` itself; admin routes also check `role === "admin"`. The page layout guard does not protect the API.
- A failed Fonnte notification never fails or repeats ticket creation.

## Additional skills and tools

- [Superpowers](https://github.com/obra/superpowers): use relevant skills to plan non-trivial changes, investigate root causes, and verify results before handoff. Combine overlapping steps with the Matt Pocock and Ponytail workflows so analysis and validation are performed only once.
- [Andrej Karpathy Skills](https://github.com/multica-ai/andrej-karpathy-skills): apply these to coding work. State assumptions that affect the outcome, choose the simplest solution, limit changes to the scope, and use verifiable acceptance criteria.
- [Agent Browser](https://github.com/vercel-labs/agent-browser): use `agent-browser` for all browser testing and web screenshots, as set out in [Browser testing and screenshots](#browser-testing-and-screenshots). Check the result after each action and take a new snapshot after navigation or DOM changes before reusing element references.
- [Agent Desktop](https://github.com/vercel-labs/agent-desktop): use `agent-desktop` for testing or E2E work involving desktop applications, OS dialogs, or cross-application flows. Before use, check `agent-desktop status` and read the guides with `agent-desktop skills get desktop` and `agent-desktop skills get platform`. Verify with a snapshot → action → new snapshot workflow and use element references from the latest snapshot. Report the scenarios tested, actual versus expected results, and any blockers.

Read each relevant `SKILL.md` in full when available before using an additional skill. If a required skill or tool is unavailable, report the limitation and follow the [tool failure rules](#tool-failures).

## UI/UX design workflow

1. Read `DESIGN.md`, the user requirements, and existing UI patterns. Run `impeccable context` once per session as specified in the workflow.
2. Use [Inspo](https://github.com/Nutlope/inspo) through MCP to find references when creating a new design, redesigning, or when the visual direction is unclear. Select references relevant to the product type and page purpose, and study their layout, typography, color, spacing, and desktop and mobile versions. Briefly include the reference sources and reasons for adapting them.
3. Use Impeccable together with [Hallmark](https://github.com/Nutlope/hallmark) as needed for the task. Impeccable guides UI/UX quality and implementation consistency. Hallmark helps establish visual character and audit generic design patterns. Read the relevant `SKILL.md` files and combine overlapping steps so they are performed only once.
4. Adapt references and Hallmark guidance to the project's brand, design system, components, and stack. Small changes follow the existing design. Redesign only the requested pages or components. Skill theme and output format choices must follow project requirements and architecture.
5. Validate rendering, responsive layout, contrast, keyboard focus, and affected interactions. Use Agent Browser for the web and Agent Desktop when a flow involves desktop applications or OS dialogs. Run relevant Hallmark checks when available, report actual results, and stop when acceptance criteria are met.

## Browser testing and screenshots

For every browser testing task (E2E, QA, UI verification, smoke tests) and every screenshot of a web page or web app, always use the `agent-browser` skill and the `agent-browser` CLI. Load its guide with `agent-browser skills get core` before running any other `agent-browser` command.

Do not use Claude in Chrome, the built-in browser, or computer use for these tasks unless the user explicitly asks for it.

Submitting a request form writes a real ticket and sends a real WhatsApp message when credentials are configured. Before a test that submits, follow [Data protection](#data-protection) and leave `FONNTE_TOKEN` or `FONNTE_TARGET` empty.

## Change boundaries

1. Choose the simplest solution that fully satisfies the requirements.
2. Keep to scope. Do not perform unrequested refactoring, cleanup, improvements, or other initiatives.
3. Preserve existing behavior. Do not change API contracts, URLs, schemas, permissions, UX flows, default values, or behavior beyond the task requirements.
4. Follow existing patterns. Use existing architecture, conventions, components, utilities, and dependencies before introducing new patterns.
5. Do not add a dependency if the existing stack can meet the need.
6. Stop when acceptance criteria are met. Do not continue improving after the task is complete.

## Bug fixes

When fixing a bug:

1. Find the root cause, not just the symptom.
2. Trace callers, shared components, handlers, utilities, queries, tests, and other flows using the same pattern.
3. Fix all cases with the same root cause.
4. Report cases that look similar but have different behavior; do not change them automatically.
5. Add or run a test proving the bug does not recur.

## Data protection

Google Sheets is the only data store; there is no database. Existing data must not be treated as disposable, including data in a development spreadsheet.

Without explicit user approval, do not:

- delete or recreate the spreadsheet or any of its tabs (`Tickets`, `TicketEvents`, `Systems`, `EngineerUsers`);
- clear, overwrite, or delete rows in bulk;
- run a destructive seed or data migration;
- rename, remove, or reorder columns; or
- introduce a database or a second data store.

Storage behavior to know before touching `sheet-store.ts` or running the app:

- **Reads can write.** `ensureTab` creates missing tabs and rewrites a header row that differs from the code. Loading users with none stored creates the initial admin. Merely running the app against a spreadsheet can therefore change it.
- **Changing a header constant does not migrate rows.** Existing rows keep their old column positions, so a column change needs an explicit, non-destructive migration.
- **The `payload` JSON column is the source of truth for tickets.** The other `Tickets` columns are readable copies; editing them by hand does not change the ticket.
- **A ticket and its event are written together** through `writeAtomically`, one all-or-nothing `batchUpdate`. Keep both in the same call.
- **Ticket creation and updates are serialized only within one app process.** Two instances writing to one spreadsheet can still issue the same number or overwrite each other. System creation and updates share that queue; system deletion and user writes are not locked.
- **Deleting a ticket only sets `deletedAt` in its `payload`.** `listTickets`, `getTicket`, and tracking skip such rows; never clear the row itself.
- **A `TicketEvents` row with a `note` is internal.** Send history to requesters only through `getPublicTicketHistory`.
- **Renaming a system stores `systemId` on tickets that matched it by name**, in the same `writeAtomically` call. Keep it that way, or those tickets come loose.
- **A ticket update carries `openedVersion`**, the `updatedAt` the engineer opened. A mismatch returns 409 instead of overwriting. Keep sending it from every screen that updates tickets.
- **Every operation costs several API calls** against a shared quota. Count the calls when adding reads.

Before a migration, seed, or risky data mutation:

1. Verify which spreadsheet `GOOGLE_SHEETS_ID` points to. Use a separate test spreadsheet for tests that write.
2. Understand the impact on existing data.
3. Choose a non-destructive solution.

If the only solution risks data loss, stop, explain the risk, and request explicit approval.

Deploy, build, startup, CI/CD, Dockerfile, entrypoint, and post-deploy processes must not contain data resets.

Keep credentials in `.env.local` or deployment secrets, never in source, logs, documentation, or commits.

## Deployment and Docker

**A push to `main` deploys to production**: `.github/workflows/deploy.yml` runs tests, lint, and a type check, then pulls, builds, and restarts Docker Compose on the VPS. Push to `main` only when the user asks, after the checks in [Validation](#validation-and-performance) pass.

The Dockerfile and Compose file are not in this repository. Development, tests, lint, and build run directly on the host with npm.

1. Do not create containers or images for work the host can do. When isolation is clearly needed, use `--rm` and a clearly temporary name, and remove the resources when the task is complete.
2. Do not stop, recreate, remove, or modify containers or services unrelated to the task.
3. Without explicit user approval, do not run `docker compose down -v` or `docker system prune --volumes`, delete a persistent volume, or change anything on the VPS.

## Validation and performance

Run from the repository root; another working directory breaks the test and alias configuration.

```text
npm test            → Vitest; needs no credentials
npm run lint
npx tsc --noEmit
npm run build       → for changes to routes, configuration, or dependencies
```

Test in proportion to the risk of the change. Prioritize tests for:

- business logic;
- permissions and access control;
- calculations;
- data mutations and spreadsheet migrations;
- shared behavior; and
- bug regressions.

Do not claim something was validated unless it was actually run or inspected.

Optimize only when relevant to the task or a bottleneck, in this order:

1. Remove unnecessary work, Sheets calls, requests, or renders.
2. Batch Sheets reads and writes, and avoid N+1.
3. Use pagination for large datasets.
4. Minimize API payloads and deduplicate requests.
5. Use caching when data is read frequently and invalidation is clear.
6. Lazy-load heavy components or media and optimize images.
7. Use code splitting, memoization, a CDN, or background jobs when needed.

Do not sacrifice simplicity for micro-optimization.

## Clarification and project context

Ask for clarification only when ambiguity could materially change the outcome, such as business rules, permissions, destructive operations, data interpretation, scope, or behavior with multiple valid choices; wait for the answer before continuing. Determine other details from the codebase, tests, documentation, design system, or existing conventions.

- Product or business rule changes: read `PRODUCT.md` and `docs/PRD-ticketing-request.md`. The implementation differs from the PRD in places; report a relevant difference instead of silently aligning either one.
- Architecture, integrations, configuration, or features: read `README.md`.
- Deployment: read `.github/workflows/deploy.yml`.
- UI/UX: read `DESIGN.md`.
- Data: read the Zod schemas in `src/lib/domain/` and `src/lib/infrastructure/sheet-store.ts`.

`tasks/` records the original browser-storage demo and is historical. Do not read all documentation without a reason.

When a change affects features, configuration, or known limitations described in `README.md`, update it in the same change.

### Tool failures

If Graphify, Impeccable, Inspo, Hallmark, a test, build, or another required tool fails or is unavailable:

1. Report the relevant command and error.
2. Do not claim the process succeeded.
3. Do not create substitutes or fabricated results.
4. Do not install another tool without a need or approval.

### Rule priority

If two rules conflict, use this priority order:

```text
1. Data safety
2. Security and permissions
3. Correctness
4. Scope / acceptance criteria
5. Existing behavior
6. Existing architecture
7. Regression prevention
8. Testing
9. Performance
10. Cleanup / improvement
```

## Graphify

The knowledge graph is in `graphify-out/`. When the user types `/graphify`, use the installed Graphify skill or instructions before doing anything else.

For codebase questions, start with a scoped command when `graphify-out/graph.json` exists:

- `graphify query "<question>"`: a scoped subgraph for a question. Add `--budget N` to limit tokens.
- `graphify path "A" "B"`: relationships between two nodes.
- `graphify explain "<concept>"`: a focused explanation of a node.
- `graphify affected "<X>"`: the impact of changing X.
- `graphify god-nodes`: architectural hubs.

Other guidance:

- The graph also indexes the vendored Impeccable skill in `.agents/`, which dominates `god-nodes` and the report. For application questions, name symbols or files from `src/`.
- Use `graphify-out/wiki/index.md`, if present, for broad navigation. Read `graphify-out/GRAPH_REPORT.md` only for broad architecture review or when scoped commands do not surface enough context.
- Dirty graph files are normal after hooks or updates and are not a reason to skip Graphify. Skip it only when the task concerns stale or incorrect graph output, or the user says so.
- After changing the project, run `graphify update .` (AST-only, no API cost).
- Optionally, use `graphify save-result` to record useful or dead-end query results, then `graphify reflect` to compile LESSONS.md.

## Final principle

```text
Understand
→ Trace
→ Change minimally
→ Protect data
→ Test
→ Validate
→ Stop
```

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
