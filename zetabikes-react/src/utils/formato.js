
// "2026-11-20T15:30:00" -> "20-11-2026 15:30"
export function formatear_fecha(fecha) {
  if (!fecha) return "";
  const partes = fecha.split("T");
  const dia = partes[0].split("-");
  const hora = partes[1] ? partes[1].slice(0, 5) : "";
  return dia[2] + "-" + dia[1] + "-" + dia[0] + (hora ? " " + hora : "");
}

// Color de la etiqueta según el estado de la boleta
export function color_estado(estado) {
  if (estado === "Pagada") return "primary";
  if (estado === "Despachada") return "warning";
  if (estado === "Entregada") return "success";
  return "secondary";
}

// Estados posibles de una boleta
export const ESTADOS_BOLETA = ["Pagada", "Despachada", "Entregada", "Anulada"];
