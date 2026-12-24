import { describe, expect, it } from "vitest";
import { CHECKLISTS, LABELS, PROJECT_TYPES } from "@/lib/constants";
import { buildChecklist, parseChecklist } from "@/server/checklist";

describe("catálogo de proyectos", () => {
  it("incluye rediseño con etiqueta y checklist propio", () => {
    expect(PROJECT_TYPES).toContain("rediseño");
    expect(LABELS.rediseño).toBe("Rediseño");
    expect(CHECKLISTS.rediseño?.[0]).toBe("Auditoría del sitio actual");
  });

  it("arma el checklist de rediseño en JSON", () => {
    const items = parseChecklist(buildChecklist("rediseño"));
    expect(items).toHaveLength(CHECKLISTS.rediseño.length);
    expect(items.every((item) => item.done === false)).toBe(true);
    expect(items.map((item) => item.item)).toEqual(CHECKLISTS.rediseño);
  });

  it("usa el checklist de sitio si el tipo no existe", () => {
    const items = parseChecklist(buildChecklist("desconocido"));
    expect(items.map((item) => item.item)).toEqual(CHECKLISTS.sitio);
  });

  it("devuelve lista vacía si no hay checklist", () => {
    expect(parseChecklist(null)).toEqual([]);
  });
});
