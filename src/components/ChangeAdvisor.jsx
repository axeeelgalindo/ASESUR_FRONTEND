"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useSession } from "next-auth/react";
import { caseRole } from "@/lib/casePermissions";
import { apiGet, apiPatch } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export default function ChangeAdvisor({ caso, onChanged }) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [advisors, setAdvisors] = useState([]);
  const [advisorId, setAdvisorId] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  if (!["OPERACIONES", "SUPERADMIN", "GERENTE", "MASTER"].includes(caseRole(session?.user)) || !["PRE_SINIESTRO", "SINIESTRO"].includes(caso?.etapa)) return null;

  const show = async () => {
    setOpen(true);
    setError("");
    setSaved(false);
    setAdvisorId("");
    setAdvisors([]);
    setLoading(true);
    try { setAdvisors(await apiGet("/usuarios?rol=ASESOR&activo=true")); }
    catch { setError("No se pudo cargar la lista de asesores. Cierra e inténtalo nuevamente."); }
    finally { setLoading(false); }
  };
  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await apiPatch(`/casos/${caso.id}/asesor`, { asesorId: advisorId });
      await onChanged(res.caso);
      setOpen(false);
      setSaved(true);
    } catch (e) { setError(e?.response?.data?.message || "No se pudo cambiar el asesor. Inténtalo nuevamente."); }
    finally { setSaving(false); }
  };
  return (
    <div className="mt-3">
      <Button variant="secondary" onClick={show} className="text-xs">
        <span aria-hidden="true" className="material-symbols-outlined text-base">manage_accounts</span>
        Cambiar asesor
      </Button>
      {saved && <p role="status" className="mt-2 text-xs font-semibold text-primary">Asesor actualizado correctamente.</p>}
      {open && createPortal(<Modal open={open} title="Cambiar asesor" onClose={() => { if (!saving) setOpen(false); }} footer={<>
        <Button variant="secondary" disabled={saving} onClick={() => setOpen(false)}>Cancelar</Button>
        <Button disabled={saving || loading || !advisorId || advisorId === caso.asesorId} onClick={save}>
          <span aria-hidden="true" className="material-symbols-outlined text-base">check</span>
          {saving ? "Guardando…" : "Guardar cambio"}
        </Button>
      </>}>
        <div className="space-y-5">
          <div className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-primary/5 p-4">
            <span aria-hidden="true" className="material-symbols-outlined text-3xl text-primary">person</span>
            <div className="min-w-0"><p className="text-xs text-on-surface-variant">Asesor actual</p><p className="font-bold text-on-surface break-words">{caso.asesor?.nombre || "Sin asignar"}</p></div>
          </div>
          <label className="flex flex-col gap-2 text-sm font-semibold text-on-surface">
            Nuevo asesor
            <select value={advisorId} onChange={e => setAdvisorId(e.target.value)} disabled={loading || saving} className="h-12 w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-3 outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">{loading ? "Cargando asesores…" : "Selecciona un asesor"}</option>
              {advisors.filter(a => a.id !== caso.asesorId).map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
          </label>
          <p className="text-xs leading-relaxed text-on-surface-variant">El nuevo asesor quedará a cargo del expediente. El cambio se registrará en la bitácora y conservará la etapa actual.</p>
          {error && <p role="alert" className="rounded-xl border border-error/20 bg-error/10 p-3 text-sm text-error">{error}</p>}
        </div>
      </Modal>, document.body)}
    </div>
  );
}
