import { formatear_fecha, color_estado } from "./formato";

// Pruebas de fechas y colores de estado
describe("formato", () => {
  it("formatear_fecha deja la fecha del backend como día-mes-año hora", () => {
    expect(formatear_fecha("2026-11-20T15:30:45.123")).toBe("20-11-2026 15:30");
    expect(formatear_fecha("2026-11-20")).toBe("20-11-2026");
    expect(formatear_fecha(null)).toBe("");
  });

  it("color_estado asigna un color a cada estado", () => {
    expect(color_estado("Pagada")).toBe("primary");
    expect(color_estado("Despachada")).toBe("warning");
    expect(color_estado("Entregada")).toBe("success");
    expect(color_estado("Anulada")).toBe("secondary");
  });
});
