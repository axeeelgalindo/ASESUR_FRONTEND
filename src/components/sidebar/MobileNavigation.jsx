"use client";
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { navigationForRole } from './navigation.mjs';

export default function MobileNavigation({ onClose }) {
  const { data: session } = useSession();
  const pathname = usePathname(), menu = useRef(null);
  const role = String(session?.user?.rol || session?.user?.role || session?.rol || 'USUARIO').toUpperCase();
  useEffect(() => {
    menu.current?.querySelector('button')?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const resize = event => { if (event.matches) onClose(); };
    desktop.addEventListener('change', resize);
    return () => desktop.removeEventListener('change', resize);
  }, [onClose]);
  function close() { onClose(); document.getElementById('mobile-navigation-toggle')?.focus(); }
  function keyboard(event) {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    if (event.key === 'Tab') {
      const items = [...menu.current.querySelectorAll('a[href],button:not([disabled])')];
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  }
  return <div className="lg:hidden">
    <button type="button" className="fixed inset-x-0 top-16 bottom-0 z-40 bg-black/50" tabIndex={-1} onClick={close} aria-label="Cerrar menú" />
    <section ref={menu} id="mobile-navigation" role="dialog" aria-modal="true" aria-label="Menú de navegación" onKeyDown={keyboard} className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-outline-variant/30 bg-surface p-4 shadow-xl">
      <div className="mb-3 flex items-center justify-between"><span className="text-sm font-bold">Menú</span><button type="button" onClick={close} aria-label="Cerrar menú" className="grid size-11 place-items-center rounded-xl hover:bg-surface-container"><span className="material-symbols-outlined">close</span></button></div>
      <nav aria-label="Navegación principal móvil" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {navigationForRole(role, session?.user?.ticketAccess).map(item => <Link key={item.href} href={item.href} onClick={close} aria-current={pathname === item.href || pathname.startsWith(item.href + '/') ? 'page' : undefined} className={`flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors motion-reduce:transition-none ${pathname === item.href || pathname.startsWith(item.href + '/') ? 'bg-surface-container-high text-secondary' : 'text-on-surface-variant hover:bg-surface-container'}`}><span className="material-symbols-outlined" aria-hidden="true">{item.icon}</span>{item.label}</Link>)}
      </nav>
      <div className="mt-4 flex min-w-0 items-center justify-between gap-3 border-t border-outline-variant/20 pt-4"><div className="min-w-0"><p className="truncate text-sm font-semibold">{session?.user?.name || session?.user?.nombre || session?.user?.email || 'Usuario'}</p><p className="text-xs text-on-surface-variant">{role}</p></div><button onClick={() => signOut({ callbackUrl: '/login' })} className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-surface-container px-3 text-xs"><span className="material-symbols-outlined">logout</span>Salir</button></div>
    </section>
  </div>;
}
