"use client";
/* eslint-disable @next/next/no-img-element -- Las imágenes privadas usan URLs blob autenticadas. */
import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api';

const esImagen = archivo => ['image/png', 'image/jpeg', 'image/webp'].includes(archivo.tipoMime);
const Icon = ({ children }) => <span className="material-symbols-outlined" aria-hidden="true">{children}</span>;

export default function TicketAttachments({ ticketId, archivos, onDownload }) {
  const [previews, setPreviews] = useState({}), [indice, setIndice] = useState(null), [error, setError] = useState('');
  const modal = useRef(null), contenedor = useRef(null), solicitar = useRef(null);
  const imagenes = archivos.filter(esImagen);
  const firma = imagenes.map(a => a.id).join(',');
  useEffect(() => {
    const controller = new AbortController(), urls = [], cola = [], pedidos = new Set();
    let vigente = true, activos = 0;
    function procesar() {
      while (vigente && activos < 2 && cola.length) {
        const id = cola.shift(); activos++;
        api.get(`/tickets/${ticketId}/adjuntos/${id}`, { responseType: 'blob', signal: controller.signal }).then(res => {
          if (!vigente) return;
          const url = URL.createObjectURL(res.data); urls.push(url);
          setPreviews(prev => ({ ...prev, [id]: url }));
        }).catch(() => { if (vigente) setError('No se pudo cargar una imagen. Puedes descargarla o volver a abrir el ticket.'); })
          .finally(() => { activos--; procesar(); });
      }
    }
    solicitar.current = id => { if (!pedidos.has(id)) { pedidos.add(id); cola.push(id); procesar(); } };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) { solicitar.current(entry.target.dataset.imagen); observer.unobserve(entry.target); }
    }, { rootMargin: '150px' });
    contenedor.current?.querySelectorAll('[data-imagen]').forEach(elemento => observer.observe(elemento));
    return () => { vigente = false; observer.disconnect(); controller.abort(); solicitar.current = null; urls.forEach(url => URL.revokeObjectURL(url)); };
  }, [ticketId, firma]);
  useEffect(() => {
    if (!modal.current) return;
    if (indice !== null && !modal.current.open) modal.current.showModal();
    if (indice === null && modal.current.open) modal.current.close();
  }, [indice]);
  const actual = indice === null ? null : imagenes[indice];
  const abrir = i => { solicitar.current?.(imagenes[i].id); setIndice(i); };
  const mover = paso => abrir((indice + paso + imagenes.length) % imagenes.length);

  if (!archivos.length) return null;
  return <section ref={contenedor} className="mt-5 [&>h4]:flex [&>h4]:items-center [&>h4]:gap-2 [&>h4]:text-xs [&>h4]:font-semibold [&>h4]:mb-3 [&>h4]:text-on-surface-variant" aria-label="Archivos adjuntos">
    <h4><Icon>attach_file</Icon>Adjuntos <span>{archivos.length}</span></h4>
    {!!imagenes.length && <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{imagenes.map((archivo, i) => <div data-imagen={archivo.id} className="overflow-hidden rounded-xl border border-outline-variant/25 bg-surface-container" key={archivo.id}>
      <button className="group relative h-32 w-full block overflow-hidden bg-surface-container-high [&_img]:size-full [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-150 motion-reduce:[&_img]:transition-none hover:[&_img]:scale-[1.03] motion-reduce:hover:[&_img]:scale-100" aria-label={`Ampliar ${archivo.nombre}`} onClick={() => abrir(i)}>
        {previews[archivo.id] ? <img src={previews[archivo.id]} alt={archivo.nombre} loading="lazy" decoding="async" /> : <span className="flex h-full items-center justify-center gap-1 text-[10px] text-on-surface-variant"><Icon>image</Icon>Vista previa</span>}
        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-white text-[10px] [&>span]:text-sm"><Icon>zoom_in</Icon>Ampliar</span>
      </button><div className="flex items-center gap-2 px-2 py-1.5 [&>span]:flex-1 [&>span]:truncate [&>span]:text-[10px] [&_button]:text-primary [&_button>span]:text-lg"><span title={archivo.nombre}>{archivo.nombre}</span><button type="button" onClick={() => onDownload(archivo)} aria-label={`Descargar ${archivo.nombre}`}><Icon>download</Icon></button></div>
    </div>)}</div>}
    {error && <p className="mt-2 text-xs text-error" role="status">{error}</p>}
    <div className="flex flex-wrap gap-2 mt-3 [&>button]:flex [&>button]:items-center [&>button]:gap-2 [&>button]:rounded-lg [&>button]:border [&>button]:border-outline-variant/30 [&>button]:px-3 [&>button]:py-2 [&>button]:text-xs [&>button]:break-all [&>button>span]:text-base">{archivos.filter(a => !esImagen(a)).map(archivo => <button key={archivo.id} onClick={() => onDownload(archivo)}><Icon>description</Icon>{archivo.nombre}<Icon>download</Icon></button>)}</div>
    <dialog ref={modal} className="fixed inset-0 m-auto w-[calc(100vw-1rem)] max-w-[1200px] max-h-[94dvh] overflow-y-auto rounded-2xl border border-outline-variant/30 bg-surface-container-low text-on-surface p-0 backdrop:bg-black/85 [&>header]:flex [&>header]:justify-between [&>header]:items-center [&>header]:gap-4 [&>header]:p-4 [&>header_strong]:block [&>header_strong]:text-xs [&>header_small]:block [&>header_small]:text-[10px] [&>header_small]:text-on-surface-variant [&>header>div:last-child]:flex [&>header>div:last-child]:gap-2 [&_button]:rounded-lg [&_button]:p-2 [&_button]:bg-surface-container-high" aria-label="Visor de imágenes del ticket" onCancel={() => setIndice(null)} onClick={e => { if (e.target === e.currentTarget) setIndice(null); }} onKeyDown={e => { if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); } }}>
      <header><div><strong>{actual?.nombre}</strong><small>{indice === null ? '' : `${indice + 1} de ${imagenes.length}`}</small></div><div><button type="button" onClick={() => actual && onDownload(actual)} aria-label="Descargar imagen"><Icon>download</Icon></button><button type="button" autoFocus onClick={() => setIndice(null)} aria-label="Cerrar visor"><Icon>close</Icon></button></div></header>
      <div className="relative flex min-h-44 justify-center items-center bg-[#020714] px-10 sm:px-12 py-4 [&>img]:max-h-[65dvh] [&>img]:max-w-full [&>img]:object-contain">
        {imagenes.length > 1 && <button type="button" className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 z-10" onClick={() => mover(-1)} aria-label="Imagen anterior"><Icon>chevron_left</Icon></button>}
        {actual && previews[actual.id] ? <img src={previews[actual.id]} alt={actual.nombre} /> : <span className="text-white text-sm">Cargando imagen…</span>}
        {imagenes.length > 1 && <button type="button" className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 z-10" onClick={() => mover(1)} aria-label="Imagen siguiente"><Icon>chevron_right</Icon></button>}
      </div>
      {imagenes.length > 1 && <nav className="flex flex-wrap justify-center gap-2 p-3 [&_button]:shrink-0 [&_button]:!p-1 [&_button[aria-current=true]]:ring-2 [&_button[aria-current=true]]:ring-primary [&_img]:w-14 [&_img]:h-11 [&_img]:object-cover [&_img]:rounded" aria-label="Seleccionar imagen">{imagenes.map((archivo, i) => <button type="button" key={archivo.id} aria-label={`Ver imagen ${i + 1}`} aria-current={indice === i ? 'true' : undefined} onClick={() => abrir(i)}>{previews[archivo.id] ? <img src={previews[archivo.id]} alt={archivo.nombre} loading="lazy" decoding="async" /> : <Icon>image</Icon>}</button>)}</nav>}
      <p className="pb-3 text-center text-[10px] text-on-surface-variant">Usa las flechas para recorrer las imágenes · Esc para cerrar</p>
    </dialog>
  </section>;
}
