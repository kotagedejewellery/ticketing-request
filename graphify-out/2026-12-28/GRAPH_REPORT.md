# Graph Report - ticketing-request  (2026-12-28)

## Corpus Check
- 140 files · ~617,870 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .toml 4, (none) 2, .log 2)

## Summary
- 1237 nodes · 3470 edges · 71 communities (52 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 85 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cb3fc35e`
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
- admin-management.tsx
- normalizeManualContextText
- renderDesignVisual
- startVariantObserver
- actOnAgentTarget
- captureElementToBlob
- initGlobalBar
- tracking-panel.tsx
- sheet-store.ts
- handleInsertCreate
- Impeccable Skill
- components.json
- ticket-detail-workspace.tsx
- connectSSE
- resolveLiveInjectionAnchor
- compilerOptions
- createLiveBrowserSessionState
- select.tsx
- lucide-react
- tickets.ts
- createLiveBrowserDomHelpers
- ensureInitialAdmin
- session.ts
- Project Work Rules
- showBar
- New Visual Work Workflow
- ticket-events.ts
- onAnnotDown
- requester-hub.tsx
- systems-workspace.tsx
- syncEditBadgeHitProxies
- scheduleAcceptCleanup
- [systemId]/route.ts
- systems.ts
- getActiveSessionUser
- Implementation Plan
- live-browser-ignores.js
- sheet-store.test.ts
- impeccable
- app/layout.tsx
- mountSvelteComponentVariant
- resumeSession
- scopeCssBlock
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
10. `buildInsertConfigureRow()` - 26 edges

## Surprising Connections (you probably didn't know these)
- `Requester Two-Item Navigation` --semantically_similar_to--> `Requester Request and Lacak Navigation`  [INFERRED] [semantically similar]
  DESIGN.md → PRODUCT.md
- `Fonnte New-Ticket Notification` --semantically_similar_to--> `Fonnte WhatsApp Notification`  [INFERRED] [semantically similar]
  PRODUCT.md → docs/PRD-ticketing-request.md
- `Google Sheets Operational Storage` --semantically_similar_to--> `Google Sheets Ticket Storage`  [INFERRED] [semantically similar]
  PRODUCT.md → docs/PRD-ticketing-request.md
- `OpenAI Skill Metadata` --references--> `Impeccable Skill`  [INFERRED]
  .agents/skills/impeccable/agents/openai.yaml → .agents/skills/impeccable/SKILL.md
- `Clarify Playbook` --semantically_similar_to--> `Scope-Preserving Refinement`  [INFERRED] [semantically similar]
  .agents/skills/impeccable/reference/clarify.md → .agents/skills/impeccable/reference/bolder.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Operational Request Experience** — _impeccable_surfaces_src_app_page_tsx_requester_flow, _impeccable_surfaces_src_app_page_tsx_engineer_monitoring [INFERRED 0.95]

## Communities (71 total, 19 thin omitted)

### Community 0 - "setLiveState"
Cohesion: 0.16
Nodes (40): beginNewLiveConfiguration(), buildPickedAnchorSnapshot(), cancelEditing(), cancelEditingToPicking(), cancelInsertConfigure(), cleanupAcceptedSession(), clearAnnotations(), clearInsertPicking() (+32 more)

### Community 1 - "modern-screenshot.umd.js"
Cohesion: 0.09
Nodes (55): ae(), be(), bt(), Ce(), s(), Ct(), de(), dt() (+47 more)

### Community 2 - "live-browser.js"
Cohesion: 0.04
Nodes (83): applyEditing(), applyLiveBarPreference(), applyPlaceholderDimensions(), applyPlaceholderSizingStyles(), buildLocatorForLeaf(), buildPlaceholderResizeHandles(), clearScrollY(), computeInsertPosition() (+75 more)

### Community 3 - "initPageChat"
Cohesion: 0.08
Nodes (48): armPageChatForTyping(), attachSteerFocusDebug(), attachSteerFocusGuard(), buildSteerProcessingDots(), buildSteerQueueHint(), clearSteerAwaitTimer(), clearSteerFocusRecoverTimer(), collapsePageChat() (+40 more)

### Community 4 - "package.json"
Cohesion: 0.04
Nodes (45): eslintConfig, dependencies, @base-ui/react, class-variance-authority, cn, googleapis, lucide-react, next (+37 more)

### Community 5 - "el"
Cohesion: 0.09
Nodes (42): actionLabel(), bindConfigureCountPillTooltip(), bindConfigureInlineControlHover(), bindConfigureModifierPillHover(), buildConfigureActionControl(), buildConfigureCountControl(), buildConfigureRow(), buildConfigureSubmitButton() (+34 more)

### Community 6 - "tickets-workspace.tsx"
Cohesion: 0.14
Nodes (22): class-variance-authority, EngineerPage(), TicketsPage(), Dashboard(), Metric(), RecentTickets(), EmptyState(), FilterSelect() (+14 more)

### Community 7 - "admin-management.tsx"
Cohesion: 0.13
Nodes (29): @base-ui/react, cn, UsersPage(), ActionConfirmationDialog(), ActionOperation, AddActionIcon(), AdminManagement(), ConfirmationAction (+21 more)

### Community 8 - "normalizeManualContextText"
Cohesion: 0.13
Nodes (20): addManualContextText(), canRestoreManualEditElement(), collectManualContextPieces(), walk(), contextElementForManualEdit(), documentRefClassSuffix(), documentRefIdSuffix(), documentRefSegment() (+12 more)

### Community 9 - "renderDesignVisual"
Cohesion: 0.08
Nodes (36): buildCollapsible(), buildColorModels(), buildListHtml(), buildRadiiModels(), buildTypographyModels(), copyToClipboard(), cssSafe(), designEmptyMessage() (+28 more)

### Community 10 - "startVariantObserver"
Cohesion: 0.12
Nodes (33): applyParamDefaults(), applyParamValue(), closedClipPath(), commitAcceptedVariantToDom(), ensureInsertPlaceholder(), findAnyVariantsWrapper(), findVariantsWrapper(), getMountedSvelteComponentAnchor() (+25 more)

### Community 11 - "actOnAgentTarget"
Cohesion: 0.29
Nodes (17): actOnAgentTarget(), agentTargetBusyReason(), agentTargetOverlayGone(), agentTargetTaken(), claimAgentTarget(), claimAndActOnAgentTarget(), declineAgentTargetBusy(), declineAgentTargetUnresolvable() (+9 more)

### Community 12 - "captureElementToBlob"
Cohesion: 0.11
Nodes (23): averageRgb01(), bufferToBase64(), captureChromeNodes(), captureElementFromRenderedAncestor(), captureElementToBlob(), collectFontCssText(), compileShader(), cssColorToRgb01() (+15 more)

### Community 13 - "initGlobalBar"
Cohesion: 0.07
Nodes (60): agentHasWorkInFlight(), agentStatusText(), applyGlobalBarLabelState(), barPaletteForTheme(), brandMarkSvg(), buildDesignHeader(), buildParamsPanel(), clearStoredManualApplyState() (+52 more)

### Community 14 - "tracking-panel.tsx"
Cohesion: 0.22
Nodes (16): LoginPage(), LoginWorkspace(), RequestTypePicker(), CreatedTicket, RequestWorkspace(), formatDate(), TicketProgress(), TrackingPanelProps (+8 more)

### Community 15 - "sheet-store.ts"
Cohesion: 0.12
Nodes (33): GET(), PATCH(), RouteContext, runtime, createTicketEvent(), formatTicketId(), nextTicketSequence(), ticketChangesSchema (+25 more)

### Community 16 - "handleInsertCreate"
Cohesion: 0.24
Nodes (10): buildInsertPlaceholderSnapshotFromDom(), clearMountErrorCard(), handleInsertCreate(), mountErrorCardBottomOffset(), renderMountErrorCard(), resolveScrollLockAnchorTop(), retryMountErrorCard(), startScrollLock() (+2 more)

### Community 17 - "Impeccable Skill"
Cohesion: 0.15
Nodes (22): OpenAI Skill Metadata, Adapt Playbook, Native Adaptation Playbook, Android Platform Guidance, Animate Playbook, Web Audit Playbook, Native Audit Playbook, Bolder Playbook (+14 more)

### Community 18 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 19 - "ticket-detail-workspace.tsx"
Cohesion: 0.16
Nodes (22): react, PageProps, TicketDetailPage(), DetailResponse, InfoRow(), TicketDetailWorkspace(), TicketInformation(), FieldNote() (+14 more)

### Community 20 - "connectSSE"
Cohesion: 0.14
Nodes (37): abandonForeignSession(), abandonSupersededGo(), abortSvelteComponentInjection(), cleanup(), clearSession(), completeParameterGenerationIfReady(), completeParameterPublication(), completeSourceInjection() (+29 more)

### Community 21 - "resolveLiveInjectionAnchor"
Cohesion: 0.16
Nodes (19): buildSvelteExpressionTextMap(), buildSveltePropValuesFromLiveElement(), buildSveltePropValuesV2(), cloneWithoutElements(), collectTextNodes(), collectVisibleTexts(), cssEscapeIdent(), elementMatchesOriginalMarkup() (+11 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "createLiveBrowserSessionState"
Cohesion: 0.21
Nodes (15): createLiveBrowserSessionState(), clearHandled(), clearScrollY(), clearSession(), isHandled(), loadSession(), markHandled(), nextCheckpointRevision() (+7 more)

### Community 24 - "select.tsx"
Cohesion: 0.24
Nodes (3): SelectContent(), SelectScrollDownButton(), SelectScrollUpButton()

### Community 25 - "lucide-react"
Cohesion: 0.36
Nodes (8): lucide-react, EngineerWorkspace(), EngineerWorkspaceProps, isActive(), MobileLink(), NavigationItem, RailLink(), Tooltip()

### Community 26 - "tickets.ts"
Cohesion: 0.13
Nodes (18): FieldsProps, formDetails, RequestFormProps, RequestTypePickerProps, requestTypes, bugRequestSchema, changeTicket(), CLOSED_STATUSES (+10 more)

### Community 27 - "createLiveBrowserDomHelpers"
Cohesion: 0.12
Nodes (16): collectEditableTextRows(), visit(), createLiveBrowserDomHelpers(), cssId(), liveUiRoot(), makeFrozenAnchor(), own(), pickable() (+8 more)

### Community 28 - "ensureInitialAdmin"
Cohesion: 0.23
Nodes (13): DELETE(), PATCH(), RouteContext, runtime, hashPassword(), sanitizeUser(), appendRow(), clearRow() (+5 more)

### Community 29 - "session.ts"
Cohesion: 0.11
Nodes (28): ref_node_crypto, POST(), runtime, POST(), createSessionToken(), EngineerUser, getAuthSecret(), getInitialAdminPassword() (+20 more)

### Community 30 - "Project Work Rules"
Cohesion: 0.09
Nodes (26): Graphify First Source Understanding, Graphify Update Requirement, Impeccable UI Workflow, Proportional Testing, Clarify Ambiguous User Instructions, Simple Scoped Implementation, Project Work Rules, Internal Request Hub Design System (+18 more)

### Community 31 - "showBar"
Cohesion: 0.20
Nodes (16): applyConfigureBarChrome(), buildCyclingRow(), buildDots(), buildGeneratingRow(), cycleVariant(), cyclingCounterText(), cyclingShownVariant(), dismissToast() (+8 more)

### Community 32 - "New Visual Work Workflow"
Cohesion: 0.21
Nodes (14): Official DESIGN.md Format Specification, DESIGN.md Design System Documentation, Incremental Design System Extraction, Live Variant Generation, Product Truth Initialization, Native iOS Interface Guidance, Spatial Layout Thesis, Live Design Iteration (+6 more)

### Community 33 - "ticket-events.ts"
Cohesion: 0.14
Nodes (18): zod, GET(), RouteContext, runtime, formatDate(), TicketTimeline(), TimelineEntry(), TimelineEvent (+10 more)

### Community 34 - "onAnnotDown"
Cohesion: 0.20
Nodes (17): beginEditPin(), buildAnnotationsForCapture(), buildPinElement(), cancelEditingPin(), clampPlaceholderSize(), finalizeEditingPin(), initAnnotOverlay(), localCoords() (+9 more)

### Community 35 - "requester-hub.tsx"
Cohesion: 0.30
Nodes (7): TrackingPage(), Home(), RequesterHub(), RequesterShell(), getTrackingTicket(), TrackingPanel(), TrackingWorkspace()

### Community 36 - "systems-workspace.tsx"
Cohesion: 0.22
Nodes (16): nextConfig, next, SystemsPage(), PageProps, SystemDetailPage(), Feedback(), formatDate(), getErrorMessage() (+8 more)

### Community 37 - "syncEditBadgeHitProxies"
Cohesion: 0.31
Nodes (9): bindEditBadgeProxy(), editBadgeProxyTargets(), initEditBadge(), initEditBadgeHitProxies(), proxyMouseEvent(), setImportantStyle(), styleEditBadgeProxy(), syncEditBadgeHitProxies() (+1 more)

### Community 38 - "scheduleAcceptCleanup"
Cohesion: 0.31
Nodes (11): acceptedDomAlreadyClean(), clearHandledWrapperReloadStamp(), deferredRecoverySuperseded(), ensureAcceptedDomClean(), findAcceptedRuntimeWrappers(), handledWrapperReloadKey(), reloadAfterMissingAcceptedDom(), restoreAcceptedDomFromSnapshot() (+3 more)

### Community 39 - "[systemId]/route.ts"
Cohesion: 0.27
Nodes (9): DELETE(), PATCH(), RouteContext, runtime, deleteManagedSystem(), overwriteRow(), readSystemRows(), systemToRow() (+1 more)

### Community 40 - "systems.ts"
Cohesion: 0.15
Nodes (17): findTicketSystem(), getSystemOverviews(), ManagedSystem, normalizeName(), systemInputSchema, SystemOverview, systemRecordSchema, SystemWork (+9 more)

### Community 41 - "getActiveSessionUser"
Cohesion: 0.16
Nodes (15): GET(), POST(), runtime, GET(), GET(), runtime, GET(), POST() (+7 more)

### Community 42 - "Implementation Plan"
Cohesion: 0.67
Nodes (4): Implementation Plan, Local Demo Persistence Decision, Requester-Safe Progress Separation, Implementation Tasks

### Community 43 - "live-browser-ignores.js"
Cohesion: 0.52
Nodes (6): globToRegex(), matchesScope(), normalizeIgnoreRule(), normalizeIgnoreValue(), pageCandidates(), resolveDetectIgnores()

### Community 44 - "sheet-store.test.ts"
Cohesion: 0.14
Nodes (16): vitest, GET(), isAdmin(), POST(), runtime, GET(), runtime, createSystem() (+8 more)

### Community 45 - "impeccable"
Cohesion: 0.60
Nodes (5): impeccable script, check_download(), fetch_url(), probe_ok(), setup_help()

### Community 46 - "app/layout.tsx"
Cohesion: 0.40
Nodes (3): src_app_globals, metadata, viewport

### Community 47 - "mountSvelteComponentVariant"
Cohesion: 0.19
Nodes (15): applyOriginalAttrsToSvelteAnchor(), commitAcceptedSvelteComponentToDom(), componentModuleCandidates(), describeMountFailure(), detectDevServerBase(), findInsertAnchorInDom(), findLiveElementForSvelteManifest(), importFirstReachable() (+7 more)

### Community 48 - "resumeSession"
Cohesion: 0.15
Nodes (23): applySavedSessionMeta(), captureAndEmit(), checkpointPayload(), clampVariantIndex(), clearHandled(), enterRecoveryWaitingForAnchor(), findActiveSessionSummary(), findAdoptableServerSession() (+15 more)

### Community 50 - "scopeCssBlock"
Cohesion: 0.33
Nodes (6): findMatchingCssBrace(), prefixCssSelectors(), scopeCssBlock(), shouldScopeNestedCssAtRule(), splitCssSelectorList(), unwrapSvelteGlobalSelector()

### Community 51 - "Whole-Path Interface Polish"
Cohesion: 0.67
Nodes (3): Experience Enhancement, Whole-Path Interface Polish, Quiet Design Refinement

### Community 52 - "Request Surface"
Cohesion: 0.67
Nodes (3): Engineer Monitoring, Requester Flow, Request Surface

## Knowledge Gaps
- **171 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+166 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 215 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `systems-workspace.tsx` to `requester-hub.tsx`, `package.json`, `tickets-workspace.tsx`, `admin-management.tsx`, `getActiveSessionUser`, `app/layout.tsx`, `tracking-panel.tsx`, `ticket-detail-workspace.tsx`, `lucide-react`, `session.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Why does `react` connect `ticket-detail-workspace.tsx` to `requester-hub.tsx`, `package.json`, `systems-workspace.tsx`, `tickets-workspace.tsx`, `admin-management.tsx`, `getActiveSessionUser`, `app/layout.tsx`, `tracking-panel.tsx`, `select.tsx`, `lucide-react`, `tickets.ts`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _171 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `modern-screenshot.umd.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08897243107769423 - nodes in this community are weakly interconnected._
- **Should `live-browser.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04360298336201951 - nodes in this community are weakly interconnected._
- **Should `initPageChat` be split into smaller, more focused modules?**
  _Cohesion score 0.08421985815602837 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._