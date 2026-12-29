import { z } from "zod";

/** A refusal the user can act on. Its message is safe to show; any other error may expose internals. */
export class RuleError extends Error {}

/** The stored ticket changed after the engineer opened it. */
export class TicketConflictError extends RuleError {}

export function getPublicErrorMessage(cause: unknown, fallback: string) {
  if (cause instanceof RuleError) return cause.message;
  if (cause instanceof z.ZodError) return cause.issues[0]?.message ?? fallback;
  return fallback;
}
