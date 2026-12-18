"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useSession } from "next-auth/react";
import { apiGet, apiPatch } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const input = "w-full rounded-xl border border-outline-variant/40 bg-surface-container-low p-3 text-sm text-on-surface focus:ring-2 focus:ring-primary/30";
const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export default function CaseInspector({ caso, onChanged }) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [people, setPeople] = useState([]);
  const [search, setSearch] = useState("");
  const [nextId, setNextId] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const user = session?.user;
  const canEdit = ["MASTER", "SUPERADMIN", "GERENTE", "OPERACIONES"].includes(user?.rolOriginal || user?.rol || user?.role)
    && ["PRE_SINIESTRO", "SINIESTRO"].includes(caso.etapa);
  const change = Boolean(caso.inspectorId);
  const title = change ? "Cambiar inspector" : "Asignar inspector";
  const name = caso.inspector?.nombre || caso.inspector?.email || (change ? "Asignado" : "Sin asignar");
  const matches = people.filter(p => p.id !== caso.inspectorId &&
    normalize([p.nombre, p.email, p.rol].join(" ")).includes(normalize(search)));

  async function show() {
    setSearch("");
    setReason("");
    setNextId("");
    setError("");
    setStatus("");
    setPeople([]);
    setOpen(true);
    setLoading(true);
    try { setPeople(await apiGet("/casos/inspectores")); }
    catch { setError("No se pudo cargar la lista. Cierra la ventana y vuelve a intentarlo."); }
    finally { setLoading(false); }
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const result = await apiPatch(`/casos/${caso.id}/inspector`, {
        inspectorId: nextId, anteriorId: caso.inspectorId ?? null, motivo: reason.trim(),
      });
      setOpen(false);
      setStatus(result.advertencia || "Inspector actualizado.");
      onChanged(result.caso, result.advertencia);
    } catch (e) {
      setError(e.response?.data?.error || "No se pudo asignar. Inténtalo nuevamente.");
    } finally { setSaving(false); }
  }

  return <div className="min-w-0">
    <p className="text-[10px] font-black uppercase tracking-widest text-primary/70">Inspector</p>
    <div className="mt-2 flex items-start gap-3">
      <span aria-hidden="true" className="material-symbols-outlined rounded-xl bg-secondary/10 p-2 text-secondary">assignment_ind</span>
      <div className="min-w-0 break-words">
        <p className={change ? "text-sm font-black" : "text-sm font-bold text-amber-700"}>{name}</p>
        <p className="text-[11px] text-on-surface-variant">{caso.inspector?.email}</p>
        {canEdit && <Button variant="secondary" className="mt-3 text-xs" onClick={show}>{title}</Button>}
        {status && <p role="status" className="mt-2 text-xs">{status}</p>}
      </div>
    </div>
    {open && createPortal(<Modal open title={title} onClose={() => !saving && setOpen(false)} footer={<>
      <Button variant="secondary" onClick={() => setOpen(false)} disabled={saving}>Cancelar</Button>
      <Button onClick={save} disabled={saving || loading || !nextId || (change && !reason.trim())}>
        {saving ? "Guardando…" : "Confirmar asignación"}
      </Button>
    </>}>
      <div className="space-y-4 text-sm">
        <p>Inspector actual <strong className="block">{name}</strong></p>
        <label className="block">Buscar por nombre o correo
          <input type="search" className={input} value={search} disabled={saving}
            onChange={e => { setSearch(e.target.value); setNextId(""); }} />
        </label>
        <label className="block">Nuevo inspector
          <select className={input} value={nextId} disabled={loading || saving} onChange={e => setNextId(e.target.value)}>
            <option value="">{loading ? "Cargando…" : matches.length ? "Selecciona un inspector o asesor" : "Sin resultados"}</option>
            {matches.map(p => <option key={p.id} value={p.id}>{p.nombre} · {p.rol} · {p.email}</option>)}
          </select>
        </label>
        {change && <label className="block">Motivo del cambio (obligatorio)
          <textarea required className={input} maxLength={500} value={reason} disabled={saving} onChange={e => setReason(e.target.value)} />
        </label>}
        <p className="text-xs text-on-surface-variant">Al confirmar se guardará la asignación en la bitácora y se notificará a la persona seleccionada.</p>
        {error && <p role="alert" className="text-error">{error}</p>}
      </div>
    </Modal>, document.body)}
  </div>;
}
