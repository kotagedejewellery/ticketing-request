# Graph Report - ticketing-request  (2026-12-29)

## Corpus Check
- 159 files · ~642,382 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .toml 4, (none) 2, .log 2)

## Summary
- 1342 nodes · 4032 edges · 77 communities (57 shown, 20 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 87 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `870ec223`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- setLiveState
- modern-screenshot.umd.js
- steerFocusLog
- initPageChat
- package.json
- el
- live-browser.js
- engineer-workspace.tsx
- next
- renderDesignVisual
- showBar
- startVoice
- captureElementToBlob
- handleManualEditActivity
- sheet-store.ts
- cleanup
- Impeccable Skill
- components.json
- tracking-panel.tsx
- dependencies
- devDependencies
- compilerOptions
- createLiveBrowserSessionState
- select.tsx
- Button
- request-form.tsx
- createLiveBrowserDomHelpers
- resolveLiveInjectionAnchor
- session.ts
- Project Work Rules
- startVariantObserver
- New Visual Work Workflow
- users/route.ts
- systems.test.ts
- enableInlineEdit
- admin-management.tsx
- syncEditBadgeHitProxies
- scheduleAcceptCleanup
- RuleError
- sheet-store.test.ts
- tickets.ts
- Implementation Plan
- live-browser-ignores.js
- scripts
- impeccable
- badge.tsx
- injectSvelteComponentsFromManifest
- resumeSession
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
- initGlobalBar
- connectSSE
- syncSteerQueueHint
- getActiveSessionUser
- app/layout.tsx
- ticket-detail-workspace.tsx

## God Nodes (most connected - your core abstractions)
1. `getActiveSessionUser()` - 38 edges
2. `Button()` - 36 edges
3. `connectSSE()` - 34 edges
4. `setLiveState()` - 33 edges
5. `resumeSession()` - 33 edges
6. `react` - 32 edges
7. `showToast()` - 31 edges
8. `initGlobalBar()` - 30 edges
9. `el()` - 29 edges
10. `TicketEditor()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Requester Two-Item Navigation` --semantically_similar_to--> `Requester Request and Lacak Navigation`  [INFERRED] [semantically similar]
  DESIGN.md → PRODUCT.md
- `Fonnte New-Ticket Notification` --semantically_similar_to--> `Fonnte WhatsApp Notification`  [INFERRED] [semantically similar]
  PRODUCT.md → docs/PRD-ticketing-request.md
- `Google Sheets Operational Storage` --semantically_similar_to--> `Google Sheets Ticket Storage`  [INFERRED] [semantically similar]
  PRODUCT.md → docs/PRD-ticketing-request.md
- `enableInlineEdit()` --indirect_call--> `own()`  [INFERRED]
  .agents/skills/impeccable/scripts/live-browser.js → .agents/skills/impeccable/scripts/live-browser-dom.js
- `layoutFlowChildren()` --indirect_call--> `pickable()`  [INFERRED]
  .agents/skills/impeccable/scripts/live-browser.js → .agents/skills/impeccable/scripts/live-browser-dom.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Operational Request Experience** — _impeccable_surfaces_src_app_page_tsx_requester_flow, _impeccable_surfaces_src_app_page_tsx_engineer_monitoring [INFERRED 0.95]

## Communities (77 total, 20 thin omitted)

### Community 0 - "setLiveState"
Cohesion: 0.13
Nodes (49): actOnAgentTarget(), beginNewLiveConfiguration(), cancelEditing(), cancelEditingToPicking(), cancelInsertConfigure(), clearAnnotations(), clearInsertPicking(), closeTunePopover() (+41 more)

### Community 1 - "modern-screenshot.umd.js"
Cohesion: 0.09
Nodes (55): ae(), be(), bt(), Ce(), s(), Ct(), de(), dt() (+47 more)

### Community 2 - "steerFocusLog"
Cohesion: 0.33
Nodes (10): attachSteerFocusDebug(), attachSteerFocusGuard(), focusConfigureInput(), notePagePointerDown(), pageHasHostTextSelection(), scheduleSteerFocusRecover(), shouldFocusSteerChat(), steerFocusDebugEnabled() (+2 more)

### Community 3 - "initPageChat"
Cohesion: 0.22
Nodes (22): armPageChatForTyping(), buildSteerProcessingDots(), clearSteerAwaitTimer(), collapsePageChat(), expandPageChat(), focusPageChatInput(), focusSteerChat(), initPageChat() (+14 more)

### Community 4 - "package.json"
Cohesion: 0.13
Nodes (14): name, packageManager, private, version, googleapis, react-dom, shadcn, tailwindcss (+6 more)

### Community 5 - "el"
Cohesion: 0.12
Nodes (34): bindConfigureCountPillTooltip(), bindConfigureInlineControlHover(), bindConfigureModifierPillHover(), buildConfigureActionControl(), buildConfigureCountControl(), buildConfigureRow(), buildConfigureSubmitButton(), buildConfigureTrailingCluster() (+26 more)

### Community 6 - "live-browser.js"
Cohesion: 0.04
Nodes (92): addManualContextText(), applyEditing(), applyLiveBarPreference(), applyPlaceholderSizingStyles(), buildLocatorForLeaf(), buildPickedAnchorSnapshot(), buildPlaceholderResizeHandles(), buildSavingRow() (+84 more)

### Community 7 - "engineer-workspace.tsx"
Cohesion: 0.14
Nodes (30): lucide-react, EngineerLayout(), NameDialog(), EngineerWorkspace(), EngineerWorkspaceProps, isActive(), NavigationItem, SessionEndedDialog() (+22 more)

### Community 8 - "next"
Cohesion: 0.23
Nodes (9): nextConfig, next, LoginPage(), Home(), LoginWorkspace(), RequestWorkspace(), RequesterHub(), RequesterShell() (+1 more)

### Community 9 - "renderDesignVisual"
Cohesion: 0.07
Nodes (42): buildCollapsible(), buildColorModels(), buildDesignHeader(), buildListHtml(), buildRadiiModels(), buildTypographyModels(), cssSafe(), designEmptyMessage() (+34 more)

### Community 10 - "showBar"
Cohesion: 0.18
Nodes (17): actionLabel(), applyConfigureBarChrome(), buildConfirmedRow(), buildCyclingRow(), buildDots(), buildGeneratingRow(), cycleVariant(), cyclingCounterText() (+9 more)

### Community 11 - "startVoice"
Cohesion: 0.29
Nodes (10): configureVoiceContext(), finishVoiceSession(), isEmbeddedPreviewBrowser(), startVoice(), steerSpeechRecognitionCtor(), steerVoiceErrorMessage(), steerVoiceUnavailableMessage(), syncConfigureInputChrome() (+2 more)

### Community 12 - "captureElementToBlob"
Cohesion: 0.08
Nodes (36): averageRgb01(), beginEditPin(), bufferToBase64(), buildAnnotationsForCapture(), buildPinElement(), cancelEditingPin(), captureChromeNodes(), captureElementFromRenderedAncestor() (+28 more)

### Community 13 - "handleManualEditActivity"
Cohesion: 0.12
Nodes (37): agentTargetBusyReason(), agentTargetOverlayGone(), agentTargetTaken(), claimAgentTarget(), claimAndActOnAgentTarget(), clearStoredManualApplyState(), declineAgentTargetBusy(), declineAgentTargetUnresolvable() (+29 more)

### Community 15 - "sheet-store.ts"
Cohesion: 0.12
Nodes (36): POST(), normalizeName(), changeTicket(), formatTicketId(), nextTicketSequence(), assertNameIsFree(), client(), configuration() (+28 more)

### Community 16 - "cleanup"
Cohesion: 0.21
Nodes (18): abortSvelteComponentInjection(), cleanup(), cleanupAcceptedSession(), clearScrollY(), clearSession(), discardedWrappers(), discardStateStyleId(), recoverEmptyCycling() (+10 more)

### Community 17 - "Impeccable Skill"
Cohesion: 0.15
Nodes (22): OpenAI Skill Metadata, Adapt Playbook, Native Adaptation Playbook, Android Platform Guidance, Animate Playbook, Web Audit Playbook, Native Audit Playbook, Bolder Playbook (+14 more)

### Community 18 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 19 - "tracking-panel.tsx"
Cohesion: 0.08
Nodes (37): TrackingPage(), nextSteps, RequestTypePicker(), requestTypes, getTrackingTicket(), panelTones, stageHeadlines, statusHeadlines (+29 more)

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

### Community 25 - "Button"
Cohesion: 0.25
Nodes (11): @base-ui/react, cn, react, Confirmation(), CreatedTicket, CopyLinkButton(), copyText(), Button() (+3 more)

### Community 26 - "request-form.tsx"
Cohesion: 0.14
Nodes (28): CHOICES, LONG_FIELDS, OPTIONAL_FIELDS, TicketCorrectionForm(), TicketCorrectionFormProps, Field(), FieldProps, getControlProps() (+20 more)

### Community 27 - "createLiveBrowserDomHelpers"
Cohesion: 0.17
Nodes (10): createLiveBrowserDomHelpers(), cssId(), liveUiRoot(), makeFrozenAnchor(), own(), pickable(), rectIsUsableAnchor(), uiAppend() (+2 more)

### Community 28 - "resolveLiveInjectionAnchor"
Cohesion: 0.16
Nodes (19): buildSvelteExpressionTextMap(), buildSveltePropValuesFromLiveElement(), buildSveltePropValuesV2(), cloneWithoutElements(), collectTextNodes(), collectVisibleTexts(), cssEscapeIdent(), elementMatchesOriginalMarkup() (+11 more)

### Community 29 - "session.ts"
Cohesion: 0.12
Nodes (28): ref_node_crypto, POST(), runtime, POST(), createSessionToken(), EngineerUser, getAuthSecret(), loginInputSchema (+20 more)

### Community 30 - "Project Work Rules"
Cohesion: 0.09
Nodes (26): Graphify First Source Understanding, Graphify Update Requirement, Impeccable UI Workflow, Proportional Testing, Clarify Ambiguous User Instructions, Simple Scoped Implementation, Project Work Rules, Internal Request Hub Design System (+18 more)

### Community 31 - "startVariantObserver"
Cohesion: 0.10
Nodes (45): applyParamDefaults(), applyParamValue(), applyPlaceholderDimensions(), closedClipPath(), commitAcceptedVariantToDom(), completeParameterGenerationIfReady(), completeParameterPublication(), completeSourceInjection() (+37 more)

### Community 32 - "New Visual Work Workflow"
Cohesion: 0.21
Nodes (14): Official DESIGN.md Format Specification, DESIGN.md Design System Documentation, Incremental Design System Extraction, Live Variant Generation, Product Truth Initialization, Native iOS Interface Guidance, Spatial Layout Thesis, Live Design Iteration (+6 more)

### Community 33 - "users/route.ts"
Cohesion: 0.23
Nodes (13): GET(), POST(), runtime, PATCH(), getInitialAdminPassword(), hashPassword(), appendRow(), createEngineerUser() (+5 more)

### Community 34 - "systems.test.ts"
Cohesion: 0.28
Nodes (8): createSystem(), systemInputSchema, bugTicket(), erp, newSystemTicket(), now, safar, createTicket()

### Community 35 - "enableInlineEdit"
Cohesion: 0.40
Nodes (5): collectEditableTextRows(), visit(), enableInlineEdit(), onInlineInput(), wrapMixedContentTextNodes()

### Community 36 - "admin-management.tsx"
Cohesion: 0.15
Nodes (35): SystemsPage(), PageProps, SystemDetailPage(), TicketsPage(), UsersPage(), ActionConfirmationDialog(), ActionOperation, AdminManagement() (+27 more)

### Community 37 - "syncEditBadgeHitProxies"
Cohesion: 0.27
Nodes (10): bindEditBadgeProxy(), editBadgeProxyTargets(), initEditBadge(), initEditBadgeHitProxies(), positionEditBadge(), proxyMouseEvent(), setImportantStyle(), styleEditBadgeProxy() (+2 more)

### Community 38 - "scheduleAcceptCleanup"
Cohesion: 0.31
Nodes (11): acceptedDomAlreadyClean(), clearHandledWrapperReloadStamp(), deferredRecoverySuperseded(), ensureAcceptedDomClean(), findAcceptedRuntimeWrappers(), handledWrapperReloadKey(), reloadAfterMissingAcceptedDom(), restoreAcceptedDomFromSnapshot() (+3 more)

### Community 39 - "RuleError"
Cohesion: 0.10
Nodes (32): zod, POST(), runtime, DELETE(), PATCH(), RouteContext, runtime, GET() (+24 more)

### Community 40 - "sheet-store.test.ts"
Cohesion: 0.10
Nodes (22): vitest, GET(), RouteContext, runtime, createTicketEvent(), getPublicTicketEvent(), getPublicTicketHistory(), optionalText (+14 more)

### Community 41 - "tickets.ts"
Cohesion: 0.08
Nodes (39): EngineerPage(), Dashboard(), getTicketPath(), Queue(), TicketName(), OpenCount, OpenCountContext, OpenCountProvider() (+31 more)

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
Cohesion: 0.15
Nodes (22): applyOriginalAttrsToSvelteAnchor(), clearMountErrorCard(), commitAcceptedSvelteComponentToDom(), componentModuleCandidates(), describeMountFailure(), detectDevServerBase(), findInsertAnchorInDom(), findLiveElementForSvelteManifest() (+14 more)

### Community 48 - "resumeSession"
Cohesion: 0.10
Nodes (31): applySavedSessionMeta(), buildInsertPlaceholderSnapshotFromDom(), captureAndEmit(), checkpointPayload(), clampVariantIndex(), clearHandled(), compileShader(), enterRecoveryWaitingForAnchor() (+23 more)

### Community 49 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 51 - "Whole-Path Interface Polish"
Cohesion: 0.67
Nodes (3): Experience Enhancement, Whole-Path Interface Polish, Quiet Design Refinement

### Community 52 - "Request Surface"
Cohesion: 0.67
Nodes (3): Engineer Monitoring, Requester Flow, Request Surface

### Community 73 - "initGlobalBar"
Cohesion: 0.13
Nodes (25): agentStatusText(), applyGlobalBarLabelState(), barPaletteForTheme(), brandMarkSvg(), buildParamsPanel(), detectPageTheme(), ensureAgentPollTooltip(), formatRangeValue() (+17 more)

### Community 74 - "connectSSE"
Cohesion: 0.12
Nodes (28): abandonForeignSession(), abandonSupersededGo(), connectSSE(), copyToClipboard(), discardOrphanedSession(), findAnyVariantsWrapper(), handleDiscard(), injectVariantsFromSource() (+20 more)

### Community 75 - "syncSteerQueueHint"
Cohesion: 0.25
Nodes (8): agentHasWorkInFlight(), buildSteerQueueHint(), pageChatCollapsedWidthPx(), pageChatExpandedWidth(), steerQueuedBehindGeneration(), steerTimeoutMessage(), syncPageChatExpandedWidth(), syncSteerQueueHint()

### Community 76 - "getActiveSessionUser"
Cohesion: 0.17
Nodes (16): GET(), GET(), GET(), runtime, GET(), runtime, GET(), runtime (+8 more)

### Community 79 - "app/layout.tsx"
Cohesion: 0.33
Nodes (4): src_app_globals, hanken, metadata, viewport

### Community 82 - "ticket-detail-workspace.tsx"
Cohesion: 0.17
Nodes (17): PageProps, TicketDetailPage(), DeleteTicket(), DetailResponse, Draft, InfoRow(), rebaseDraft(), TicketDetailWorkspace() (+9 more)

## Knowledge Gaps
- **194 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+189 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 246 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `package.json`, `admin-management.tsx`, `engineer-workspace.tsx`, `tickets.ts`, `app/layout.tsx`, `ticket-detail-workspace.tsx`, `Button`, `request-form.tsx`, `session.ts`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Why does `react` connect `Button` to `package.json`, `admin-management.tsx`, `engineer-workspace.tsx`, `next`, `tickets.ts`, `card.tsx`, `app/layout.tsx`, `ticket-detail-workspace.tsx`, `tracking-panel.tsx`, `select.tsx`, `request-form.tsx`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _194 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `setLiveState` be split into smaller, more focused modules?**
  _Cohesion score 0.12670068027210885 - nodes in this community are weakly interconnected._
- **Should `modern-screenshot.umd.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08897243107769423 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._