# Graph Report - ticketing-request  (2026-12-29)

## Corpus Check
- 155 files · ~639,362 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .toml 4, (none) 2, .log 2)

## Summary
- 1309 nodes · 3857 edges · 83 communities (63 shown, 20 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 87 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `870ec223`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- setLiveState
- modern-screenshot.umd.js
- normalizeManualContextText
- initPageChat
- package.json
- el
- live-browser.js
- Button
- engineer-workspace.tsx
- renderDesignVisual
- showBar
- actOnAgentTarget
- captureElementToBlob
- handleManualEditActivity
- sheet-store.ts
- cleanup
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
- resolveLiveInjectionAnchor
- auth.ts
- Project Work Rules
- startVariantObserver
- New Visual Work Workflow
- sheet-store.test.ts
- systems.ts
- request-workspace.tsx
- admin-management.tsx
- syncEditBadgeHitProxies
- scheduleAcceptCleanup
- getActiveSessionUser
- tickets.ts
- tickets/route.ts
- Implementation Plan
- live-browser-ignores.js
- scripts
- impeccable
- badge.tsx
- injectSvelteComponentsFromManifest
- connectSSE
- eslint.config.mjs
- handleInsertCreate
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
- applyEditing
- initGlobalBar
- showToast
- syncSteerQueueHint
- [ticketId]/route.ts
- handleMouseMove
- createInsertPlaceholder
- app/layout.tsx
- resolveInsertHover
- scopeCssBlock
- TicketDetailWorkspace

## God Nodes (most connected - your core abstractions)
1. `connectSSE()` - 34 edges
2. `setLiveState()` - 33 edges
3. `resumeSession()` - 33 edges
4. `getActiveSessionUser()` - 32 edges
5. `showToast()` - 31 edges
6. `react` - 31 edges
7. `Button()` - 31 edges
8. `initGlobalBar()` - 30 edges
9. `el()` - 29 edges
10. `handleKeyDown()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Requester Two-Item Navigation` --semantically_similar_to--> `Requester Request and Lacak Navigation`  [INFERRED] [semantically similar]
  DESIGN.md → PRODUCT.md
- `Fonnte New-Ticket Notification` --semantically_similar_to--> `Fonnte WhatsApp Notification`  [INFERRED] [semantically similar]
  PRODUCT.md → docs/PRD-ticketing-request.md
- `Google Sheets Operational Storage` --semantically_similar_to--> `Google Sheets Ticket Storage`  [INFERRED] [semantically similar]
  PRODUCT.md → docs/PRD-ticketing-request.md
- `layoutFlowChildren()` --indirect_call--> `pickable()`  [INFERRED]
  .agents/skills/impeccable/scripts/live-browser.js → .agents/skills/impeccable/scripts/live-browser-dom.js
- `TicketsWorkspace()` --indirect_call--> `isTicketOpen()`  [INFERRED]
  src/components/admin/tickets-workspace.tsx → src/lib/domain/tickets.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Operational Request Experience** — _impeccable_surfaces_src_app_page_tsx_requester_flow, _impeccable_surfaces_src_app_page_tsx_engineer_monitoring [INFERRED 0.95]

## Communities (83 total, 20 thin omitted)

### Community 0 - "setLiveState"
Cohesion: 0.16
Nodes (39): beginNewLiveConfiguration(), cancelEditing(), cancelEditingToPicking(), cancelInsertConfigure(), cleanupAcceptedSession(), clearAnnotations(), clearInsertPicking(), closeTunePopover() (+31 more)

### Community 1 - "modern-screenshot.umd.js"
Cohesion: 0.09
Nodes (55): ae(), be(), bt(), Ce(), s(), Ct(), de(), dt() (+47 more)

### Community 2 - "normalizeManualContextText"
Cohesion: 0.12
Nodes (21): addManualContextText(), canRestoreManualEditElement(), collectManualContextPieces(), walk(), contextElementForManualEdit(), directMixedTextRestoreNodes(), documentRefClassSuffix(), documentRefIdSuffix() (+13 more)

### Community 3 - "initPageChat"
Cohesion: 0.15
Nodes (29): applyGlobalBarLabelState(), armPageChatForTyping(), attachSteerFocusDebug(), attachSteerFocusGuard(), buildSteerProcessingDots(), clearSteerFocusRecoverTimer(), collapsePageChat(), expandPageChat() (+21 more)

### Community 4 - "package.json"
Cohesion: 0.13
Nodes (14): name, packageManager, private, version, googleapis, react-dom, shadcn, tailwindcss (+6 more)

### Community 5 - "el"
Cohesion: 0.11
Nodes (37): actionLabel(), bindConfigureCountPillTooltip(), bindConfigureInlineControlHover(), bindConfigureModifierPillHover(), buildConfigureActionControl(), buildConfigureCountControl(), buildConfigureRow(), buildConfigureSubmitButton() (+29 more)

### Community 6 - "live-browser.js"
Cohesion: 0.13
Nodes (21): applyLiveBarPreference(), buildPickedAnchorSnapshot(), isInlineEditActive(), isPageEditableActive(), isPageEditableElement(), loadInteractionPrefs(), loadPickPref(), materializePlaceholderWidth() (+13 more)

### Community 7 - "Button"
Cohesion: 0.18
Nodes (22): @base-ui/react, PasswordDialog(), SessionEndedDialog(), getTicketHeading(), InfoRow(), TicketDetailDialog(), TicketDetailDialogProps, TicketInformation() (+14 more)

### Community 8 - "engineer-workspace.tsx"
Cohesion: 0.12
Nodes (24): nextConfig, next, EngineerLayout(), LoginPage(), EngineerWorkspace(), EngineerWorkspaceProps, isActive(), NavigationItem (+16 more)

### Community 9 - "renderDesignVisual"
Cohesion: 0.07
Nodes (40): buildCollapsible(), buildColorModels(), buildDesignHeader(), buildListHtml(), buildRadiiModels(), buildTypographyModels(), copyToClipboard(), cssSafe() (+32 more)

### Community 10 - "showBar"
Cohesion: 0.19
Nodes (16): applyConfigureBarChrome(), buildCyclingRow(), buildDots(), buildGeneratingRow(), buildSavingRow(), cycleVariant(), cyclingCounterText(), cyclingShownVariant() (+8 more)

### Community 11 - "actOnAgentTarget"
Cohesion: 0.24
Nodes (19): actOnAgentTarget(), agentTargetBusyReason(), agentTargetOverlayGone(), agentTargetTaken(), claimAgentTarget(), claimAndActOnAgentTarget(), declineAgentTargetBusy(), declineAgentTargetUnresolvable() (+11 more)

### Community 12 - "captureElementToBlob"
Cohesion: 0.08
Nodes (37): averageRgb01(), beginEditPin(), bufferToBase64(), buildAnnotationsForCapture(), buildPinElement(), cancelEditingPin(), captureChromeNodes(), captureElementFromRenderedAncestor() (+29 more)

### Community 13 - "handleManualEditActivity"
Cohesion: 0.19
Nodes (24): clearStoredManualApplyState(), fetchPendingCount(), handleManualEditActivity(), hidePendingApplyDock(), manualApplyLoadingText(), manualApplyStateKey(), manualEditEventForCurrentPage(), numberOrNull() (+16 more)

### Community 15 - "sheet-store.ts"
Cohesion: 0.13
Nodes (31): userInputSchema, RuleError, TicketConflictError, createTicketEvent(), clearRow(), client(), configuration(), deleteEngineerUser() (+23 more)

### Community 16 - "cleanup"
Cohesion: 0.20
Nodes (16): abortSvelteComponentInjection(), cleanup(), clearHandled(), clearScrollY(), discardedWrappers(), discardStateStyleId(), recoverEmptyCycling(), releaseDiscardedStaticWrapper() (+8 more)

### Community 17 - "Impeccable Skill"
Cohesion: 0.15
Nodes (22): OpenAI Skill Metadata, Adapt Playbook, Native Adaptation Playbook, Android Platform Guidance, Animate Playbook, Web Audit Playbook, Native Audit Playbook, Bolder Playbook (+14 more)

### Community 18 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 19 - "ticket-detail-workspace.tsx"
Cohesion: 0.09
Nodes (42): EngineerPage(), Dashboard(), getTicketPath(), Queue(), TicketName(), DetailResponse, Draft, InfoRow() (+34 more)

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
Cohesion: 0.40
Nodes (5): cn, react, FieldProps, controlClasses, Textarea()

### Community 26 - "request-form.tsx"
Cohesion: 0.25
Nodes (18): Field(), getControlProps(), NativeSelectField(), TextAreaField(), TextField(), BugFields(), CommonFields(), EnhancementFields() (+10 more)

### Community 27 - "createLiveBrowserDomHelpers"
Cohesion: 0.12
Nodes (15): collectEditableTextRows(), visit(), createLiveBrowserDomHelpers(), cssId(), liveUiRoot(), makeFrozenAnchor(), own(), pickable() (+7 more)

### Community 28 - "resolveLiveInjectionAnchor"
Cohesion: 0.16
Nodes (19): buildSvelteExpressionTextMap(), buildSveltePropValuesFromLiveElement(), buildSveltePropValuesV2(), cloneWithoutElements(), collectTextNodes(), collectVisibleTexts(), cssEscapeIdent(), elementMatchesOriginalMarkup() (+11 more)

### Community 29 - "auth.ts"
Cohesion: 0.14
Nodes (22): ref_node_crypto, POST(), runtime, createSessionToken(), EngineerUser, getInitialAdminPassword(), loginInputSchema, PublicEngineerUser (+14 more)

### Community 30 - "Project Work Rules"
Cohesion: 0.09
Nodes (26): Graphify First Source Understanding, Graphify Update Requirement, Impeccable UI Workflow, Proportional Testing, Clarify Ambiguous User Instructions, Simple Scoped Implementation, Project Work Rules, Internal Request Hub Design System (+18 more)

### Community 31 - "startVariantObserver"
Cohesion: 0.10
Nodes (46): applyParamDefaults(), applyParamValue(), applyPlaceholderDimensions(), buildParamsPanel(), closedClipPath(), commitAcceptedVariantToDom(), completeParameterGenerationIfReady(), completeParameterPublication() (+38 more)

### Community 32 - "New Visual Work Workflow"
Cohesion: 0.21
Nodes (14): Official DESIGN.md Format Specification, DESIGN.md Design System Documentation, Incremental Design System Extraction, Live Variant Generation, Product Truth Initialization, Native iOS Interface Guidance, Spatial Layout Thesis, Live Design Iteration (+6 more)

### Community 33 - "sheet-store.test.ts"
Cohesion: 0.15
Nodes (19): hashPassword(), sanitizeUser(), RequestInput, appendRow(), createEngineerUser(), createManagedSystem(), ensureInitialAdmin(), listEngineerUsers() (+11 more)

### Community 34 - "systems.ts"
Cohesion: 0.13
Nodes (19): GET(), runtime, createSystem(), findTicketSystem(), getSystemOverviews(), ManagedSystem, normalizeName(), systemInputSchema (+11 more)

### Community 35 - "request-workspace.tsx"
Cohesion: 0.12
Nodes (23): TrackingPage(), Home(), nextSteps, RequestTypePicker(), requestTypes, Confirmation(), CreatedTicket, RequestWorkspace() (+15 more)

### Community 36 - "admin-management.tsx"
Cohesion: 0.14
Nodes (33): lucide-react, SystemsPage(), PageProps, SystemDetailPage(), TicketsPage(), UsersPage(), ActionConfirmationDialog(), ActionOperation (+25 more)

### Community 37 - "syncEditBadgeHitProxies"
Cohesion: 0.31
Nodes (9): bindEditBadgeProxy(), editBadgeProxyTargets(), initEditBadgeHitProxies(), positionEditBadge(), proxyMouseEvent(), setImportantStyle(), styleEditBadgeProxy(), syncEditBadgeHitProxies() (+1 more)

### Community 38 - "scheduleAcceptCleanup"
Cohesion: 0.31
Nodes (11): acceptedDomAlreadyClean(), clearHandledWrapperReloadStamp(), deferredRecoverySuperseded(), ensureAcceptedDomClean(), findAcceptedRuntimeWrappers(), handledWrapperReloadKey(), reloadAfterMissingAcceptedDom(), restoreAcceptedDomFromSnapshot() (+3 more)

### Community 39 - "getActiveSessionUser"
Cohesion: 0.15
Nodes (24): GET(), POST(), runtime, DELETE(), PATCH(), RouteContext, runtime, GET() (+16 more)

### Community 40 - "tickets.ts"
Cohesion: 0.09
Nodes (30): vitest, zod, GET(), RouteContext, runtime, getPublicTicketEvent(), optionalText, TicketEvent (+22 more)

### Community 41 - "tickets/route.ts"
Cohesion: 0.29
Nodes (8): GET(), POST(), runtime, requestSchema, formatFonnteTicketMessage(), sendFonnteTicketNotification(), createStoredTicket(), listTickets()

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
Cohesion: 0.12
Nodes (26): applyOriginalAttrsToSvelteAnchor(), clearMountErrorCard(), commitAcceptedSvelteComponentToDom(), componentModuleCandidates(), describeMountFailure(), detectDevServerBase(), findInsertAnchorInDom(), findLiveElementForSvelteManifest() (+18 more)

### Community 48 - "connectSSE"
Cohesion: 0.13
Nodes (32): applySavedSessionMeta(), clampVariantIndex(), clearSession(), connectSSE(), enterRecoveryWaitingForAnchor(), findActiveSessionSummary(), findAdoptableServerSession(), findAnyVariantsWrapper() (+24 more)

### Community 49 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 50 - "handleInsertCreate"
Cohesion: 0.18
Nodes (11): buildInsertPlaceholderSnapshotFromDom(), captureAndEmit(), checkpointPayload(), compileShader(), handleInsertCreate(), resolveScrollLockAnchorTop(), sendCheckpoint(), showShaderBitmapFallback() (+3 more)

### Community 51 - "Whole-Path Interface Polish"
Cohesion: 0.67
Nodes (3): Experience Enhancement, Whole-Path Interface Polish, Quiet Design Refinement

### Community 52 - "Request Surface"
Cohesion: 0.67
Nodes (3): Engineer Monitoring, Requester Flow, Request Surface

### Community 72 - "applyEditing"
Cohesion: 0.19
Nodes (15): applyEditing(), buildLocatorForLeaf(), copyEditContainerContext(), copyEditLeafContext(), cssIdent(), documentRefForElement(), extractContext(), forbiddenManualTextChars() (+7 more)

### Community 73 - "initGlobalBar"
Cohesion: 0.12
Nodes (29): agentStatusText(), barPaletteForTheme(), brandMarkSvg(), designPanelCss(), detectPageTheme(), ensureAgentPollTooltip(), fetchAgentPollingStatus(), hideAgentPollTooltip() (+21 more)

### Community 74 - "showToast"
Cohesion: 0.12
Nodes (29): abandonForeignSession(), abandonSupersededGo(), clearSteerAwaitTimer(), configureVoiceContext(), discardOrphanedSession(), finishVoiceSession(), handleDiscard(), isEmbeddedPreviewBrowser() (+21 more)

### Community 75 - "syncSteerQueueHint"
Cohesion: 0.25
Nodes (8): agentHasWorkInFlight(), buildSteerQueueHint(), pageChatCollapsedWidthPx(), pageChatExpandedWidth(), steerQueuedBehindGeneration(), steerTimeoutMessage(), syncPageChatExpandedWidth(), syncSteerQueueHint()

### Community 76 - "[ticketId]/route.ts"
Cohesion: 0.25
Nodes (9): GET(), runtime, GET(), RouteContext, runtime, ticketUpdateSchema, getTicket(), listSystems() (+1 more)

### Community 77 - "handleMouseMove"
Cohesion: 0.20
Nodes (10): cursorForInsertAxis(), ensureInsertLine(), handleMouseMove(), hideHighlightTagTooltip(), layoutFlowChildren(), setPageInteractionCursor(), shouldShowHighlightTagTooltip(), showHighlight() (+2 more)

### Community 78 - "createInsertPlaceholder"
Cohesion: 0.20
Nodes (10): applyPlaceholderSizingStyles(), buildPlaceholderResizeHandles(), createInsertPlaceholder(), cursorForPlaceholderEdge(), detectInsertAxis(), detectInsertAxisFromStyle(), finalizeInsertSession(), placeholderSizing() (+2 more)

### Community 79 - "app/layout.tsx"
Cohesion: 0.33
Nodes (4): src_app_globals, hanken, metadata, viewport

### Community 80 - "resolveInsertHover"
Cohesion: 0.33
Nodes (6): computeInsertPosition(), groupSiblingRows(), hitSiblingInsertGap(), horizontalOverlap(), insertLineCoords(), resolveInsertHover()

### Community 81 - "scopeCssBlock"
Cohesion: 0.33
Nodes (6): findMatchingCssBrace(), prefixCssSelectors(), scopeCssBlock(), shouldScopeNestedCssAtRule(), splitCssSelectorList(), unwrapSvelteGlobalSelector()

### Community 82 - "TicketDetailWorkspace"
Cohesion: 0.67
Nodes (3): PageProps, TicketDetailPage(), TicketDetailWorkspace()

## Knowledge Gaps
- **184 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+179 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 236 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `engineer-workspace.tsx` to `request-workspace.tsx`, `package.json`, `admin-management.tsx`, `Button`, `getActiveSessionUser`, `app/layout.tsx`, `ticket-detail-workspace.tsx`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `request-workspace.tsx`, `package.json`, `admin-management.tsx`, `Button`, `engineer-workspace.tsx`, `card.tsx`, `app/layout.tsx`, `ticket-detail-workspace.tsx`, `select.tsx`, `request-form.tsx`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _184 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `modern-screenshot.umd.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08897243107769423 - nodes in this community are weakly interconnected._
- **Should `normalizeManualContextText` be split into smaller, more focused modules?**
  _Cohesion score 0.11904761904761904 - nodes in this community are weakly interconnected._
- **Should `initPageChat` be split into smaller, more focused modules?**
  _Cohesion score 0.14532019704433496 - nodes in this community are weakly interconnected._