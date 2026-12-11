import React from 'react';

export function Pagination({ current, total, onPageChange }) {
  if (total <= 1) return null;
  // Ventana acotada: no crear un array con todas las páginas.
  const pages = [...new Set([1, current - 1, current, current + 1, total])].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
  return <nav aria-label="Paginación" className="mt-8 flex max-w-full flex-wrap items-center justify-center gap-2">
    <button type="button" aria-label="Página anterior" disabled={current === 1} onClick={() => onPageChange(current - 1)} className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-container-high text-on-surface-variant disabled:opacity-30"><span className="material-symbols-outlined">chevron_left</span></button>
    <span className="min-w-0 text-xs text-on-surface-variant sm:hidden">Página {current} de {total}</span>
    <div className="hidden items-center gap-1 sm:flex">{pages.map((p, i) => <React.Fragment key={p}>{i > 0 && p > pages[i - 1] + 1 && <span className="px-1 text-xs" aria-hidden="true">…</span>}<button type="button" aria-label={`Página ${p}`} aria-current={current === p ? 'page' : undefined} onClick={() => onPageChange(p)} className={`min-w-11 h-11 rounded-xl px-2 text-sm font-bold transition-colors motion-reduce:transition-none ${current === p ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'}`}>{p}</button></React.Fragment>)}</div>
    <button type="button" aria-label="Página siguiente" disabled={current === total} onClick={() => onPageChange(current + 1)} className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-container-high text-on-surface-variant disabled:opacity-30"><span className="material-symbols-outlined">chevron_right</span></button>
  </nav>;
}
