---
name: Internal Request Hub
description: Black and gold from the company logo around a plain white workspace, with one signature, the ticket track.
colors:
  background: "#ffffff"
  ink: "#14130f"
  ink-muted: "#5f5c54"
  surface-soft: "#f5f4f2"
  rule: "#e3e1dc"
  control-border: "#8f8b80"
  track: "#b5b1a7"
  shell: "#000000"
  shell-muted: "#c9c6be"
  shell-active: "#262420"
  gold: "#c9a45c"
  gold-soft: "#f6eedd"
  gold-ink: "#6b4d12"
  info: "#1f5fa8"
  info-soft: "#e8f0f9"
  warning: "#a4430f"
  warning-soft: "#fcece2"
  success: "#1f6b45"
  success-soft: "#e5f3eb"
  destructive: "#b3261e"
  destructive-soft: "#fdecea"
typography:
  statement:
    fontFamily: "Hanken Grotesk"
    fontSize: "2.625rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  page-title:
    fontFamily: "Hanken Grotesk"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  section-title:
    fontFamily: "Hanken Grotesk"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Hanken Grotesk"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  secondary:
    fontFamily: "Hanken Grotesk"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  badge: "0.375rem"
  control: "0.5rem"
  surface: "0.75rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.background}"
    rounded: "{rounded.control}"
    height: "2.75rem"
  field-input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "2.75rem"
  navigation-active:
    backgroundColor: "{colors.shell-active}"
    textColor: "{colors.background}"
    rounded: "{rounded.control}"
---

# Design System: Internal Request Hub

## Overview

**Direction: "Jalur Pengerjaan" (the work track).** Every request travels one visible track from received to finished. The requester and the engineer see the same track, so "where is it now?" has one answer everywhere.

Black and gold come from the company logo. Black frames the app (header, sidebar, phone tab bar, login panel); the workspace itself is white and quiet. Approved mockups: `.impeccable/mocks/redesign-2026-12/`.

## Colors

- **Gold marks the current position.** It appears on the current step, the current menu icon, the current-state panel, and in-progress badges. Do not use it as general decoration or for buttons.
- **Blue, rust, and green are status only:** reviewed or scheduled, waiting for information, finished. Red is for errors and deletion.
- Primary actions are ink on white. Text stays at 4.5:1 contrast or better.
- Tokens live in `src/app/globals.css`. Use the token classes (`bg-accent-soft`, `text-muted-foreground`), not raw values.

## Typography

Hanken Grotesk only, weights 400 to 700, served from `src/app/fonts/` so a build never depends on Google Fonts. Use `page-title` and `section-title` for headings. Ticket numbers, dates, and counts use tabular numerals. No small label above a heading.

## The ticket track

- Logic: `src/lib/domain/ticket-track.ts`. Components: `src/components/shared/ticket-track.tsx`.
- Diamonds come from the gem in the logo: filled ink is done, larger gold with an ink border is current, outline is still ahead.
- Full track: Diterima, Ditinjau, the five stages, Selesai. Bugs, and work without a stage, use Diterima, Ditinjau, Dikerjakan, Selesai.
- "Menunggu Informasi" and "Dijadwalkan" replace the label of the review step. A rejected ticket has no track.
- Forms: `TicketTrack` (labelled, shrinks to a summary in narrow containers), `TicketTrackMini` (lists), `VerticalTrack` (journey, history, home page).

## Layout

- Lists are rows divided by hairlines under one ink rule, not cards. Soft grey panels hold forms that change data.
- Engineer pages: sidebar from 1024px, black tab bar at the bottom below that. The ticket's update panel stays beside the request on desktop and follows the request data on phones.
- Radius is 8px for controls and 12px for panels. No shadows.

## Components

- Buttons and fields are at least 44px high. Use `Button`, `Input`, `Textarea`, and `NativeSelect` from `src/components/ui/`.
- Optional fields say "(opsional)"; required fields carry no mark.
- `Notice`, `EmptyState`, and `RowsSkeleton` in `src/components/shared/notice.tsx` cover errors, success, empty lists, and loading.
- **Success** is a toast (`useNotify` in `src/components/ui/toast.tsx`): one short sentence naming what changed, five seconds, kept across page changes.
- **Errors never go in a toast.** They stay beside the form or button that failed, name the cause, and offer "Coba lagi" when loading failed.
- **Confirm only what is hard to undo or loses work:** logging out, changing a role, activating or deactivating, deleting, and leaving unsaved input. Saving and adding need no confirmation. Use `ConfirmDialog`; its text states the consequence and its button names the action.
- Other dialogs are limited to renaming a user, resetting a password, and signing in again. Adding a system or user opens a panel in the page, and correcting a request replaces the request data with its form.
- Motion is 150 to 200ms for state changes, plus one authored moment: the current marker settles into place. Reduced motion turns both off.

## Copy

Plain Indonesian for people who do not work in IT. Buttons name the action, errors name the problem, and empty states say what fills them.
