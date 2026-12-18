"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { apiGet, apiPutForm, fileUrl } from "@/lib/api";
import { Button } from "@/components/ui/Button";

const maxFileBytes = 200 * 1024 * 1024;
const date = value => new Date(value).toLocaleString("es-CL", { dateStyle: "medium", timeStyle: "short" });
const icon = value => <span aria-hidden="true" className="material-symbols-outlined text-[18px]">{value}</span>;
const link = "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-outline-variant/30 px-3 text-xs font-bold text-primary transition hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary";
const field = "mt-1.5 block w-full rounded-xl border border-outline-variant/40 bg-surface-container-lowest p-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-primary/50";

export function useDocumentVersions(caso, onSaved, onResend) {
  const [list, setList] = useState(null);
  const [selection, setSelection] = useState(null);
  const [retry, setRetry] = useState(0);
  const id = caso?.id;
  const docs = caso?.documentos;
  useEffect(() => {
    if (!id || !docs?.length) return;
    let live = true;
    apiGet("/casos/" + id + "/versiones").then(rows => {
      if (live) setList({ id, rows: new Map(rows.map(row => [row.id, row])) });
    }).catch(() => { if (live) setList({ id, error: true }); });
    return () => { live = false; };
  }, [id, docs, retry]);

  function actions(doc) {
    if (!doc || list?.id !== id) return null;
    if (list.error) return <button type="button" className={link} onClick={e => { e.stopPropagation(); setRetry(n => n + 1); }}>Recargar permisos</button>;
    const entry = list.rows.get(doc.id);
    if (!entry) return null;
    if (entry.versiones[0].version !== doc.version) return <span className="text-xs text-amber-700">Actualiza la ficha para ver la versión vigente.</span>;
    const show = mode => e => {
      e.stopPropagation();
      setSelection({ id, doc, entry, mode });
    };
    return <span className="inline-flex flex-wrap items-center gap-1.5 normal-case tracking-normal">
      {entry.puedeEditar && <button type="button" className={link + " bg-primary/5"} onClick={show("change")}>{icon("swap_horiz")}Reemplazar</button>}
      <button type="button" className={link} onClick={show("history")} title="Historial de versiones" aria-label={"Historial de versiones de " + (doc.titulo || doc.tipo)}>
        {icon("history")}V{entry.versiones[0].version}
      </button>
    </span>;
  }

  const modal = selection && selection.id === id && createPortal(
    <VersionDialog {...selection} onClose={() => setSelection(null)} onSaved={onSaved} onResend={onResend} />,
    document.body
  );
  return { actions, modal };
}

function VersionDialog({ id, doc, entry, mode, onClose, onSaved, onResend }) {
  const dialog = useRef(null);
  const [view, setView] = useState(mode);
  const [restore, setRestore] = useState(null);
  const [file, setFile] = useState(null);
  const [reason, setReason] = useState("");
  const [title, setTitle] = useState(doc.titulo || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(null);
  const current = entry.versiones[0];
  const base = "/casos/" + id + "/documentos/" + doc.id;
  const name = doc.titulo || doc.tipo.replaceAll("_", " ");
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  function finish(resend = false) {
    if (busy) return;
    onClose();
    if (saved) {
      onSaved(saved.doc);
      if (resend) onResend(saved.doc);
    }
  }
  async function download(item) {
    setError("");
    try {
      const blob = await apiGet(base + "/versiones/" + item.version, { responseType: "blob" });
      const anchor = document.createElement("a");
      anchor.href = URL.createObjectURL(blob);
      anchor.download = "V" + item.version + "-" + item.nombreArchivo;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
    } catch { setError("No se pudo descargar esa versión."); }
  }
  async function save() {
    setBusy(true);
    setError("");
    try {
      const data = new FormData();
      data.append("version", current.version);
      if (reason.trim()) data.append("motivo", reason.trim());
      if (restore) data.append("restaurar", restore.version);
      else {
        data.append("titulo", title.trim());
        data.append("file", file);
      }
      setSaved(await apiPutForm(base, data));
    } catch (e) {
      setError(e.response?.data?.error || "No se pudo guardar el archivo. Actualiza la ficha e inténtalo de nuevo.");
    } finally { setBusy(false); }
  }

  return <dialog ref={dialog} aria-labelledby="version-title" onCancel={e => { e.preventDefault(); finish(); }}
    className="m-auto max-h-[90dvh] w-[94vw] max-w-xl overflow-auto rounded-3xl border border-outline-variant/20 bg-surface text-on-surface shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm">
    <header className="flex items-start justify-between gap-4 border-b border-outline-variant/20 bg-surface-container-low px-6 py-5">
      <div className="min-w-0">
        <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-primary">{doc.tipo.replaceAll("_", " ")}</p>
        <h2 id="version-title" className="text-xl font-extrabold tracking-tight">{saved ? "Documento actualizado" : view === "history" ? "Historial de versiones" : restore ? "Restaurar versión" : "Reemplazar archivo"}</h2>
      </div>
      <button type="button" aria-label="Cerrar" className={link} disabled={busy} onClick={() => finish()}>{icon("close")}</button>
    </header>
    <div className="space-y-5 p-6 text-sm">
      {saved ? <div className="space-y-3" role="status">
        <p className="flex items-center gap-2 font-bold text-primary">{icon("check_circle")}Versión {saved.doc.version} guardada</p>
        <p className="break-all">{saved.doc.nombreArchivo}</p>
        <p>La versión anterior se conservó. Las fechas y el estado de la gestión siguen iguales.</p>
        {saved.aviso && <p>{saved.aviso}</p>}
        {saved.enviadoAntes && <p className="rounded-xl bg-amber-100 p-3 text-amber-950">La versión anterior se envió por correo. La nueva aún no se ha enviado.</p>}
      </div> : view === "history" ? <ol className="space-y-3">
        {entry.versiones.map((v, i) => <li key={v.version} className={"rounded-2xl border p-4 " + (i ? "border-outline-variant/30" : "border-primary/25 bg-primary/5")}>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-lg bg-surface-container-high px-2 py-1">V{v.version}</span>
            {!i && <span className="text-primary">Vigente</span>}
            <span className="ml-auto font-medium text-on-surface-variant">{date(v.fecha)}</span>
          </div>
          <p className="mt-2 break-words font-bold">{v.titulo || name}</p>
          <p className="break-all text-xs text-on-surface-variant">{v.nombreArchivo}</p>
          <p className="mt-2 text-xs">{v.autor || "Autor sin registrar"}</p>
          {v.motivo && <p className="mt-2 break-words">{v.motivo}</p>}
          {v.enviadoEn && <p className="mt-2 text-xs text-primary">Enviado el {date(v.enviadoEn)}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {i ? <button className={link} onClick={() => download(v)}>{icon("download")}Descargar</button> :
              <a className={link} href={fileUrl(doc.urlArchivo)} target="_blank" rel="noreferrer">{icon("open_in_new")}Ver archivo</a>}
            {Boolean(i) && entry.puedeRestaurar && <button className={link} onClick={() => { setRestore(v); setView("change"); setError(""); }}>{icon("restore")}Restaurar</button>}
          </div>
        </li>)}
      </ol> : <>
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-primary">
            <span>V{current.version} · Vigente</span>
            <a className="underline" href={fileUrl(doc.urlArchivo)} target="_blank" rel="noreferrer">Ver original</a>
          </div>
          <p className="mt-2 break-words font-bold">{name}</p>
          <p className="break-all text-xs text-on-surface-variant">{current.nombreArchivo}</p>
          <p className="mt-2 text-xs">{current.autor || "Autor sin registrar"} · {date(current.fecha)}</p>
        </div>
        {current.enviadoEn && <p className="rounded-xl bg-amber-100 p-3 text-amber-950">Se envió el {date(current.enviadoEn)}. El reemplazo no reenvía el correo automáticamente.</p>}
        {!current.enviadoEn && !doc.nombreArchivo && <p className="text-xs text-on-surface-variant">Este archivo es anterior al registro de envíos. Verifica si corresponde reenviarlo.</p>}
        {restore ? <p className="break-words">Se copiará <strong>V{restore.version} · {restore.nombreArchivo}</strong> como nueva versión vigente.</p> : <>
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-primary/35 p-5 text-center text-primary hover:bg-primary/5 focus-within:ring-2">
            {icon("upload_file")}<strong className="max-w-full break-all">{file?.name || "Seleccionar nuevo archivo"}</strong>
            <span className="text-xs text-on-surface-variant">{file ? (file.size / 1048576).toLocaleString("es-CL", { maximumFractionDigits: 2 }) + " MB · Cambiar archivo" : (doc.tipo === "PRESUPUESTO_EXCEL" ? "Excel · " : "") + "Máximo 200 MB"}</span>
            <input type="file" className="sr-only" accept={doc.tipo === "PRESUPUESTO_EXCEL" ? ".xlsx,.xls,.xlsm" : undefined}
              onChange={e => { const f = e.target.files?.[0]; setFile(f); setError(f && (!f.size || f.size > maxFileBytes) ? "Elige un archivo no vacío de hasta 200 MB." : ""); }} />
          </label>
          <label className="block font-semibold">Título del documento<input className={field} value={title} maxLength={500} onChange={e => setTitle(e.target.value)} /></label>
        </>}
        <label className="block font-semibold">Motivo del cambio <span className="font-normal text-on-surface-variant">(opcional)</span>
          <textarea className={field} rows={2} value={reason} maxLength={500} placeholder="Describe qué se corrigió" onChange={e => setReason(e.target.value)} />
        </label>
        <p className="text-xs text-on-surface-variant">El archivo anterior quedará en el historial. La gestión conservará su estado y fecha de cumplimiento.</p>
      </>}
      {error && <p role="alert" className="rounded-xl bg-error/10 p-3 text-error">{error}</p>}
    </div>
    <footer className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-outline-variant/20 bg-surface-container-low px-6 py-4">
      <Button variant="secondary" disabled={busy} onClick={() => finish()}>{saved || view === "history" ? "Cerrar" : "Cancelar"}</Button>
      {saved ? onResend && <Button onClick={() => finish(true)}>{icon("forward_to_inbox")}Preparar correo</Button> :
        view === "history" ? entry.puedeEditar && <Button onClick={() => { setError(""); setView("change"); }}>Reemplazar archivo</Button> :
        <Button disabled={busy || (!restore && (!file?.size || file.size > maxFileBytes))} onClick={save}>{busy ? "Guardando…" : restore ? "Confirmar restauración" : "Confirmar reemplazo"}</Button>}
    </footer>
  </dialog>;
}
