import { z } from "zod";

import { getTicketSummary, isTicketOpen, optionalHttpUrl, optionalText, type Ticket } from "./tickets";


export const systemInputSchema = z.object({
  name: z.string().trim().min(2, "Nama sistem minimal 2 karakter.").max(100, "Nama sistem maksimal 100 karakter."),
  type: optionalText,
  url: optionalHttpUrl,
});

export const systemRecordSchema = systemInputSchema.extend({
  id: z.string().min(1),
  active: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ManagedSystem = z.infer<typeof systemRecordSchema>;

export function createSystem(input: z.infer<typeof systemInputSchema>, now = new Date()): ManagedSystem {
  const timestamp = now.toISOString();
  return {
    id: `SYS-${now.getTime()}`,
    name: input.name,
    type: input.type,
    url: input.url,
    active: true,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export type SystemWork = Pick<Ticket, "id" | "type" | "status" | "stage" | "updatedAt"> & { title: string };
export type SystemOverview = ManagedSystem & {
  condition: "Dalam pengembangan" | "Berjalan";
  activeWork: SystemWork[];
  pastWork: SystemWork[];
};

export function findTicketSystem<T extends Pick<ManagedSystem, "id" | "name">>(ticket: Ticket, systems: T[]): T | undefined {
  if (ticket.systemId !== undefined) return systems.find((system) => system.id === ticket.systemId);
  if (ticket.type === "new-system") return undefined;

  const typedName = normalizeName(ticket.type === "bug" ? ticket.affectedSystem : ticket.systemName);
  return systems.find((system) => normalizeName(system.name) === typedName);
}

export function getSystemOverviews(systems: ManagedSystem[], tickets: Ticket[]): SystemOverview[] {
  return systems.map((system) => {
    const work = tickets.filter((ticket) => findTicketSystem(ticket, systems)?.id === system.id);
    const open = work.filter(isTicketOpen);
    return {
      ...system,
      condition: open.some((ticket) => ticket.type === "new-system") ? "Dalam pengembangan" : "Berjalan",
      activeWork: open.map(toSystemWork),
      pastWork: work.filter((ticket) => !isTicketOpen(ticket)).map(toSystemWork),
    };
  });
}

function toSystemWork(ticket: Ticket): SystemWork {
  return {
    id: ticket.id,
    type: ticket.type,
    title: ticket.type === "new-system" ? ticket.needName : getTicketSummary(ticket),
    status: ticket.status,
    stage: ticket.stage,
    updatedAt: ticket.updatedAt,
  };
}

export function normalizeName(name: string) {
  return name.trim().toLowerCase();
}
