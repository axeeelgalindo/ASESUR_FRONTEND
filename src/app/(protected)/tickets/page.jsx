"use client";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import api, { apiGet, apiPost, apiPatch, apiPostForm } from "@/lib/api";

import Fade from "@mui/material/Fade";
import useMediaQuery from "@mui/material/useMediaQuery";
import TicketAttachments from "./TicketAttachments";

const statusClasses = {
  ABIERTO: "bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200",
  REVISION:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  CERRADO:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  ALTA: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
  MEDIA: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  BAJA: "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200",
};
const columnClasses = {
  ABIERTO:
    "border-sky-200/70 bg-sky-50/80 dark:border-sky-900/60 dark:bg-sky-950/20",
  REVISION:
    "border-amber-200/70 bg-amber-50/80 dark:border-amber-900/60 dark:bg-amber-950/20",
  CERRADO:
    "border-emerald-200/70 bg-emerald-50/80 dark:border-emerald-900/60 dark:bg-emerald-950/20",
};

const estados = {
  ABIERTO: "Abierto",
  REVISION: "Revisión",
  CERRADO: "Cerrado",
};
const prioridades = { BAJA: "Baja", MEDIA: "Media", ALTA: "Alta" };
const categorias = {
  ERROR: "Error del sistema",
  CONSULTA: "Consulta",
  MEJORA: "Solicitud de mejora",
  OTRO: "Otro",
};
const iconosEstado = {
  ABIERTO: "inbox",
  REVISION: "manage_search",
  CERRADO: "lock",
};
const descripcionesEstado = {
  ABIERTO: "Solicitudes nuevas por atender",
  REVISION: "En análisis por soporte",
  CERRADO: "Solicitudes finalizadas",
};
const formateadorFecha = new Intl.DateTimeFormat("es-CL", {
  dateStyle: "short",
  timeStyle: "short",
});
const numero = (t) => `TCK-${String(t.numero).padStart(4, "0")}`;
const fecha = (value) => formateadorFecha.format(new Date(value));
const eventoLegible = (contenido) =>
  contenido
    .replace(/EN_ATENCION/g, "En atención")
    .replace(/ESPERANDO_RESPUESTA/g, "Esperando respuesta")
    .replace(/ABIERTO/g, "Abierto")
    .replace(/RESUELTO/g, "Resuelto")
    .replace(/CERRADO/g, "Cerrado")
    .replace(/REVISION/g, "Revisión")
    .replace(/MEDIA/g, "Media")
    .replace(/ALTA/g, "Alta")
    .replace(/BAJA/g, "Baja");
const errorTexto = (e) =>
  e.response?.data?.message ||
  "No se pudo completar la operación. Intenta nuevamente.";
const Icon = ({ children }) => (
  <span className="material-symbols-outlined" aria-hidden="true">
    {children}
  </span>
);
function Badge({ value }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold [&>.material-symbols-outlined]:text-sm ${statusClasses[value] || ""}`}
    >
      <Icon>
        {iconosEstado[value] ||
          (value === "ALTA"
            ? "priority_high"
            : value === "MEDIA"
              ? "drag_handle"
              : "keyboard_arrow_down")}
      </Icon>
      {estados[value] || prioridades[value]}
    </span>
  );
}

export default function TicketsPage() {
  const reducirMovimiento = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [vistaGlobal, setVistaGlobal] = useState(false);
  const [tickets, setTickets] = useState([]),
    [esMaster, setMaster] = useState(false);
  const [seleccion, setSeleccion] = useState(null),
    [detalle, setDetalle] = useState(null);
  const [cargando, setCargando] = useState(true),
    [detalleCargando, setDetalleCargando] = useState(false);
  const [error, setError] = useState(""),
    [ocupado, setOcupado] = useState(false);
  const [busqueda, setBusqueda] = useState(""),
    [estado, setEstado] = useState(""),
    [prioridad, setPrioridad] = useState("");
  const [respuesta, setRespuesta] = useState(""),
    [interno, setInterno] = useState(false);
  const [tab, setTab] = useState("conversacion");
  const [estadoPendiente, setEstadoPendiente] = useState(null);
  const [nuevo, setNuevo] = useState(false),
    [form, setForm] = useState({
      asunto: "",
      descripcion: "",
      categoria: "ERROR",
    });
  const [archivoNuevo, setArchivoNuevo] = useState(null),
    [ticketCreado, setTicketCreado] = useState(null);
  const dialog = useRef(null),
    confirmacion = useRef(null),
    secuencia = useRef(0);
  const cargarLista = useCallback(async () => {
    const data = await apiGet("/tickets");
    setTickets(data.tickets);
    setMaster(data.esMaster);
    setVistaGlobal(data.vistaGlobal);
    return data.tickets;
  }, []);
  useEffect(() => {
    cargarLista()
      .then((lista) => {
        const id = new URLSearchParams(window.location.search).get("ticket");
        if (id && lista.some((t) => t.id === id)) setSeleccion(id);
      })
      .catch((e) => setError(errorTexto(e)))
      .finally(() => setCargando(false));
  }, [cargarLista]);
  const cargarDetalle = useCallback(async (id) => {
    const actual = ++secuencia.current;
    setDetalleCargando(true);
    setDetalle((prev) => (prev?.id === id ? prev : null));
    try {
      const data = await apiGet(`/tickets/${id}`);
      if (actual === secuencia.current) setDetalle(data);
    } catch (e) {
      if (actual === secuencia.current) setError(errorTexto(e));
    } finally {
      if (actual === secuencia.current) setDetalleCargando(false);
    }
  }, []);
  useEffect(() => {
    setRespuesta("");
    setInterno(false);
    if (seleccion) cargarDetalle(seleccion);
  }, [seleccion, cargarDetalle]);
  useEffect(() => {
    if (seleccion) window.scrollTo({ top: 0, behavior: "instant" });
  }, [seleccion]);
  useEffect(() => {
    if (nuevo) dialog.current?.showModal();
    else dialog.current?.close();
  }, [nuevo]);
  useEffect(() => {
    if (estadoPendiente) confirmacion.current?.showModal();
    else confirmacion.current?.close();
  }, [estadoPendiente]);

  async function actualizar(data) {
    setOcupado(true);
    setError("");
    try {
      const resultado = await apiPatch(`/tickets/${seleccion}`, data);
      setEstadoPendiente(null);
      await Promise.all([cargarLista(), cargarDetalle(seleccion)]);
      if (resultado.correoEnviado === false)
        setError(
          "El estado se actualizó, pero no se pudo enviar el correo al solicitante. El cambio ya está guardado.",
        );
    } catch (e) {
      setError(errorTexto(e));
    } finally {
      setOcupado(false);
    }
  }
  async function enviar(e) {
    e.preventDefault();
    setOcupado(true);
    setError("");
    try {
      const resultado = await apiPost(`/tickets/${seleccion}/mensajes`, {
        contenido: respuesta,
        interno,
      });
      setRespuesta("");
      await Promise.all([cargarLista(), cargarDetalle(seleccion)]);
      if (resultado.correoEnviado === false)
        setError(
          "La respuesta se guardó, pero no se pudo enviar el aviso por correo.",
        );
    } catch (e) {
      setError(errorTexto(e));
    } finally {
      setOcupado(false);
    }
  }
  async function subir(id, archivo) {
    if (archivo.size > 5 * 1024 * 1024)
      throw new Error("El archivo supera los 5 MB.");
    const data = new FormData();
    data.append("archivo", archivo);
    return apiPostForm(`/tickets/${id}/adjuntos`, data);
  }
  async function adjuntar(e) {
    const input = e.target,
      archivo = input.files?.[0];
    if (!archivo) return;
    setOcupado(true);
    setError("");
    try {
      const resultado = await subir(seleccion, archivo);
      await Promise.all([cargarLista(), cargarDetalle(seleccion)]);
      if (resultado.correoEnviado === false)
        setError(
          "El archivo se guardó, pero no se pudo enviar el aviso por correo a soporte.",
        );
    } catch (e) {
      setError(
        e.message === "El archivo supera los 5 MB." ? e.message : errorTexto(e),
      );
    } finally {
      setOcupado(false);
      input.value = "";
    }
  }
  async function descargar(archivo) {
    try {
      const res = await api.get(
        `/tickets/${seleccion}/adjuntos/${archivo.id}`,
        { responseType: "blob" },
      );
      const url = URL.createObjectURL(res.data),
        enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = archivo.nombre;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("No se pudo descargar el archivo.");
    }
  }
  async function crear(e) {
    e.preventDefault();
    setOcupado(true);
    setError("");
    try {
      const t = ticketCreado || (await apiPost("/tickets", form));
      setTicketCreado(t);
      if (archivoNuevo) await subir(t.id, archivoNuevo);
      setNuevo(false);
      setTicketCreado(null);
      setArchivoNuevo(null);
      setForm({ asunto: "", descripcion: "", categoria: "ERROR" });
      await cargarLista();
      setSeleccion(t.id);
      if (t.correoEnviado === false)
        setError(
          "Tu ticket fue creado, pero no se pudo enviar el aviso por correo. No necesitas crearlo nuevamente.",
        );
    } catch (e) {
      setError(
        ticketCreado
          ? "El ticket está creado. Reintenta adjuntar el archivo o continúa sin adjunto."
          : e.message === "El archivo supera los 5 MB."
            ? e.message
            : errorTexto(e),
      );
    } finally {
      setOcupado(false);
    }
  }
  async function cerrarNuevo() {
    if (ocupado) return;
    setNuevo(false);
    if (ticketCreado) {
      await cargarLista();
      setSeleccion(ticketCreado.id);
      setTicketCreado(null);
    }
    setArchivoNuevo(null);
  }
  const busquedaDiferida = useDeferredValue(busqueda);
  const visibles = useMemo(
    () =>
      tickets.filter(
        (t) =>
          (!estado || t.estado === estado) &&
          (!prioridad || t.prioridad === prioridad) &&
          `${numero(t)} ${t.asunto} ${t.solicitante.nombre || ""}`
            .toLowerCase()
            .includes(busquedaDiferida.toLowerCase()),
      ),
    [tickets, estado, prioridad, busquedaDiferida],
  );
  const columnas = useMemo(
    () =>
      Object.keys(estados).map((key) => ({
        key,
        tickets: visibles.filter((t) => t.estado === key),
      })),
    [visibles],
  );
  const [limiteColumna, setLimiteColumna] = useState({
    ABIERTO: 30,
    REVISION: 30,
    CERRADO: 30,
  });

  return (
    <div
      className={`mx-auto p-4 md:p-7 xl:p-9 min-h-screen bg-surface text-on-surface font-body text-sm leading-relaxed [&_button]:cursor-pointer [&_button:disabled]:cursor-not-allowed [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-primary [&_button:focus-visible]:outline-offset-4 [&_input]:accent-primary ${seleccion ? "[&_.ticket-list]:hidden [&_.ticket-filters]:hidden [&_.ticket-filter-summary]:hidden" : ""}`}
    >
      <header className="[&_h1]:font-headline [&_h1]:font-extrabold [&_h1]:text-3xl [&_h1]:tracking-tight [&_h1]:my-1 [&_p:last-child]:text-on-surface-variant [&_p:last-child]:text-sm ticket-header flex flex-wrap items-center justify-between gap-4 mb-7">
        <div>
          <p className="text-[10px] font-bold tracking-[.16em] uppercase text-primary">
            CENTRO DE AYUDA
          </p>
          <h1>Tickets</h1>
          <p>
            {esMaster
              ? "Gestiona las solicitudes de soporte de Asesur."
              : vistaGlobal ? "Consulta todas las solicitudes y responde las tuyas." : "Crea una solicitud y sigue sus respuestas en un solo lugar."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {esMaster && (
            <span className="rounded-full bg-surface-container-high px-3 py-1.5 text-xs text-on-surface-variant">
              Vista soporte
            </span>
          )}
          <button
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-on-primary hover:brightness-110"
            onClick={() => {
              setError("");
              setNuevo(true);
            }}
          >
            <Icon>add</Icon>Nuevo ticket
          </button>
        </div>
      </header>
      {error && (
        <div
          role="alert"
          className="mb-5 flex justify-between gap-3 rounded-xl bg-error-container text-on-error-container p-4 text-xs [&_button]:text-lg"
        >
          {error}
          <button onClick={() => setError("")} aria-label="Cerrar mensaje">
            ×
          </button>
        </div>
      )}
      <div className="ticket-filters flex flex-wrap gap-3 mb-6 [&>select]:rounded-xl [&>select]:border [&>select]:border-outline-variant/30 [&>select]:bg-surface-container-lowest [&>select]:p-3 [&>select]:text-xs [&>button]:rounded-xl [&>button]:border [&>button]:border-outline-variant/30 [&>button]:px-3 [&>button]:text-primary">
        <label className="flex min-w-0 w-full sm:w-auto sm:min-w-55 flex-1 items-center gap-2 rounded-xl border border-outline-variant/30 bg-surface-container-lowest px-3 text-on-surface-variant [&_input]:w-full [&_input]:bg-transparent [&_input]:py-3 [&_input]:outline-none">
          <Icon>search</Icon>
          <input
            aria-label="Buscar ticket"
            placeholder="Buscar por número, asunto o solicitante…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </label>
        <select
          aria-label="Filtrar por estado"
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {Object.entries(estados).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por prioridad"
          value={prioridad}
          onChange={(e) => setPrioridad(e.target.value)}
        >
          <option value="">Todas las prioridades</option>
          {Object.entries(prioridades).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <button
          aria-label="Actualizar tickets"
          onClick={() => cargarLista().catch((e) => setError(errorTexto(e)))}
        >
          <Icon>refresh</Icon>
        </button>
      </div>
      {(busqueda || estado || prioridad) && (
        <div className="ticket-filter-summary mb-4 flex items-center justify-between text-xs text-on-surface-variant [&_button]:flex [&_button]:items-center [&_button]:gap-1 [&_button]:text-primary">
          <span>
            {visibles.length}{" "}
            {visibles.length === 1 ? "resultado" : "resultados"} con los filtros
            actuales
          </span>
          <button
            onClick={() => {
              setBusqueda("");
              setEstado("");
              setPrioridad("");
            }}
          >
            Limpiar filtros <Icon>close</Icon>
          </button>
        </div>
      )}
      <div className={` ${seleccion ? "" : ""}`}>
        <section className="ticket-list" aria-label="Lista de tickets">
          <div className="mb-5 flex justify-between items-center [&_h2]:font-headline [&_h2]:font-bold [&_h2]:text-lg [&_p]:text-xs [&_p]:text-on-surface-variant [&>span]:text-xs [&>span]:rounded-full [&>span]:bg-surface-container-high [&>span]:px-3 [&>span]:py-1">
            <div>
              <h2>{esMaster ? "Tablero de soporte" : vistaGlobal ? "Todas las solicitudes" : "Mis solicitudes"}</h2>
              <p>Abre una tarjeta para ver su conversación y adjuntos</p>
            </div>
            <span>{visibles.length} tickets</span>
          </div>
          {cargando ? (
            <p className="col-span-full py-14 px-5 text-center text-on-surface-variant [&>span]:block [&>span]:text-4xl [&>span]:mb-3 [&_h3]:font-bold [&_p]:text-xs">
              Cargando tickets…
            </p>
          ) : visibles.length === 0 ? (
            <div className="col-span-full py-14 px-5 text-center text-on-surface-variant [&>span]:block [&>span]:text-4xl [&>span]:mb-3 [&_h3]:font-bold [&_p]:text-xs">
              <Icon>confirmation_number</Icon>
              <h3>No hay tickets</h3>
              <p>
                {tickets.length
                  ? "Prueba con otros filtros."
                  : "Cuando crees una solicitud, aparecerá aquí."}
              </p>
            </div>
          ) : (
            <Fade in timeout={reducirMovimiento ? 0 : 160}>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 items-start">
                {columnas
                  .filter((c) => !estado || c.key === estado)
                  .map((columna) => (
                    <section
                      key={columna.key}
                      className={`rounded-2xl border p-3 min-w-0 ${columnClasses[columna.key]}`}
                      aria-label={`Tickets: ${estados[columna.key]}`}
                    >
                      <header className="flex items-start gap-3 px-2 py-3 mb-2 [&>span:first-child]:text-primary [&_h3]:font-headline [&_h3]:text-lg [&_h3]:font-bold [&_p]:text-[11px] [&_p]:text-on-surface-variant [&>span:last-child]:ml-auto [&>span:last-child]:rounded-full [&>span:last-child]:bg-surface-container-lowest [&>span:last-child]:px-2.5 [&>span:last-child]:text-xs [&>span:last-child]:font-bold">
                        <Icon>{iconosEstado[columna.key]}</Icon>
                        <div>
                          <h3>{estados[columna.key]}</h3>
                          <p>{descripcionesEstado[columna.key]}</p>
                        </div>
                        <span>{columna.tickets.length}</span>
                      </header>
                      <div className="flex flex-col gap-3">
                        {columna.tickets
                          .slice(0, limiteColumna[columna.key])
                          .map((t) => (
                            <button
                              key={t.id}
                              disabled={ocupado}
                              className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest w-full p-5 text-left shadow-sm transition-[transform,box-shadow,border-color] duration-150 motion-reduce:transition-none hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 hover:shadow-md hover:border-primary/50 [content-visibility:auto] [contain-intrinsic-size:auto_245px] [&>strong]:block [&>strong]:text-base [&>strong]:leading-snug [&>strong]:mt-2 [&>strong]:mb-4 [&>strong]:font-bold [&>strong]:wrap-break-word [&>footer]:mt-4 [&>footer]:pt-3 [&>footer]:border-t [&>footer]:border-outline-variant/20 [&>footer]:flex [&>footer]:justify-between [&>footer]:gap-2 [&>footer]:text-[11px] [&>footer]:text-on-surface-variant [&>footer>span]:flex [&>footer>span]:items-center [&>footer>span]:gap-1 [&>footer_.material-symbols-outlined]:text-base [&>time]:block [&>time]:text-[10px] [&>time]:text-on-surface-variant [&>time]:mt-2"
                              onClick={() => {
                                setTab("conversacion");
                                setSeleccion(t.id);
                              }}
                            >
                              <div className="flex items-center justify-between gap-3 [&>small]:font-semibold [&>small]:text-xs [&>small]:text-primary [&>span]:text-base [&>span]:text-on-surface-variant">
                                <small>{numero(t)}</small>
                                <Icon>north_east</Icon>
                              </div>
                              <strong>{t.asunto}</strong>
                              <div className="flex items-center gap-2.5 mb-4 [&_b]:block [&_b]:text-xs [&_b]:font-semibold [&_small]:text-[10px] [&_small]:text-on-surface-variant">
                                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-container text-primary text-xs font-bold">
                                  {(t.solicitante.nombre || t.solicitante.email)
                                    .slice(0, 1)
                                    .toUpperCase()}
                                </span>
                                <span>
                                  <b>
                                    {t.solicitante.nombre ||
                                      t.solicitante.email}
                                  </b>
                                  <small>Solicitante</small>
                                </span>
                              </div>
                              <Badge value={t.prioridad} />
                              <footer>
                                <span>
                                  <Icon>chat_bubble</Icon>
                                  {t._count?.mensajes || 0} respuestas
                                </span>
                                <span>
                                  <Icon>attach_file</Icon>
                                  {t._count?.adjuntos || 0} adjuntos
                                </span>
                              </footer>
                              <time>{fecha(t.actualizadoEn)}</time>
                            </button>
                          ))}
                        {!columna.tickets.length && (
                          <div className="flex min-h-36 flex-col items-center justify-center gap-2 text-xs text-on-surface-variant [&>span]:text-3xl opacity-70">
                            <Icon>
                              {columna.key === "CERRADO" ? "task_alt" : "inbox"}
                            </Icon>
                            <p>Sin tickets en este estado</p>
                          </div>
                        )}
                        {columna.tickets.length >
                          limiteColumna[columna.key] && (
                          <button
                            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-semibold transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed text-primary text-xs border border-primary/25 bg-surface-container-lowest"
                            onClick={() =>
                              setLimiteColumna((prev) => ({
                                ...prev,
                                [columna.key]: prev[columna.key] + 30,
                              }))
                            }
                          >
                            Mostrar 30 más<Icon>expand_more</Icon>
                          </button>
                        )}
                      </div>
                    </section>
                  ))}
              </div>
            </Fade>
          )}
        </section>
        {seleccion && (
          <Fade in key={seleccion} timeout={reducirMovimiento ? 0 : 160}>
            <section
              className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_310px] gap-5 items-start"
              aria-label="Detalle del ticket"
              aria-busy={detalleCargando}
            >
              <button
                className="col-span-full justify-self-start flex gap-2 items-center text-xs font-semibold text-primary"
                disabled={ocupado}
                onClick={() => {
                  secuencia.current++;
                  setSeleccion(null);
                  setDetalle(null);
                }}
              >
                <Icon>arrow_back</Icon>Volver a la lista
              </button>
              {detalleCargando && !detalle ? (
                <p className="col-span-full py-14 px-5 text-center text-on-surface-variant [&>span]:block [&>span]:text-4xl [&>span]:mb-3 [&_h3]:font-bold [&_p]:text-xs">
                  Cargando conversación…
                </p>
              ) : (
                detalle && (
                  <>
                    <div className="col-span-full flex flex-wrap items-center justify-between gap-5 pb-3 [&_h2]:font-headline [&_h2]:text-2xl [&_h2]:md:text-3xl [&_h2]:font-extrabold [&_h2]:leading-tight [&_h2]:tracking-tight [&_h2]:mt-2 [&_h2]:mb-3 [&_h2]:wrap-break-word [&_p]:inline-block [&_p]:text-xs [&_p]:text-on-surface-variant [&_p]:mr-4">
                      <div>
                        <span className="text-[10px] font-bold tracking-[.16em] uppercase text-primary">
                          {numero(detalle)}
                        </span>
                        <h2>{detalle.asunto}</h2>
                        <p>
                          {categorias[detalle.categoria]} ·{" "}
                          {fecha(detalle.creadoEn)}
                        </p>
                        <p>
                          Solicitante:{" "}
                          {detalle.solicitante.nombre ||
                            detalle.solicitante.email}
                        </p>
                      </div>
                      <ol
                        className="flex shrink-0 items-start w-full sm:w-70 [&>li]:relative [&>li]:flex-1 [&>li]:flex [&>li]:flex-col [&>li]:items-center [&>li]:gap-2 [&>li]:text-on-surface-variant [&>li>span]:relative [&>li>span]:z-10 [&>li>span]:grid [&>li>span]:place-items-center [&>li>span]:size-9 [&>li>span]:rounded-full [&>li>span]:bg-surface-container-high [&>li>span>.material-symbols-outlined]:text-lg [&>li>strong]:text-[11px] [&>li:not(:last-child)]:after:absolute [&>li:not(:last-child)]:after:top-4 [&>li:not(:last-child)]:after:left-1/2 [&>li:not(:last-child)]:after:w-full [&>li:not(:last-child)]:after:h-0.5 [&>li:not(:last-child)]:after:bg-outline-variant/50"
                        aria-label="Estado del ticket"
                      >
                        {Object.entries(estados).map(([key, label], index) => (
                          <li
                            key={key}
                            aria-current={
                              key === detalle.estado ? "step" : undefined
                            }
                            className={
                              index <=
                              Object.keys(estados).indexOf(detalle.estado)
                                ? "[&>span]:bg-primary! [&>span]:text-on-primary! [&>strong]:text-primary"
                                : ""
                            }
                          >
                            <span>
                              <Icon>
                                {index <
                                Object.keys(estados).indexOf(detalle.estado)
                                  ? "check"
                                  : iconosEstado[key]}
                              </Icon>
                            </span>
                            <strong>{label}</strong>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <aside className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 flex flex-col gap-5 [&>label]:flex [&>label]:flex-col [&>label]:gap-2 [&>label]:text-xs [&>label]:font-semibold xl:col-start-2 xl:row-start-3 xl:row-span-2 xl:sticky xl:top-28">
                      <div className="flex items-center gap-2 pb-4 border-b border-outline-variant/20 [&_h3]:font-bold [&_h3]:text-sm [&>span]:text-primary">
                        <Icon>tune</Icon>
                        <h3>Detalles del ticket</h3>
                      </div>
                      <div className="flex items-center gap-3 [&_small]:block [&_small]:text-[10px] [&_small]:text-on-surface-variant [&_strong]:block [&_strong]:text-xs [&_strong]:wrap-break-word">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-container text-primary text-xs font-bold">
                          {(
                            detalle.solicitante.nombre ||
                            detalle.solicitante.email
                          )
                            .slice(0, 1)
                            .toUpperCase()}
                        </span>
                        <div>
                          <small>Solicitado por</small>
                          <strong>
                            {detalle.solicitante.nombre ||
                              detalle.solicitante.email}
                          </strong>
                        </div>
                      </div>
                      <p className="text-xs leading-loose text-on-surface-variant pb-4 border-b border-outline-variant/20">
                        {categorias[detalle.categoria]}
                        <br />
                        Creado el {fecha(detalle.creadoEn)}
                      </p>
                      {esMaster ? (
                        <>
                          <label>
                            Estado
                            <select
                              className="w-full rounded-xl border border-outline-variant/40 bg-surface-container-low text-on-surface px-3 py-2.5 text-sm focus:outline-2 focus:outline-primary"
                              disabled={ocupado}
                              value={detalle.estado}
                              onChange={(e) => {
                                if (e.target.value !== detalle.estado) {
                                  setError("");
                                  setEstadoPendiente(e.target.value);
                                }
                              }}
                            >
                              {Object.entries(estados).map(([v, l]) => (
                                <option key={v} value={v}>
                                  {l}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Prioridad
                            <select
                              className="w-full rounded-xl border border-outline-variant/40 bg-surface-container-low text-on-surface px-3 py-2.5 text-sm focus:outline-2 focus:outline-primary"
                              disabled={ocupado}
                              value={detalle.prioridad}
                              onChange={(e) =>
                                actualizar({ prioridad: e.target.value })
                              }
                            >
                              {Object.entries(prioridades).map(([v, l]) => (
                                <option key={v} value={v}>
                                  {l}
                                </option>
                              ))}
                            </select>
                          </label>
                          {detalle.estado !== "CERRADO" && (
                            <button
                              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed w-full bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-900/35 dark:text-emerald-200 dark:border-emerald-800"
                              disabled={ocupado}
                              onClick={() => {
                                setError("");
                                setEstadoPendiente("CERRADO");
                              }}
                            >
                              <Icon>check</Icon>Cerrar ticket
                            </button>
                          )}
                        </>
                      ) : (
                        <>
                          <Badge value={detalle.estado} />
                          <Badge value={detalle.prioridad} />
                        </>
                      )}
                      <p className="flex items-start gap-2 text-[10px] text-on-surface-variant [&>span]:text-base">
                        <Icon>info</Icon>
                        {esMaster
                          ? "Los cambios de estado requieren confirmación y se notifican por correo."
                          : "El equipo de soporte gestiona esta solicitud."}
                      </p>
                    </aside>
                    <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest min-w-0 p-5 md:p-7 xl:col-start-1 xl:row-start-3">
                      <section className="mb-6 pb-6 border-b border-outline-variant/25 [&>h3]:flex [&>h3]:items-center [&>h3]:gap-2 [&>h3]:font-semibold [&>h3]:text-xs [&>h3]:text-on-surface-variant [&>h3>span]:text-lg">
                        <h3>
                          <Icon>description</Icon>Solicitud original
                        </h3>
                        <div className="mt-3 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word">
                          {detalle.descripcion}
                        </div>
                        <TicketAttachments
                          key={detalle.id}
                          ticketId={detalle.id}
                          archivos={detalle.adjuntos}
                          onDownload={descargar}
                        />
                      </section>
                      <div
                        className="flex gap-5 mb-5 border-b border-outline-variant/30 [&>button]:flex [&>button]:gap-2 [&>button]:items-center [&>button]:pb-3 [&>button]:text-xs [&>button]:font-semibold [&>button]:text-on-surface-variant [&>button]:border-b-2 [&>button]:border-transparent [&>button[aria-selected=true]]:border-primary [&>button[aria-selected=true]]:text-primary [&>button>span]:text-lg [&>button>span:last-child:not(.material-symbols-outlined)]:text-[10px]"
                        role="tablist"
                        aria-label="Contenido del ticket"
                      >
                        <button
                          role="tab"
                          id="tab-conversacion"
                          aria-controls="ticket-contenido"
                          aria-selected={tab === "conversacion"}
                          onClick={() => setTab("conversacion")}
                        >
                          <Icon>forum</Icon>Conversación{" "}
                          <span>
                            {
                              detalle.mensajes.filter(
                                (m) => m.tipo !== "EVENTO",
                              ).length
                            }
                          </span>
                        </button>
                        <button
                          role="tab"
                          id="tab-historial"
                          aria-controls="ticket-contenido"
                          aria-selected={tab === "historial"}
                          onClick={() => setTab("historial")}
                        >
                          <Icon>history</Icon>Historial de actividad
                        </button>
                      </div>
                      <div
                        id="ticket-contenido"
                        role="tabpanel"
                        aria-labelledby={
                          tab === "conversacion"
                            ? "tab-conversacion"
                            : "tab-historial"
                        }
                        className="flex flex-col gap-4"
                      >
                        {detalle.mensajes
                          .filter((m) =>
                            tab === "historial"
                              ? m.tipo === "EVENTO"
                              : m.tipo !== "EVENTO",
                          )
                          .map((m) =>
                            m.tipo === "EVENTO" ? (
                              <p
                                key={m.id}
                                className="flex items-start gap-3 rounded-xl bg-surface-container p-3 text-xs text-on-surface-variant [&_small]:block [&_small]:text-[10px] [&_small]:mt-1"
                              >
                                <Icon>history</Icon>
                                <span>
                                  {eventoLegible(m.contenido)}
                                  <small>{fecha(m.creadoEn)}</small>
                                </span>
                              </p>
                            ) : (
                              <article
                                key={m.id}
                                className={`rounded-xl border border-outline-variant/20 bg-surface-container-low p-4 [&>header]:flex [&>header]:items-center [&>header]:gap-2.5 [&>header>strong]:text-xs [&_strong>small]:block [&_strong>small]:text-[10px] [&_strong>small]:font-normal [&_strong>small]:text-on-surface-variant [&_time]:ml-auto [&_time]:text-[10px] [&_time]:text-on-surface-variant [&>p]:mt-3 [&>p]:text-sm [&>p]:leading-relaxed [&>p]:whitespace-pre-wrap [&>p]:wrap-break-word ${m.autor.id === detalle.solicitanteId ? "" : "border-l-3 border-l-primary bg-sky-50/50 dark:bg-sky-950/20"} ${m.interno ? "border-dashed [&>small]:text-primary [&>small]:text-xs" : ""}`}
                              >
                                <header>
                                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-container text-primary text-xs font-bold">
                                    {(m.autor.nombre || m.autor.email)
                                      .slice(0, 1)
                                      .toUpperCase()}
                                  </span>
                                  <strong>
                                    {m.autor.nombre || m.autor.email}
                                    <small>
                                      {m.autor.id === detalle.solicitanteId
                                        ? "Solicitante"
                                        : "Soporte"}
                                    </small>
                                  </strong>
                                  <time>{fecha(m.creadoEn)}</time>
                                </header>
                                {m.interno && (
                                  <small>Nota interna · Solo soporte</small>
                                )}
                                <p>{m.contenido}</p>
                              </article>
                            ),
                          )}
                        {tab === "conversacion" &&
                          !detalle.mensajes.some(
                            (m) => m.tipo !== "EVENTO",
                          ) && (
                            <div className="col-span-full py-14 px-5 text-center text-on-surface-variant [&>span]:block [&>span]:text-4xl [&>span]:mb-3 [&_h3]:font-bold [&_p]:text-xs">
                              <Icon>forum</Icon>
                              <h3>Aún no hay respuestas</h3>
                              <p>Escribe abajo para iniciar la conversación.</p>
                            </div>
                          )}
                      </div>
                    </div>
                    {!detalle.puedeResponder ? (
                      <p className="p-4 text-on-surface-variant">Solo lectura. Esta solicitud pertenece a otro usuario.</p>
                    ) : detalle.estado !== "CERRADO" ? (
                      <form
                        onSubmit={enviar}
                        className={`rounded-2xl border border-outline-variant/30 bg-surface-container-lowest min-w-0 flex flex-col gap-4 p-5 md:p-6 xl:col-start-1 xl:row-start-4 [&_textarea]:w-full [&_textarea]:rounded-xl [&_textarea]:border [&_textarea]:border-outline-variant/30 [&_textarea]:bg-surface-container-low [&_textarea]:p-4 [&_textarea]:text-sm [&_textarea]:min-h-28 [&_textarea]:max-h-80 [&_textarea]:resize-y ${interno ? "border-primary/60" : ""}`}
                      >
                        <div className="flex flex-wrap justify-between gap-2 [&_label]:font-bold [&_label]:text-sm [&_span]:text-[10px] [&_span]:text-on-surface-variant">
                          <label htmlFor="ticket-respuesta">
                            {interno ? "Nota interna" : "Responder al ticket"}
                          </label>
                          <span>
                            {interno
                              ? "Visible solo para soporte"
                              : "Visible para el solicitante y soporte"}
                          </span>
                        </div>
                        <textarea
                          id="ticket-respuesta"
                          required
                          maxLength={10000}
                          value={respuesta}
                          onChange={(e) => setRespuesta(e.target.value)}
                          placeholder={
                            interno
                              ? "Escribe una nota privada para el seguimiento…"
                              : "Escribe tu respuesta aquí…"
                          }
                          disabled={ocupado}
                        />
                        <div className="flex flex-wrap items-center gap-4 [&>button:last-child]:ml-auto">
                          <label
                            className="relative flex items-center gap-1 text-xs text-primary cursor-pointer [&_input]:absolute [&_input]:inset-0 [&_input]:opacity-0 [&_input]:w-full"
                            title="PNG, JPG, WebP, PDF o TXT; máximo 5 MB"
                          >
                            <Icon>attach_file</Icon>
                            <span>Adjuntar archivo</span>
                            <input
                              type="file"
                              accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"
                              disabled={ocupado}
                              onChange={adjuntar}
                            />
                          </label>
                          {esMaster && (
                            <label className="flex items-center gap-1.5 text-[11px] text-on-surface-variant [&>span]:text-base">
                              <input
                                type="checkbox"
                                checked={interno}
                                onChange={(e) => setInterno(e.target.checked)}
                                disabled={ocupado}
                              />
                              <Icon>visibility_off</Icon>Nota interna
                            </label>
                          )}
                          <button
                            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-on-primary hover:brightness-110"
                            disabled={ocupado || !respuesta.trim()}
                          >
                            <Icon>send</Icon>
                            {ocupado
                              ? "Guardando…"
                              : interno
                                ? "Guardar nota"
                                : "Enviar respuesta"}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <section className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest p-5 flex flex-wrap items-start gap-4 xl:col-start-1 xl:row-start-4 [&_h3]:font-bold [&_p]:text-xs [&_p]:text-on-surface-variant [&_small]:text-[10px] [&_small]:text-on-surface-variant [&>button]:ml-auto">
                        <div className="grid size-11 place-items-center rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
                          <Icon>{"lock"}</Icon>
                        </div>
                        <div>
                          <h3>Ticket {"cerrado"}</h3>
                          <p>
                            La conversación está en modo lectura. No se pueden
                            enviar respuestas ni adjuntar archivos.
                          </p>
                          <small>
                            {esMaster
                              ? "Para continuar, reabre el ticket desde el botón de abajo."
                              : "Solo el soporte puede reabrir el ticket si necesitas continuar."}
                          </small>
                        </div>
                        {esMaster && (
                          <button
                            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-on-primary hover:brightness-110"
                            disabled={ocupado}
                            onClick={() => {
                              setError("");
                              setEstadoPendiente("REVISION");
                            }}
                          >
                            <Icon>lock_open</Icon>Reabrir ticket
                          </button>
                        )}
                      </section>
                    )}
                  </>
                )
              )}
            </section>
          </Fade>
        )}
      </div>
      <dialog
        ref={confirmacion}
        className={`fixed inset-0 m-auto w-[calc(100%-1rem)] max-h-[94dvh] overflow-y-auto rounded-2xl border border-outline-variant/30 bg-surface-container-lowest text-on-surface p-6 shadow-2xl backdrop:bg-black/65 [&_header]:flex [&_header]:items-center [&_header]:justify-between [&_h2]:text-xl [&_h2]:font-bold [&_header>button]:text-2xl [&_form>p]:text-xs [&_form>p]:text-on-surface-variant [&_form>p]:mt-3 [&_form>p]:mb-5 [&_form>label]:flex [&_form>label]:flex-col [&_form>label]:gap-2 [&_form>label]:my-4 [&_form>label]:text-xs [&_form>label]:font-semibold [&_input]:rounded-xl [&_input]:border [&_input]:border-outline-variant/30 [&_input]:bg-surface-container [&_input]:p-3 [&_select]:rounded-xl [&_select]:bg-surface-container [&_select]:p-3 [&_textarea]:rounded-xl [&_textarea]:bg-surface-container [&_textarea]:p-3 [&_footer]:flex [&_footer]:justify-end [&_footer]:gap-3 [&_footer]:mt-6 [&_footer>button:not(:last-child)]:px-4 [&_footer>button:not(:last-child)]:text-xs max-w-122.5 [&>p]:text-xs [&>p]:text-on-surface-variant [&>p]:mt-3`}
        aria-labelledby="confirmar-estado-titulo"
        onCancel={(e) => {
          e.preventDefault();
          if (!ocupado) setEstadoPendiente(null);
        }}
      >
        <div className="mb-4 grid size-12 place-items-center rounded-full bg-primary-container text-primary">
          <Icon>{iconosEstado[estadoPendiente] || "swap_horiz"}</Icon>
        </div>
        <h2 id="confirmar-estado-titulo">¿Cambiar el estado del ticket?</h2>
        <p>
          Revisa el cambio antes de confirmar. Quedará registrado en el
          historial.
        </p>
        <div className="flex flex-wrap gap-3 items-center py-5">
          <Badge value={detalle?.estado} />
          <Icon>arrow_forward</Icon>
          <Badge value={estadoPendiente} />
        </div>
        <div className="flex items-start gap-3 rounded-xl bg-surface-container p-4 text-xs text-on-surface-variant [&>span]:text-primary">
          <Icon>{estadoPendiente === "CERRADO" ? "lock" : "info"}</Icon>
          <p>
            {estadoPendiente === "CERRADO"
              ? "Se bloquearán las respuestas, notas internas y nuevos adjuntos para todos. Solo el soporte podrá reabrir el ticket."
              : detalle?.estado === "CERRADO"
                ? "Se reabrirá el ticket y se habilitarán nuevamente las respuestas y los adjuntos."
                : "El ticket seguirá disponible para responder y adjuntar archivos."}
          </p>
        </div>
        {error && (
          <p
            className="mb-5 flex justify-between gap-3 rounded-xl bg-error-container text-on-error-container p-4 text-xs [&_button]:text-lg"
            role="alert"
          >
            {error}
          </p>
        )}
        <footer>
          <button
            type="button"
            disabled={ocupado}
            onClick={() => setEstadoPendiente(null)}
          >
            Cancelar
          </button>
          <button
            className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-on-primary hover:brightness-110"
            disabled={ocupado || !estadoPendiente}
            onClick={() =>
              actualizar({
                estado: estadoPendiente,
                estadoAnterior: detalle.estado,
              })
            }
          >
            <Icon>check</Icon>
            {ocupado ? "Guardando…" : "Confirmar cambio"}
          </button>
        </footer>
      </dialog>
      <dialog
        ref={dialog}
        className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-xl max-h-[94dvh] overflow-y-auto rounded-2xl border border-outline-variant/30 bg-surface-container-lowest text-on-surface p-6 shadow-2xl backdrop:bg-black/65 [&_header]:flex [&_header]:items-center [&_header]:justify-between [&_h2]:text-xl [&_h2]:font-bold [&_header>button]:text-2xl [&_form>p]:text-xs [&_form>p]:text-on-surface-variant [&_form>p]:mt-3 [&_form>p]:mb-5 [&_form>label]:flex [&_form>label]:flex-col [&_form>label]:gap-2 [&_form>label]:my-4 [&_form>label]:text-xs [&_form>label]:font-semibold [&_input]:rounded-xl [&_input]:border [&_input]:border-outline-variant/30 [&_input]:bg-surface-container [&_input]:p-3 [&_select]:rounded-xl [&_select]:bg-surface-container [&_select]:p-3 [&_textarea]:rounded-xl [&_textarea]:bg-surface-container [&_textarea]:p-3 [&_footer]:flex [&_footer]:justify-end [&_footer]:gap-3 [&_footer]:mt-6 [&_footer>button:not(:last-child)]:px-4 [&_footer>button:not(:last-child)]:text-xs"
        onCancel={(e) => {
          e.preventDefault();
          cerrarNuevo();
        }}
      >
        <form onSubmit={crear}>
          <header>
            <h2>Nuevo ticket</h2>
            <button
              type="button"
              disabled={ocupado}
              onClick={cerrarNuevo}
              aria-label="Cerrar formulario"
            >
              ×
            </button>
          </header>
          <p>Cuéntanos qué ocurrió. El soporte atenderá tu solicitud.</p>
          {error && (
            <p
              role="alert"
              className="mb-5 flex justify-between gap-3 rounded-xl bg-error-container text-on-error-container p-4 text-xs [&_button]:text-lg"
            >
              {error}
            </p>
          )}
          <label>
            Asunto
            <input
              required
              maxLength={160}
              value={form.asunto}
              disabled={ocupado || !!ticketCreado}
              onChange={(e) => setForm({ ...form, asunto: e.target.value })}
              placeholder="Ej.: No puedo descargar un informe"
            />
          </label>
          <label>
            Categoría
            <select
              value={form.categoria}
              disabled={ocupado || !!ticketCreado}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            >
              {Object.entries(categorias).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            Descripción
            <textarea
              required
              maxLength={10000}
              rows={5}
              value={form.descripcion}
              disabled={ocupado || !!ticketCreado}
              onChange={(e) =>
                setForm({ ...form, descripcion: e.target.value })
              }
              placeholder="Describe el problema y los pasos para reproducirlo."
            />
          </label>
          <label>
            Adjunto opcional · Máximo 5 MB
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"
              disabled={ocupado}
              onChange={(e) => setArchivoNuevo(e.target.files?.[0] || null)}
            />
          </label>
          <footer>
            <button type="button" disabled={ocupado} onClick={cerrarNuevo}>
              {ticketCreado ? "Continuar sin adjunto" : "Cancelar"}
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-on-primary hover:brightness-110"
              disabled={ocupado}
            >
              {ocupado
                ? "Guardando…"
                : ticketCreado
                  ? "Reintentar adjunto"
                  : "Crear ticket"}
            </button>
          </footer>
        </form>
      </dialog>
    </div>
  );
}
