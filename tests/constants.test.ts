import { describe, expect, it } from "vitest";
import {
  DATE_KINDS,
  DEFAULT_STATUS_OPTIONS,
  LABELS,
  PROPERTY_TYPES,
} from "@/lib/constants";

describe("catálogos del espacio", () => {
  it("incluye los tipos de campo de Notion portable", () => {
    expect(PROPERTY_TYPES).toEqual([
      "title",
      "text",
      "number",
      "select",
      "date",
      "checkbox",
      "url",
      "time",
    ]);
    expect(LABELS.time).toBe("Tiempo");
  });

  it("arma las columnas iniciales del tablero", () => {
    expect(DEFAULT_STATUS_OPTIONS.map((item) => item.name)).toEqual([
      "Por hacer",
      "Haciendo",
      "Hecho",
    ]);
  });

  it("conserva las fechas de dominio, hosting, SSL y cobro", () => {
    expect(DATE_KINDS).toEqual(
      expect.arrayContaining(["dominio", "hosting", "ssl", "cobro"]),
    );
  });
});
