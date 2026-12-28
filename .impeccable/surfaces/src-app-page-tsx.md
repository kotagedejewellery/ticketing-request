---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/components/requester/requester-shell.tsx","src/components/requester/request-workspace.tsx","src/components/requester/request-type-picker.tsx","src/components/requester/request-form.tsx","src/components/requester/tracking-panel.tsx","src/components/admin/engineer-workspace.tsx","src/components/admin/dashboard.tsx","src/components/admin/tickets-workspace.tsx","src/components/admin/ticket-detail-workspace.tsx","src/components/admin/systems-workspace.tsx","src/components/admin/admin-management.tsx","src/components/auth/login-workspace.tsx"]
---

## Scope

The requester, engineer, admin, and login screens form one Indonesian internal workspace. Mode: Operate. Form fields, statuses, stages, permissions, URLs, and storage are fixed by the product, not by the design.

Approved comps: `.impeccable/mocks/redesign-2026-12/`.

## Direction contract

**THESIS:** A request travels one visible track from received to finished, and everyone sees the same position.

**OWN-WORLD:** Black and gold from the company logo frame a white workspace. Gold marks only the current position. Hanken Grotesk throughout.

**STORY:** A requester picks one of three needs, keeps a tracking link, and reads the current state first. An engineer opens a work queue, sees what waits longest, and moves a ticket along the track.

**FIRST VIEWPORT:** Black header with the logo, the question "Apa yang Anda butuhkan?", three rows with an example each, and what happens after sending.

**FORM:** The diamond track, taken from the gem in the logo: horizontal on ticket detail, small in the queue, vertical on tracking.

See `DESIGN.md` for the rules.
