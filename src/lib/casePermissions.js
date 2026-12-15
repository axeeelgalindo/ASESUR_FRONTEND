// Mantener alineado con api/src/utils/casePermissions.js.
const CASE_MANAGERS = ["gbarria@asesoriasasesur.com", "cdebeer@asesoriasasesur.com", "rpoblete@asesoriasasesur.com", "jascencio@asesoriasasesur.com"];
export const managesAllCases = (user) => CASE_MANAGERS.includes(String(user?.email || "").trim().toLowerCase());
export function puedeRecibirPresupuesto(usuario, caso) {
  if (!usuario.activo || !usuario.puedeElaborarPresupuestos) return false;
  const rol = caseRole(usuario);
  return ["OPERACIONES", "SUPERADMIN", "MASTER", "FINANZAS", "GERENTE", "INSPECTOR"].includes(rol)
    || (rol === "ASESOR" && usuario.id === caso?.asesorId);
}

export const caseRole = (user) => managesAllCases(user) ? "SUPERADMIN" : String(user?.rol || user?.role || "").toUpperCase();
