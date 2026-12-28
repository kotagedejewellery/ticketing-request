# Graph Report - ticketing-request  (2026-12-28)

## Corpus Check
- 149 files · ~637,283 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .toml 4, (none) 2, .log 2)

## Summary
- 1281 nodes · 3666 edges · 71 communities (51 shown, 20 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 87 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `00e9d505`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- setLiveState
- modern-screenshot.umd.js
- live-browser.js
- initPageChat
- package.json
- el
- tickets-workspace.tsx
- ticket-detail-dialog.tsx
- normalizeManualContextText
- renderDesignVisual
- showBar
- actOnAgentTarget
- captureElementToBlob
- initGlobalBar
- sheet-store.ts
- showToast
- Impeccable Skill
- components.json
- ticket-detail-workspace.tsx
- dependencies
- devDependencies
- compilerOptions
- createLiveBrowserSessionState
- select.tsx
- react
- request-form.tsx
- createLiveBrowserDomHelpers
- ensureInitialAdmin
- session.ts
- Project Work Rules
- startVariantObserver
- New Visual Work Workflow
- sheet-store.test.ts
- systems.test.ts
- Button
- systems-workspace.tsx
- syncEditBadgeHitProxies
- scheduleAcceptCleanup
- getActiveSessionUser
- tickets.ts
- listSystems
- Implementation Plan
- live-browser-ignores.js
- scripts
- impeccable
- badge.tsx
- injectSvelteComponentsFromManifest
- connectSSE
- eslint.config.mjs
- Whole-Path Interface Polish
- Request Surface
- Component Review Checkpoint
- Interface Hardening
- postcss.config.mjs
- Documenter Role
- Finish Reviewer Role
- Manual Edit Applier Role
- Design Quality Hooks
- Onboarding Experience
- Task-Focused Product UI
- Context-Aware Command Guidance
- AGENTS.md Reference
- Document Icon
- Globe Icon
- Kotagede Jewellery Logo
- Next.js Wordmark
- Vercel Triangle Logo
- Window Icon
- assets_plates_blueprint
- transmittal-desk-brief.md

## God Nodes (most connected - your core abstractions)
1. `connectSSE()` - 34 edges
2. `setLiveState()` - 33 edges
3. `resumeSession()` - 33 edges
4. `getActiveSessionUser()` - 32 edges
5. `showToast()` - 31 edges
6. `initGlobalBar()` - 30 edges
7. `el()` - 29 edges
8. `handleKeyDown()` - 27 edges
9. `cleanup()` - 27 edges
10. `react` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Requester Two-Item Navigation` --semantically_similar_to--> `Requester Request and Lacak Navigation`  [INFERRED] [semantically similar]
  DESIGN.md → PRODUCT.md
- `Fonnte New-Ticket Notification` --semantically_similar_to--> `Fonnte WhatsApp Notification`  [INFERRED] [semantically similar]
  PRODUCT.md → docs/PRD-ticketing-request.md
- `Google Sheets Operational Storage` --semantically_similar_to--> `Google Sheets Ticket Storage`  [INFERRED] [semantically similar]
  PRODUCT.md → docs/PRD-ticketing-request.md
- `enableInlineEdit()` --indirect_call--> `own()`  [INFERRED]
  .agents/skills/impeccable/scripts/live-browser.js → .agents/skills/impeccable/scripts/live-browser-dom.js
- `useTickets()` --indirect_call--> `isTicketOpen()`  [INFERRED]
  src/components/admin/tickets-data.tsx → src/lib/domain/tickets.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Operational Request Experience** — _impeccable_surfaces_src_app_page_tsx_requester_flow, _impeccable_surfaces_src_app_page_tsx_engineer_monitoring [INFERRED 0.95]

## Communities (71 total, 20 thin omitted)

### Community 0 - "setLiveState"
Cohesion: 0.06
Nodes (83): abortSvelteComponentInjection(), applyEditing(), beginNewLiveConfiguration(), buildInsertPlaceholderSnapshotFromDom(), buildLocatorForLeaf(), buildPickedAnchorSnapshot(), cancelEditing(), cancelEditingToPicking() (+75 more)

### Community 1 - "modern-screenshot.umd.js"
Cohesion: 0.09
Nodes (55): ae(), be(), bt(), Ce(), s(), Ct(), de(), dt() (+47 more)

### Community 2 - "live-browser.js"
Cohesion: 0.06
Nodes (69): applyLiveBarPreference(), applyPlaceholderSizingStyles(), bufferToBase64(), buildPlaceholderResizeHandles(), buildSavingRow(), buildSvelteExpressionTextMap(), buildSveltePropValuesFromLiveElement(), buildSveltePropValuesV2() (+61 more)

### Community 3 - "initPageChat"
Cohesion: 0.08
Nodes (51): applyGlobalBarLabelState(), armPageChatForTyping(), attachSteerFocusDebug(), attachSteerFocusGuard(), buildSteerProcessingDots(), buildSteerQueueHint(), clearSteerAwaitTimer(), collapsePageChat() (+43 more)

### Community 4 - "package.json"
Cohesion: 0.13
Nodes (14): name, packageManager, private, version, googleapis, react-dom, shadcn, tailwindcss (+6 more)

### Community 5 - "el"
Cohesion: 0.07
Nodes (54): beginEditPin(), bindConfigureCountPillTooltip(), bindConfigureInlineControlHover(), bindConfigureModifierPillHover(), buildAnnotationsForCapture(), buildConfigureActionControl(), buildConfigureCountControl(), buildConfigureRow() (+46 more)

### Community 6 - "tickets-workspace.tsx"
Cohesion: 0.18
Nodes (19): EngineerPage(), TicketsPage(), Dashboard(), getTicketPath(), Queue(), TicketName(), useTickets(), FilterSelect() (+11 more)

### Community 7 - "ticket-detail-dialog.tsx"
Cohesion: 0.25
Nodes (14): ActionConfirmationDialog(), getTicketHeading(), InfoRow(), TicketDetailDialog(), TicketDetailDialogProps, TicketInformation(), Dialog(), DialogContent() (+6 more)

### Community 8 - "normalizeManualContextText"
Cohesion: 0.11
Nodes (22): addManualContextText(), canRestoreManualEditElement(), collectManualContextPieces(), walk(), contextElementForManualEdit(), cssIdent(), documentRefClassSuffix(), documentRefIdSuffix() (+14 more)

### Community 9 - "renderDesignVisual"
Cohesion: 0.08
Nodes (35): buildCollapsible(), buildColorModels(), buildListHtml(), buildRadiiModels(), buildTypographyModels(), cssSafe(), designEmptyMessage(), escapeHtml() (+27 more)

### Community 10 - "showBar"
Cohesion: 0.16
Nodes (18): actionLabel(), applyConfigureBarChrome(), buildConfirmedRow(), buildCyclingRow(), buildDots(), buildGeneratingRow(), cycleVariant(), cyclingCounterText() (+10 more)

### Community 11 - "actOnAgentTarget"
Cohesion: 0.29
Nodes (17): actOnAgentTarget(), agentTargetBusyReason(), agentTargetOverlayGone(), agentTargetTaken(), claimAgentTarget(), claimAndActOnAgentTarget(), declineAgentTargetBusy(), declineAgentTargetUnresolvable() (+9 more)

### Community 12 - "captureElementToBlob"
Cohesion: 0.12
Nodes (20): averageRgb01(), captureChromeNodes(), captureElementFromRenderedAncestor(), captureElementToBlob(), compileShader(), cssColorToRgb01(), dominantRgb01(), findBackdropAncestor() (+12 more)

### Community 13 - "initGlobalBar"
Cohesion: 0.07
Nodes (62): agentHasWorkInFlight(), agentStatusText(), barPaletteForTheme(), brandMarkSvg(), buildDesignHeader(), clearSteerFocusRecoverTimer(), clearStoredManualApplyState(), designPanelCss() (+54 more)

### Community 15 - "sheet-store.ts"
Cohesion: 0.11
Nodes (35): PATCH(), RouteContext, runtime, TicketEventActor, ticketEventSchema, formatTicketId(), nextTicketSequence(), ticketRecordSchema (+27 more)

### Community 16 - "showToast"
Cohesion: 0.17
Nodes (16): abandonForeignSession(), abandonSupersededGo(), copyToClipboard(), discardOrphanedSession(), handleDiscard(), markSessionHandled(), maybeCompleteSteer(), maybePrefetchPage() (+8 more)

### Community 17 - "Impeccable Skill"
Cohesion: 0.15
Nodes (22): OpenAI Skill Metadata, Adapt Playbook, Native Adaptation Playbook, Android Platform Guidance, Animate Playbook, Web Audit Playbook, Native Audit Playbook, Bolder Playbook (+14 more)

### Community 18 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 19 - "ticket-detail-workspace.tsx"
Cohesion: 0.09
Nodes (36): PageProps, TicketDetailPage(), DetailResponse, InfoRow(), TicketDetailWorkspace(), TicketInformation(), UpdateField(), panelTones (+28 more)

### Community 20 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, @base-ui/react, class-variance-authority, cn, googleapis, lucide-react, next, react (+4 more)

### Community 21 - "devDependencies"
Cohesion: 0.20
Nodes (10): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom (+2 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "createLiveBrowserSessionState"
Cohesion: 0.21
Nodes (15): createLiveBrowserSessionState(), clearHandled(), clearScrollY(), clearSession(), isHandled(), loadSession(), markHandled(), nextCheckpointRevision() (+7 more)

### Community 24 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 25 - "react"
Cohesion: 0.10
Nodes (23): nextConfig, @base-ui/react, cn, next, react, EngineerLayout(), src_app_globals, hanken (+15 more)

### Community 26 - "request-form.tsx"
Cohesion: 0.27
Nodes (18): Field(), FieldProps, getControlProps(), NativeSelectField(), TextAreaField(), TextField(), BugFields(), CommonFields() (+10 more)

### Community 27 - "createLiveBrowserDomHelpers"
Cohesion: 0.16
Nodes (11): createLiveBrowserDomHelpers(), cssId(), liveUiRoot(), makeFrozenAnchor(), own(), pickable(), rectIsUsableAnchor(), uiAppend() (+3 more)

### Community 28 - "ensureInitialAdmin"
Cohesion: 0.29
Nodes (11): GET(), POST(), runtime, getInitialAdminPassword(), hashPassword(), appendRow(), createEngineerUser(), ensureInitialAdmin() (+3 more)

### Community 29 - "session.ts"
Cohesion: 0.12
Nodes (28): ref_node_crypto, POST(), runtime, POST(), createSessionToken(), EngineerUser, getAuthSecret(), loginInputSchema (+20 more)

### Community 30 - "Project Work Rules"
Cohesion: 0.09
Nodes (26): Graphify First Source Understanding, Graphify Update Requirement, Impeccable UI Workflow, Proportional Testing, Clarify Ambiguous User Instructions, Simple Scoped Implementation, Project Work Rules, Internal Request Hub Design System (+18 more)

### Community 31 - "startVariantObserver"
Cohesion: 0.09
Nodes (49): applyParamDefaults(), applyParamValue(), applyPlaceholderDimensions(), buildParamsPanel(), closedClipPath(), closeTunePopover(), commitAcceptedVariantToDom(), completeParameterGenerationIfReady() (+41 more)

### Community 32 - "New Visual Work Workflow"
Cohesion: 0.21
Nodes (14): Official DESIGN.md Format Specification, DESIGN.md Design System Documentation, Incremental Design System Extraction, Live Variant Generation, Product Truth Initialization, Native iOS Interface Guidance, Spatial Layout Thesis, Live Design Iteration (+6 more)

### Community 33 - "sheet-store.test.ts"
Cohesion: 0.13
Nodes (16): vitest, GET(), RouteContext, runtime, createTicketEvent(), getPublicTicketEvent(), RequestInput, trackingTokenSchema (+8 more)

### Community 34 - "systems.test.ts"
Cohesion: 0.28
Nodes (8): createSystem(), systemInputSchema, bugTicket(), erp, newSystemTicket(), now, safar, createTicket()

### Community 35 - "Button"
Cohesion: 0.15
Nodes (18): TrackingPage(), Home(), nextSteps, RequestTypePicker(), requestTypes, Confirmation(), CreatedTicket, RequestWorkspace() (+10 more)

### Community 36 - "systems-workspace.tsx"
Cohesion: 0.15
Nodes (29): lucide-react, SystemsPage(), PageProps, SystemDetailPage(), UsersPage(), ActionOperation, AdminManagement(), ConfirmationAction (+21 more)

### Community 37 - "syncEditBadgeHitProxies"
Cohesion: 0.27
Nodes (10): bindEditBadgeProxy(), editBadgeProxyTargets(), initEditBadge(), initEditBadgeHitProxies(), positionEditBadge(), proxyMouseEvent(), setImportantStyle(), styleEditBadgeProxy() (+2 more)

### Community 38 - "scheduleAcceptCleanup"
Cohesion: 0.31
Nodes (11): acceptedDomAlreadyClean(), clearHandledWrapperReloadStamp(), deferredRecoverySuperseded(), ensureAcceptedDomClean(), findAcceptedRuntimeWrappers(), handledWrapperReloadKey(), reloadAfterMissingAcceptedDom(), restoreAcceptedDomFromSnapshot() (+3 more)

### Community 39 - "getActiveSessionUser"
Cohesion: 0.15
Nodes (18): GET(), isAdmin(), POST(), runtime, DELETE(), PATCH(), RouteContext, runtime (+10 more)

### Community 40 - "tickets.ts"
Cohesion: 0.10
Nodes (29): zod, findTicketSystem(), getSystemOverviews(), ManagedSystem, normalizeName(), SystemOverview, systemRecordSchema, SystemWork (+21 more)

### Community 41 - "listSystems"
Cohesion: 0.17
Nodes (13): GET(), runtime, GET(), runtime, GET(), POST(), runtime, GET() (+5 more)

### Community 42 - "Implementation Plan"
Cohesion: 0.67
Nodes (4): Implementation Plan, Local Demo Persistence Decision, Requester-Safe Progress Separation, Implementation Tasks

### Community 43 - "live-browser-ignores.js"
Cohesion: 0.52
Nodes (6): globToRegex(), matchesScope(), normalizeIgnoreRule(), normalizeIgnoreValue(), pageCandidates(), resolveDetectIgnores()

### Community 44 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 45 - "impeccable"
Cohesion: 0.60
Nodes (5): impeccable script, check_download(), fetch_url(), probe_ok(), setup_help()

### Community 46 - "badge.tsx"
Cohesion: 0.67
Nodes (3): class-variance-authority, Badge(), badgeVariants

### Community 47 - "injectSvelteComponentsFromManifest"
Cohesion: 0.17
Nodes (19): applyOriginalAttrsToSvelteAnchor(), commitAcceptedSvelteComponentToDom(), componentModuleCandidates(), describeMountFailure(), detectDevServerBase(), findInsertAnchorInDom(), findLiveElementForSvelteManifest(), getMountedSvelteComponentAnchor() (+11 more)

### Community 48 - "connectSSE"
Cohesion: 0.11
Nodes (34): applySavedSessionMeta(), checkpointPayload(), clampVariantIndex(), clearHandled(), connectSSE(), enterRecoveryWaitingForAnchor(), findActiveSessionSummary(), findAdoptableServerSession() (+26 more)

### Community 49 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 51 - "Whole-Path Interface Polish"
Cohesion: 0.67
Nodes (3): Experience Enhancement, Whole-Path Interface Polish, Quiet Design Refinement

### Community 52 - "Request Surface"
Cohesion: 0.67
Nodes (3): Engineer Monitoring, Requester Flow, Request Surface

## Knowledge Gaps
- **179 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+174 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 230 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `react` to `Button`, `package.json`, `systems-workspace.tsx`, `tickets-workspace.tsx`, `ticket-detail-workspace.tsx`, `session.ts`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `Button`, `package.json`, `systems-workspace.tsx`, `tickets-workspace.tsx`, `ticket-detail-dialog.tsx`, `card.tsx`, `ticket-detail-workspace.tsx`, `select.tsx`, `request-form.tsx`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _179 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `setLiveState` be split into smaller, more focused modules?**
  _Cohesion score 0.06317954745812518 - nodes in this community are weakly interconnected._
- **Should `modern-screenshot.umd.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08897243107769423 - nodes in this community are weakly interconnected._
- **Should `live-browser.js` be split into smaller, more focused modules?**
  _Cohesion score 0.055900621118012424 - nodes in this community are weakly interconnected._
- **Should `initPageChat` be split into smaller, more focused modules?**
  _Cohesion score 0.08235294117647059 - nodes in this community are weakly interconnected._