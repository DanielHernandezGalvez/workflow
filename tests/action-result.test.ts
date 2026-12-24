import { describe, expect, it } from "vitest";
import { actionFail, actionOk } from "@/lib/action-result";

describe("ActionResult", () => {
  it("marca éxito y redirect opcional", () => {
    expect(actionOk("Expediente creado.", "/clientes/1")).toEqual({
      ok: true,
      message: "Expediente creado.",
      redirectTo: "/clientes/1",
    });
  });

  it("marca error", () => {
    expect(actionFail("El cliente necesita nombre.")).toEqual({
      ok: false,
      message: "El cliente necesita nombre.",
    });
  });
});
