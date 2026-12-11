"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Sidebar from "@/components/sidebar/Sidebar";
import TopBar from "@/components/sidebar/TopBar";

export default function ProtectedLayout({ children }) {
  const { status } = useSession();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-on-surface-variant font-headline font-bold animate-pulse text-sm tracking-widest uppercase">
            Iniciando sesión...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
      {/* Sidebar fijo */}
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      {/* Área derecha: deja espacio al sidebar */}
      <div
        className={`min-w-0 w-full transition-[padding] duration-200 motion-reduce:transition-none ${isCollapsed ? "lg:pl-20" : "lg:pl-64"}`}
      >
        {/* Layout columna con TopBar sticky y contenido con scroll */}
        <div className="flex flex-col">
          <div className="sticky top-0 z-40">
            <TopBar mobileOpen={mobileOpen} onToggleMobile={() => setMobileOpen(value => !value)} onCloseMobile={() => setMobileOpen(false)} />
          </div>

          {/* SOLO aquí se hace scroll */}
          <main className="min-w-0 w-full max-w-full flex-1 [overflow-wrap:anywhere] [&_.grid>*]:min-w-0 [&_input]:min-w-0 [&_select]:min-w-0 [&_textarea]:min-w-0 [&_img]:max-w-full [&_canvas]:max-w-full">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
