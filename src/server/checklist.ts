import "server-only";

import { CHECKLISTS } from "@/lib/constants";

export type ChecklistItem = { item: string; done: boolean };

export function buildChecklist(type: string) {
  return JSON.stringify(
    (CHECKLISTS[type] ?? CHECKLISTS.sitio).map((item) => ({
      item,
      done: false,
    })),
  );
}

export function parseChecklist(value: string | null): ChecklistItem[] {
  if (!value) return [];
  return JSON.parse(value) as ChecklistItem[];
}
