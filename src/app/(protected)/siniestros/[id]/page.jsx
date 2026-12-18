"use client";
import { asignacionToast, errorEncargadoToast, inspeccionToast } from "@/lib/presupuestoToasts.mjs";
import { useToast } from "@/components/ui/Toast";
import PhotoSectorComments from "@/components/PhotoSectorComments";
import CaseInspector from "@/components/CaseInspector";
import ChangeAdvisor from "@/components/ChangeAdvisor";
import MasterCaseControls from "@/components/MasterCaseControls";
import { caseRole, puedeRecibirPresupuesto } from "@/lib/casePermissions";

import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import api, { apiGet, apiPost, apiPostForm, apiPatch, apiPatchForm, apiPutForm, apiDel, fileUrl } from "@/lib/api";
import comunasData from "@/lib/comunas.json";

import { Pill } from "@/components/ui/Pill";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Section } from "@/components/ui/Section";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { Switch } from "@/components/ui/Switch";

const TipoCasoLabel = {
    HIPOTECARIO_A: "Hipotecario (A)",
    POLIZA_PARTICULAR_B: "Póliza Particular (B)",
};

const TipoDocumentoLabel = {
    DENUNCIA_SINIESTRO_CORREO: "Correo denuncia siniestro (respaldo)",
    ASIGNACION_FORMAL_CORREO: "Correo asignación formal liquidador",
    POLIZA: "Póliza (opcional)",
    INSPECCION_ASESUR: "Ficha de preinspección ASESUR",
    ACTA_INSPECCION: "Acta inspección",
    FOTOS_VIDEOS: "Fotos y/o videos",
    MANDATO_ASESORIA_NOTARIAL: "Mandato asesoría notarial",
    CONTRATO_ASESORIA: "Contrato asesoría",
    PRESUPUESTO_EXCEL: "Presupuesto (Excel)",
    PROPUESTA_LIQUIDADOR: "Propuesta liquidador",
    INFORME_FINAL: "Informe final",
    ENVIO_INFORMACION_LIQUIDADOR: "Envío antecedentes liquidador (respaldo)",
    RESPALDO_PAGO_HONORARIOS: "Respaldo pago honorarios",
    BOLETA: "Boleta",
    CERT_DOMINIO_VIGENTE: "Certificado Dominio Vigente (Solo B)",
    CERT_HIPOTECAS_Y_GRAVAMENES: "Certificado Hipotecas y Gravámenes (Solo B)",
    RECEPCION_MUNICIPAL: "Recepción Municipal (Solo B)",
    OTRO: "Otro",
};

const EstadoGestionLabel = {
    PENDIENTE: "Pendiente",
    EN_PROGRESO: "En progreso",
    COMPLETADA: "Completada",
    BLOQUEADA: "Bloqueada",
    CANCELADA: "Cancelada",
};

const EstadoSiniestroLabel = {
    ABIERTO: "Abierto",
    EN_REVISION: "En revisión",
    PENDIENTE_AUTORIZACION: "Pendiente autorización",
    AUTORIZADO: "Autorizado",
    RECHAZADO: "Rechazado",
    EN_CURSO: "En curso (Siniestro)",
    CERRADO: "Cerrado",
    INSPECCION: "Liquidación - Inspección",
    PRESUPUESTO: "Liquidación - Presupuesto",
    ENVIO_INFORMACION: "Liquidación - Envío de Información",
    RECEPCION_PROPUESTA: "Liquidación - Propuesta Liquidador",
    APROBADA: "Propuesta Aprobada",
    DESCONFORME: "Propuesta Desconforme",
    RECHAZADO_LIQ: "Caso rechazado",
    INFORME_FINAL: "Liquidación - Informe final",
    IMPUGNACION: "Liquidación - Impugnación",
    COBRANZA: "Cobranza",
    FACTURACION: "Facturación",
    DEMANDA: "Modo Demanda",
    DESISTIMIENTO: "Desistido",
    EN_JUICIO: "En Juicio",
    JUICIO_GANADO: "Juicio Ganado (Fin)",
    JUICIO_PERDIDO: "Juicio Perdido (Fin)",
};

const TipoGestionLabel = {
    INSPECCION: "Acta inspección",
    PRESUPUESTO: "Presupuesto",
    DESPACHO_ANTECEDENTES_LIQUIDADOR: "Despacho antecedentes al liquidador",
    RECEPCION_PROPUESTA: "Recepción propuesta",
    INFORME_FINAL: "Informe final",
    IMPUGNACION: "Impugnación",
    CIERRE: "Cierre",
    DESPACHO_BOLETA_INFORME_CLIENTE: "Despacho boleta/informe al cliente",
    PERSONALIZADA: "Personalizada",
};

const EstadoFacturacionLabel = {
    PENDIENTE: "Pendiente",
    PAGADO: "Pagado",
    ENVIADO_CLIENTE: "Enviado a cliente",
};

const ParteCasaLabel = {
    FACHADA: "Fachada y registro",
    LIVING_COMEDOR: "Living / Comedor",
    COCINA: "Cocina",
    DORMITORIO_PRINCIPAL: "Dormitorio Principal",
    DORMITORIO_SECUNDARIO: "Dormitorio Secundario",
    BANO: "Baño",
    PASILLO: "Pasillo",
    ESCALERA: "Escalera",
    TECHUMBRE: "Techumbre",
    TECHO: "Techo",
    PATIO: "Patio",
    GARAGE: "Garage",
    LOGGIA: "Loggia",
    OTRO: "Otro",
};

function cls(...s) {
    return s.filter(Boolean).join(" ");
}

const fmt = (d) => {
    if (!d) return "—";
    try {
        return new Date(d).toLocaleString("es-CL");
    } catch {
        return "—";
    }
};

const fmtDate = (d) => {
    if (!d) return "—";
    try {
        return new Date(d).toLocaleDateString("es-CL");
    } catch {
        return "—";
    }
};

const formatEmlDate = (rawDate) => {
    if (!rawDate) return "—";
    try {
        const d = new Date(rawDate);
        if (isNaN(d.getTime())) return rawDate;
        const opciones = {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        };
        const formatted = d.toLocaleString('es-CL', opciones);
        return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    } catch {
        return rawDate;
    }
};

function BudgetAssigneeSelect({ users, value, onChange, disabled }) {
    const options = [
        { value: "", name: "Sin asignar", role: "Asignar posteriormente" },
        ...users.map(user => ({
            value: user.id,
            name: user.nombre || user.email,
            role: user.rol,
        })),
    ].map(option => ({ ...option, label: option.name + " (" + option.role + ")" }));

    return (
        <div className="w-full min-w-0 sm:w-80 sm:max-w-full" onClick={event => event.stopPropagation()}>
            <Select
                ariaLabel="Asignar encargado de presupuesto"
                value={value}
                onChange={id => { if (id !== value) onChange(id); }}
                disabled={disabled}
                options={options}
                className="[&>button]:h-16 [&>button]:gap-2 [&>button]:px-3 [&>button]:border-outline-variant/40 [&>button]:bg-white dark:[&>button]:bg-surface-container [&>button:hover]:border-primary/60 [&>button:focus-visible]:ring-2 [&>button:focus-visible]:ring-primary/60 [&>button[aria-expanded=true]]:border-primary [&>button:disabled]:opacity-60"
                renderOption={({ name, role, label, value: id }, { trigger }) => (
                    <span className="flex min-w-0 items-center gap-3 text-left" title={label}>
                        <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                            <span className="material-symbols-outlined">{trigger || !id ? "assignment_ind" : "person"}</span>
                        </span>
                        <span className="flex min-w-0 flex-col gap-0.5">
                            {trigger && <span className="text-[11px] font-medium leading-tight text-on-surface-variant">Encargado de presupuesto</span>}
                            <span className="flex min-w-0 items-center gap-1.5">
                                <span className={trigger ? "truncate" : "break-words [overflow-wrap:anywhere]"}>{name}</span>
                                {trigger && !id && <span className="shrink-0 rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">Por defecto</span>}
                            </span>
                            {!trigger && <span className="text-xs font-medium text-on-surface-variant">{role}</span>}
                        </span>
                    </span>
                )}
            />
        </div>
    );
}

export default function SiniestroDetailPage() {
    const toast = useToast();
    const { id } = useParams();
    const router = useRouter();
    const { data: session } = useSession();
    const userRole = caseRole(session?.user);
    const userId = session?.user?.id || session?.user?.sub || null;
    const isOps = ["OPERACIONES", "SUPERADMIN", "GERENTE", "MASTER", "FINANZAS"].includes(userRole);

    // Puede reemplazar documentos: ASESOR asignado, OPERACIONES, SUPERADMIN, GERENTE, MASTER
    const canEditDocs = (caso) => {
        if (["OPERACIONES", "SUPERADMIN", "GERENTE", "MASTER"].includes(userRole)) return true;
        if (userRole === "ASESOR" && caso?.asesorId === userId) return true;
        return false;
    };

    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const [tab, setTab] = useState("antecedentes");

    // All forms
    const [docForm, setDocForm] = useState({ tipo: "OTRO", titulo: "", file: null });
    const [bitForm, setBitForm] = useState({ titulo: "", detalle: "" });
    const [newGestion, setNewGestion] = useState({ titulo: "", observaciones: "" });
    const [completeModal, setCompleteModal] = useState({
        open: false,
        gestion: null,
        tipoDoc: "",
        tituloDoc: "",
        fechaRecepcion: "",
        observaciones: "",
        file: null,
        files: [], // Para subida de múltiples archivos
        aceptado: true, // Para RECEPCION_PROPUESTA
        impugnado: false, // Para INFORME_FINAL
        montoPresupuesto: "",
        montoPropuesta: "",
        montoIndemnizacion: "",
        impugnacionAceptada: true, // Para INFORME_FINAL
        abogadosAsignados: "", // Para INFORME_FINAL
    });
    const [factForm, setFactForm] = useState({
        estadoFacturacion: "PENDIENTE",
        montoIndemnizacion: "",
        notasFacturacion: "",
    });
    const [nuevoPago, setNuevoPago] = useState({
        porcentajeCobro: "",
        montoHonorarios: "",
        estadoFacturacion: "PENDIENTE",
        fechaPago: "",
        fechaEnvioBoleta: "",
        notas: "",
        file: null,
    });
    const [editPago, setEditPago] = useState({}); // { id: { ...data } }
    const [confirmPago, setConfirmPago] = useState({}); // { id: { fechaPago: string } | null }
    const [emailError, setEmailError] = useState("");
    const [emailForm, setEmailForm] = useState({ destinatarios: "", cc: "", asunto: "", mensaje: "", files: [], adjuntosPath: [] });
    const [openEmail, setOpenEmail] = useState(false);
    const [emailGestion, setEmailGestion] = useState(null);
    const [liquidadorFormModal, setLiquidadorFormModal] = useState({
        open: false,
        nombreLiquidador: "",
        emailLiquidador: "",
        gestion: null
    });
    const [rechazoPropuestaModal, setRechazoPropuestaModal] = useState({
        open: false,
        observaciones: "",
        file: null,
        gestion: null
    });
    const [openRejectionViewer, setOpenRejectionViewer] = useState(false);
    const [selectedRejectionDoc, setSelectedRejectionDoc] = useState(null);
    const [emlParsed, setEmlParsed] = useState(null);
    const [openWordModal, setOpenWordModal] = useState(false);
    const [openBudgetModal, setOpenBudgetModal] = useState(false);
    const [selectedFotosWord, setSelectedFotosWord] = useState([]);
    const [expandedGestion, setExpandedGestion] = useState(null);
    const [pagoErr, setPagoErr] = useState(null);
    const [pagoSuccess, setPagoSuccess] = useState(null);

    // ✅ Reemplazar documento existente
    const [editDocModal, setEditDocModal] = useState({
        open: false,
        doc: null,
        newFile: null,
        newTitulo: "",
        successMsg: null,
        errorMsg: null,
    });

    // ✅ Modo edición de datos generales
    const canEditInfo = ["OPERACIONES", "SUPERADMIN", "GERENTE", "MASTER", "ASESOR"].includes(userRole);
    const [infoEdit, setInfoEdit] = useState(false);
    const [infoSaved, setInfoSaved] = useState(null); // mensaje de éxito
    const [infoErr, setInfoErr] = useState(null);
    const [infoForm, setInfoForm] = useState({
        nombreCliente: "", rutCliente: "",
        direccion: "", region: "", comuna: "", ciudad: "",
        companiaSeguro: "", numeroSiniestro: "",
        nombreLiquidador: "", emailLiquidador: "", telefonoLiquidador: "",
        nombreAnalista: "", estado: "", abogadosAsignados: "",
        abogadosIds: [],
        encargadoPresupuestoId: "",
    });

    const [allAbogados, setAllAbogados] = useState([]);
    const [abogadoSearchModal, setAbogadoSearchModal] = useState("");
    const [abogadoSearchEdit, setAbogadoSearchEdit] = useState("");
    const [openJuicioModal, setOpenJuicioModal] = useState(false);
    const [confirmJuicioModal, setConfirmJuicioModal] = useState({ open: false, type: "" });
    const [juicioResultToast, setJuicioResultToast] = useState(null);
    const [confirmDesistirModal, setConfirmDesistirModal] = useState(false);
    const [desistirToast, setDesistirToast] = useState(null);

    useEffect(() => {
        if (juicioResultToast) {
            const timer = setTimeout(() => {
                setJuicioResultToast(null);
            }, 6000);
            return () => clearTimeout(timer);
        }
    }, [juicioResultToast]);

    useEffect(() => {
        if (desistirToast) {
            const timer = setTimeout(() => {
                setDesistirToast(null);
            }, 6000);
            return () => clearTimeout(timer);
        }
    }, [desistirToast]);

    const loadAbogados = async () => {
        try {
            const data = await apiGet("/abogados");
            setAllAbogados(data || []);
        } catch (e) {
            console.error("Error loading abogados:", e);
        }
    };

    const [allUsuarios, setAllUsuarios] = useState([]);
    const encargados = allUsuarios.filter(u => puedeRecibirPresupuesto(u, selected));
    // Conservar visible una asignación anterior aunque ya no sea elegible.
    if (selected?.encargadoPresupuesto && !encargados.some(u => u.id === selected.encargadoPresupuestoId)) {
        encargados.push({ ...selected.encargadoPresupuesto, rol: "Asignación actual" });
    }
    const loadUsuarios = async () => {
        try {
            const data = await apiGet("/usuarios");
            setAllUsuarios(data || []);
        } catch (e) {
            console.error("Error loading usuarios:", e);
        }
    };

    const filteredAbogadosModal = allAbogados.filter(a =>
        a.nombre.toLowerCase().includes(abogadoSearchModal.toLowerCase()) &&
        !(completeModal.abogadosIds || []).includes(a.id)
    );

    const filteredAbogadosEdit = allAbogados.filter(a =>
        a.nombre.toLowerCase().includes(abogadoSearchEdit.toLowerCase()) &&
        !(infoForm.abogadosIds || []).includes(a.id)
    );

    useEffect(() => {
        loadCaso();
        loadAbogados();
        loadUsuarios();
        // Actualizar permisos al volver desde Usuarios en otra pestaña.
        window.addEventListener("focus", loadUsuarios);
        return () => window.removeEventListener("focus", loadUsuarios);
    }, [id]);

    useEffect(() => {
        if (error) {
            const t = setTimeout(() => setError(null), 6000);
            return () => clearTimeout(t);
        }
    }, [error]);

    useEffect(() => {
        if (pagoErr || pagoSuccess) {
            const t = setTimeout(() => {
                setPagoErr(null);
                setPagoSuccess(null);
            }, 6000);
            return () => clearTimeout(t);
        }
    }, [pagoErr, pagoSuccess]);

    const loadCaso = async () => {
        try {
            setLoading(true);
            const full = await apiGet(`/siniestros/${id}`);
            setSelected(full);
            hydrateFactForm(full);
            return full;
        } catch (e) {
            setError("Error cargando expediente.");
        } finally {
            setLoading(false);
        }
    };

    // Alias usado en todos los handlers de mutación
    const reloadSelected = loadCaso;

    const toDateInput = (d) => {
        if (!d) return "";
        const x = new Date(d);
        const yyyy = x.getFullYear();
        const mm = String(x.getMonth() + 1).padStart(2, "0");
        const dd = String(x.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}`;
    };

    const hydrateFactForm = (full) => {
        setFactForm({
            estadoFacturacion: full.estadoFacturacion || "PENDIENTE",
            montoIndemnizacion: full.montoIndemnizacion == null ? "" : String(full.montoIndemnizacion),
            notasFacturacion: full.notasFacturacion || "",
        });
        // ✅ Sincronizar formulario de datos generales
        setInfoForm({
            nombreCliente: full.nombreCliente || "",
            rutCliente: full.rutCliente || "",
            direccion: full.direccion || "",
            region: full.region || "",
            comuna: full.comuna || "",
            ciudad: full.ciudad || "",
            companiaSeguro: full.companiaSeguro || "",
            numeroSiniestro: full.numeroSiniestro || "",
            nombreLiquidador: full.nombreLiquidador || "",
            emailLiquidador: full.emailLiquidador || "",
            telefonoLiquidador: full.telefonoLiquidador || "",
            nombreAnalista: full.nombreAnalista || "",
            estado: full.estado || "",
            abogadosAsignados: full.abogadosAsignados || "",
            abogadosIds: full.abogados?.map(a => a.id) || [],
            encargadoPresupuestoId: full.encargadoPresupuestoId || "",
        });
    };

    // ✅ Cierre manual de gestiones con lógica específica
    const completarGestionSpec = async (g, opts = {}) => {
        setBusy(true);
        try {
            const fd = new FormData();
            if (opts.file) fd.append("file", opts.file);
            if (opts.fechaRecepcion) fd.append("fechaRecepcion", opts.fechaRecepcion);
            if (opts.observaciones) fd.append("observaciones", opts.observaciones);

            const resultado = await apiPostForm(`/siniestros/${id}/gestiones/${g.id}/completar`, fd);
            inspeccionToast(toast, resultado.avisoPresupuesto, selected);
            await reloadSelected();
        } catch (e) {
            setError(e?.response?.data?.error || "Error completando gestión");
        } finally {
            setBusy(false);
        }
    };


    // Actions
    const toggleFotoWord = (fid) => {
        setSelectedFotosWord((p) => (p.includes(fid) ? p.filter((x) => x !== fid) : [...p, fid]));
    };

    // ─── Gestiones: edición inline ────────────────────────────────────
    // editGestion: { [id]: { titulo, observaciones, fechaProgramada, file } | null }
    const [editGestion, setEditGestion] = useState({});
    const openEditGestion = (g) =>
        setEditGestion((p) => ({ ...p, [g.id]: { titulo: g.titulo || "", observaciones: g.observaciones || "", fechaProgramada: g.fechaProgramada ? g.fechaProgramada.slice(0, 10) : "", file: null } }));
    const closeEditGestion = (gid) => setEditGestion((p) => { const n = { ...p }; delete n[gid]; return n; });

    const saveGestion = async (gid) => {
        const form = editGestion[gid];
        if (!form) return;
        setBusy(true);
        try {
            if (form.file) {
                const fd = new FormData();
                fd.append("titulo", form.titulo);
                fd.append("observaciones", form.observaciones);
                if (form.fechaProgramada) fd.append("fechaProgramada", form.fechaProgramada);
                fd.append("archivo", form.file);
                await apiPatchForm(`/siniestros/${id}/gestiones/${gid}`, fd);
            } else {
                await apiPatch(`/siniestros/${id}/gestiones/${gid}`, {
                    titulo: form.titulo,
                    observaciones: form.observaciones,
                    fechaProgramada: form.fechaProgramada || null,
                });
            }
            await reloadSelected();
            closeEditGestion(gid);
        } catch { setError("Error actualizando gestión."); }
        finally { setBusy(false); }
    };

    // ─── Fotos: edición inline ────────────────────────────────────────
    // editFoto: { [id]: { titulo, parteCasa, file } | null }
    const [editFoto, setEditFoto] = useState({});
    const openEditFoto = (f) =>
        setEditFoto((p) => ({ ...p, [f.id]: { titulo: f.titulo || "", parteCasa: f.parteCasa || "OTRO", file: null } }));
    const closeEditFoto = (fid) => setEditFoto((p) => { const n = { ...p }; delete n[fid]; return n; });

    const saveFotoEdit = async (fid) => {
        const form = editFoto[fid];
        if (!form) return;
        setBusy(true);
        try {
            if (form.file) {
                const fd = new FormData();
                fd.append("titulo", form.titulo);
                fd.append("parteCasa", form.parteCasa);
                fd.append("archivo", form.file);
                await apiPatchForm(`/siniestros/${id}/fotos/${fid}`, fd);
            } else {
                await apiPatch(`/siniestros/${id}/fotos/${fid}`, {
                    titulo: form.titulo,
                    parteCasa: form.parteCasa,
                });
            }
            await reloadSelected();
            closeEditFoto(fid);
        } catch { setError("Error actualizando foto."); }
        finally { setBusy(false); }
    };

    const deleteFoto = async (fid) => {
        if (!window.confirm("¿Eliminar esta foto? Esta acción no se puede deshacer.")) return;
        setBusy(true);
        try {
            await apiDel(`/siniestros/${id}/fotos/${fid}`);
            await reloadSelected();
        } catch { setError("Error eliminando foto."); }
        finally { setBusy(false); }
    };

    // ─── Bitácora: edición inline ─────────────────────────────────────
    // editEvento: { [id]: { titulo, detalle } | null }
    const [editEvento, setEditEvento] = useState({});
    const openEditEvento = (ev) =>
        setEditEvento((p) => ({ ...p, [ev.id]: { titulo: ev.titulo || "", detalle: ev.detalle || "" } }));
    const closeEditEvento = (eid) => setEditEvento((p) => { const n = { ...p }; delete n[eid]; return n; });

    const saveEditEvento = async (eid) => {
        const form = editEvento[eid];
        if (!form) return;
        setBusy(true);
        try {
            await apiPatch(`/siniestros/${id}/bitacora/${eid}`, form);
            await reloadSelected();
            closeEditEvento(eid);
        } catch { setError("Error actualizando evento."); }
        finally { setBusy(false); }
    };


    // ✅ Guardar datos generales del siniestro
    const saveInfoForm = async () => {
        if (!infoForm.nombreLiquidador?.trim() || !infoForm.emailLiquidador?.trim()) {
            setInfoErr("El Nombre y Email del Liquidador son obligatorios en esta etapa.");
            return;
        }
        setInfoErr(null);
        setInfoSaved(null);
        setBusy(true);
        const cambiaEncargado = infoForm.encargadoPresupuestoId !== (selected.encargadoPresupuestoId || "");
        try {
            const respuesta = await apiPatch(`/siniestros/${id}/info`, infoForm);
            if (cambiaEncargado) {
                asignacionToast(toast, selected, encargados, respuesta);
                setInfoEdit(false);
                await reloadSelected();
                return;
            }
            await reloadSelected();
            setInfoSaved("✅ Datos guardados correctamente.");
            setTimeout(() => { setInfoSaved(null); setInfoEdit(false); }, 1800);
        } catch (e) {
            if (cambiaEncargado) {
                errorEncargadoToast(toast, e);
                await loadUsuarios();
            } else setInfoErr(e?.response?.data?.error || e?.message || "Error guardando datos.");
        } finally {
            setBusy(false);
        }
    };

    const updateBudgetAssignee = async (newId) => {
        setBusy(true);
        try {
            const respuesta = await apiPatch(`/siniestros/${id}/info`, { encargadoPresupuestoId: newId });
            asignacionToast(toast, selected, encargados, respuesta);
            await reloadSelected();
        } catch (e) {
            console.error("Error al reasignar encargado de presupuesto:", e);
            errorEncargadoToast(toast, e);
            await loadUsuarios();
        } finally {
            setBusy(false);
        }
    };

    const openGenerarWord = () => {
        setSelectedFotosWord(selected?.fotos?.map((f) => f.id) || []);
        setOpenWordModal(true);
    };

    const exportExcelCase = async () => {
        try {
            setBusy(true);
            setError(null);
            const res = await api.get(`/casos/exportar/excel?id=${id}`, {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Siniestro_${selected.folio}_${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (e) {
            console.error(e);
            setError("Error al exportar Excel");
        } finally {
            setBusy(false);
        }
    };

    const downloadWordSiniestro = async () => {
        if (selectedFotosWord.length === 0) {
            setError("Por favor, selecciona al menos una foto para incluir en el documento.");
            return;
        }
        try {
            setBusy(true);
            const data = await apiPost(`/casos/${id}/generar-documento-siniestro`, { fotosSeleccionadas: selectedFotosWord }, { responseType: "blob" });
            const url = window.URL.createObjectURL(new Blob([data]));
            const a = document.createElement("a");
            a.href = url;
            a.download = `Siniestro_${selected.folio}.docx`;
            a.click();
        } catch (e) {
            setError("Error al generar Word.");
        } finally {
            setBusy(false);
            setOpenWordModal(false);
        }
    };

    const downloadBudgetDoc = async () => {
        try {
            setBusy(true);
            const data = await apiPost(`/casos/${id}/generar-documento-presupuesto`, { fotosSeleccionadas: selectedFotosWord }, { responseType: "blob" });
            const url = window.URL.createObjectURL(new Blob([data]));
            const a = document.createElement("a");
            a.href = url;
            a.download = `Presupuesto_${selected.folio}.docx`;
            a.click();
        } catch (e) {
            setError("Error al generar presupuesto.");
        } finally {
            setBusy(false);
            setOpenBudgetModal(false);
        }
    };

    const sendBudgetEmail = async () => {
        const dests = emailForm.destinatarios.split(",").map((d) => d.trim()).filter(Boolean);
        if (!dests.length || !emailForm.asunto) {
            setError("Debes ingresar al menos un destinatario y un asunto.");
            return;
        }
        try {
            setBusy(true);
            await apiPost(`/casos/${id}/enviar-presupuesto`, {
                fotosSeleccionadas: selectedFotosWord,
                destinatarios: dests,
                cc: emailForm.cc?.split(",").map((c) => c.trim()).filter(Boolean) || [],
                asunto: emailForm.asunto,
                mensaje: emailForm.mensaje,
            });
            setOpenBudgetModal(false);
            setInfoSaved("Email con presupuesto enviado exitosamente.");
        } catch (e) {
            setError("Error enviando mail.");
        } finally {
            setBusy(false);
        }
    };

    const sendEmailManual = async () => {
        setEmailError("");
        if (!emailForm.destinatarios.trim() || !emailForm.asunto.trim() || !emailForm.mensaje.trim()) {
            setEmailError("Completa destinatarios, asunto y mensaje.");
            return;
        }
        try {
            setBusy(true);
            const fd = new FormData();
            fd.append("destinatarios", JSON.stringify(emailForm.destinatarios.split(",").map(d => d.trim()).filter(Boolean)));
            if (emailForm.cc) {
                fd.append("cc", JSON.stringify(emailForm.cc.split(",").map(c => c.trim()).filter(Boolean)));
            }
            fd.append("asunto", emailForm.asunto);
            fd.append("mensaje", emailForm.mensaje);
            if (emailForm.adjuntosPath?.length > 0) {
                fd.append("adjuntosPath", JSON.stringify(emailForm.adjuntosPath));
            }
            if (emailForm.files) {
                Array.from(emailForm.files).forEach(file => {
                    fd.append("file", file);
                });
            }

            await apiPostForm(`/casos/${id}/enviar-correo-adjuntos`, fd);

            let completionError = false;
            if (emailGestion) {
              try {
                const completeFd = new FormData();
                completeFd.append("tipoDoc", "ENVIO_INFORMACION_LIQUIDADOR");
                completeFd.append("tituloDoc", emailGestion.titulo || "Despacho antecedentes");
                completeFd.append("observaciones", "Antecedentes despachados al liquidador vía correo.");
                if (emailForm.files) {
                    Array.from(emailForm.files).forEach(file => {
                        completeFd.append("file", file);
                    });
                }
                await apiPostForm(`/siniestros/${id}/gestiones/${emailGestion.id}/completar`, completeFd);
                setEmailGestion(null);
              } catch { completionError = true; setEmailGestion(null); }
            }

            setOpenEmail(false);
            setInfoSaved(completionError ? "Correo enviado. No se pudo actualizar la gestión; revisa su estado antes de continuar." : "Correo enviado exitosamente.");
            setEmailForm({ destinatarios: "", cc: "", asunto: "", mensaje: "", files: [], adjuntosPath: [] });
            await reloadSelected();
        } catch (e) {
            setEmailError(e?.response?.data?.message || "No se pudo enviar el correo. Revisa los adjuntos e inténtalo nuevamente.");
        } finally {
            setBusy(false);
        }
    };

    const saveLiquidadorForm = async () => {
        if (!liquidadorFormModal.nombreLiquidador?.trim() || !liquidadorFormModal.emailLiquidador?.trim()) {
            setError("Debes ingresar el nombre y correo del liquidador.");
            return;
        }
        setBusy(true);
        try {
            await apiPatch(`/siniestros/${id}/info`, {
                nombreLiquidador: liquidadorFormModal.nombreLiquidador.trim(),
                emailLiquidador: liquidadorFormModal.emailLiquidador.trim()
            });
            const updated = await reloadSelected();
            const currentGestion = liquidadorFormModal.gestion;
            setLiquidadorFormModal({ open: false, nombreLiquidador: "", emailLiquidador: "", gestion: null });
            if (currentGestion) {
                const allDocs = updated?.documentos?.map(d => d.urlArchivo) || [];
                setEmailGestion(currentGestion);
                setEmailForm({
                    destinatarios: updated?.emailLiquidador || "",
                    cc: "",
                    asunto: `SINIESTRO ${updated?.numeroSiniestro || ""}`,
                    mensaje: `Estimado ${updated?.nombreLiquidador || "Liquidador"},\n\nAdjunto enviamos antecedentes para el proceso de liquidación del siniestro N° ${updated?.numeroSiniestro || ""}.\n\nQuedamos a su disposición.`,
                    files: [],
                    adjuntosPath: allDocs
                });
                setOpenEmail(true);
            }
        } catch (e) {
            setError(e?.response?.data?.error || e?.message || "Error guardando liquidador.");
        } finally {
            setBusy(false);
        }
    };

    const registrarRechazoPropuesta = async () => {
        if (!rechazoPropuestaModal.observaciones?.trim()) {
            setError("Debes ingresar las observaciones del rechazo.");
            return;
        }
        setBusy(true);
        try {
            const obs = rechazoPropuestaModal.observaciones.trim();
            if (rechazoPropuestaModal.file) {
                const fd = new FormData();
                fd.append("tipo", "OTRO");
                fd.append("titulo", `Correo Rechazo: ${rechazoPropuestaModal.file.name}`);
                fd.append("file", rechazoPropuestaModal.file);
                await apiPostForm(`/siniestros/${id}/documentos`, fd);
            }

            await apiPost(`/siniestros/${id}/bitacora`, {
                titulo: "Propuesta de Liquidación Rechazada",
                detalle: obs
            });
            if (rechazoPropuestaModal.gestion) {
                await apiPatch(`/siniestros/${id}/gestiones/${rechazoPropuestaModal.gestion.id}`, {
                    observaciones: `Propuesta rechazada: ${obs}`
                });
            }
            setRechazoPropuestaModal({ open: false, observaciones: "", file: null, gestion: null });
            await reloadSelected();
            setInfoSaved("Rechazo registrado con éxito.");
            setTimeout(() => setInfoSaved(null), 2000);
        } catch (e) {
            setError(e?.response?.data?.error || e?.message || "Error al registrar rechazo.");
        } finally {
            setBusy(false);
        }
    };

    const viewRejection = async (doc) => {
        setSelectedRejectionDoc(doc);
        setEmlParsed({ loading: true });
        setOpenRejectionViewer(true);
        try {
            const resp = await fetch(fileUrl(doc.urlArchivo));
            const text = await resp.text();

            // Separar cabeceras y cuerpo
            const parts = text.split(/\r?\n\r?\n/);
            const headerLines = parts[0]?.split(/\r?\n/) || [];
            const bodyContent = parts.slice(1).join("\n\n");

            const headers = {};
            let lastKey = null;
            for (const line of headerLines) {
                if (line.startsWith(" ") || line.startsWith("\t")) {
                    if (lastKey) {
                        headers[lastKey] += " " + line.trim();
                    }
                } else {
                    const idx = line.indexOf(":");
                    if (idx !== -1) {
                        const key = line.slice(0, idx).trim().toLowerCase();
                        const val = line.slice(idx + 1).trim();
                        headers[key] = val;
                        lastKey = key;
                    }
                }
            }

            const from = headers["from"] || "";
            const to = headers["to"] || "";
            const subject = headers["subject"] || "(Sin Asunto)";
            const date = headers["date"] || "";
            const contentType = headers["content-type"] || "";

            let body = "";
            let isHtml = false;

            if (contentType.includes("multipart")) {
                const boundaryMatch = contentType.match(/boundary="?([^";\s]+)"?/);
                const boundary = boundaryMatch ? boundaryMatch[1] : null;
                if (boundary) {
                    const subParts = bodyContent.split("--" + boundary);
                    const htmlPart = subParts.find(p => p.toLowerCase().includes("content-type: text/html"));
                    if (htmlPart) {
                        const subHeaderAndBody = htmlPart.split(/\r?\n\r?\n/);
                        body = subHeaderAndBody.slice(1).join("\n\n").trim();
                        if (body.endsWith("--")) body = body.slice(0, -2).trim();
                        isHtml = true;
                    } else {
                        const plainPart = subParts.find(p => p.toLowerCase().includes("content-type: text/plain"));
                        if (plainPart) {
                            const subHeaderAndBody = plainPart.split(/\r?\n\r?\n/);
                            body = subHeaderAndBody.slice(1).join("\n\n").trim();
                            if (body.endsWith("--")) body = body.slice(0, -2).trim();
                            isHtml = false;
                        }
                    }
                }
            } else {
                body = bodyContent;
                isHtml = contentType.includes("text/html");
            }

            // Si por alguna razón no se encontró contenido estructurado, mostrar el texto crudo
            if (!body.trim()) {
                body = bodyContent;
                isHtml = false;
            }

            setEmlParsed({
                loading: false,
                from,
                to,
                subject,
                date,
                body,
                isHtml
            });
        } catch (e) {
            setEmlParsed({
                loading: false,
                error: true,
                body: "No se pudo cargar el contenido del archivo EML."
            });
        }
    };

    const addDocumento = async () => {
        if (!docForm.file) {
            setError("Por favor, selecciona un archivo.");
            return;
        }
        try {
            setBusy(true);
            const fd = new FormData();
            fd.append("tipo", docForm.tipo);
            fd.append("titulo", docForm.titulo);
            fd.append("file", docForm.file);
            const resultado = await apiPostForm(`/siniestros/${id}/documentos`, fd);
            inspeccionToast(toast, resultado.avisoPresupuesto, selected);
            setDocForm({ tipo: "OTRO", titulo: "", file: null });
            await reloadSelected();
        } catch (e) {
            if (docForm.tipo === "ACTA_INSPECCION") toast("error", "No se pudo subir el acta", e.response?.data?.error || "Inténtalo nuevamente.");
            else setError("Error subiendo documento.");
        } finally {
            setBusy(false);
        }
    };

    const reemplazarDocSin = async () => {
        if (!editDocModal.doc || !editDocModal.newFile) return;
        setEditDocModal((p) => ({ ...p, errorMsg: null, successMsg: null }));
        setBusy(true);
        try {
            const fd = new FormData();
            fd.append("file", editDocModal.newFile);
            if (editDocModal.newTitulo.trim()) fd.append("titulo", editDocModal.newTitulo.trim());
            await apiPutForm(`/siniestros/${id}/documentos/${editDocModal.doc.id}`, fd);
            await reloadSelected();
            setEditDocModal((p) => ({ ...p, successMsg: "✅ Documento reemplazado correctamente.", newFile: null }));
            setTimeout(() => setEditDocModal({ open: false, doc: null, newFile: null, newTitulo: "", successMsg: null, errorMsg: null }), 1500);
        } catch (e) {
            setEditDocModal((p) => ({ ...p, errorMsg: e?.response?.data?.error || e?.message || "Error reemplazando documento." }));
        } finally {
            setBusy(false);
        }
    };

    const addEvento = async () => {
        if (!bitForm.titulo) return;
        try {
            setBusy(true);
            await apiPost(`/siniestros/${id}/bitacora`, { titulo: bitForm.titulo, detalle: bitForm.detalle });
            setBitForm({ titulo: "", detalle: "" });
            await reloadSelected();
        } catch (e) {
            setError("Error en bitácora.");
        } finally {
            setBusy(false);
        }
    };

    const completarEvento = async (evId) => {
        try {
            setBusy(true);
            await apiPost(`/siniestros/${id}/bitacora/${evId}/completar`, {});
            await reloadSelected();
        } catch (e) {
            setError("Error.");
        } finally {
            setBusy(false);
        }
    };

    const crearGestionPers = async () => {
        if (!newGestion.titulo) return;
        try {
            setBusy(true);
            await apiPost(`/siniestros/${id}/gestiones/personalizada`, { titulo: newGestion.titulo, observaciones: newGestion.observaciones });
            setNewGestion({ titulo: "", observaciones: "" });
            await reloadSelected();
        } catch (e) {
            setError("Error.");
        } finally {
            setBusy(false);
        }
    };

    const openCompletarGestion = (g) => {
        if (g.tipo === "INSPECCION" && !selected?.inspectorId) {
            toast("warning", "Inspección sin asignar", "Asigna un inspector en Responsables antes de registrar el acta.");
            return;
        }
        const defaultDoc =
            g.tipo === "INSPECCION"
                ? "ACTA_INSPECCION"
                : g.tipo === "PRESUPUESTO"
                    ? "PRESUPUESTO_EXCEL"
                    : g.tipo === "RECEPCION_PROPUESTA"
                        ? "PROPUESTA_LIQUIDADOR"
                        : g.tipo === "INFORME_FINAL"
                            ? "INFORME_FINAL"
                            : g.tipo === "IMPUGNACION"
                                ? "INFORME_FINAL"
                                : g.tipo === "DESPACHO_ANTECEDENTES_LIQUIDADOR"
                                    ? "ENVIO_INFORMACION_LIQUIDADOR"
                                    : "OTRO";
        setCompleteModal({
            open: true,
            gestion: g,
            tipoDoc: defaultDoc,
            tituloDoc: g.tipo === "INSPECCION" ? "Acta inspección" : g.titulo || "",
            fechaRecepcion: "",
            observaciones: "",
            file: null,
            files: [],
            aceptado: true,
            impugnado: false,
            montoPresupuesto: "",
            montoPropuesta: "",
            montoIndemnizacion: "",
            impugnacionAceptada: true,
            quiereDemanda: true,
            abogadosAsignados: "",
            abogadosIds: [],
        });
    };

    const completarGestion = async () => {
        if (completeModal.gestion?.tipo === "INSPECCION" && !completeModal.files?.length && !completeModal.file) {
            toast("warning", "Falta el acta de inspección", "Adjunta el archivo para finalizar la gestión.");
            return;
        }
        try {
            setBusy(true);
            const fd = new FormData();
            fd.append("tipoDoc", completeModal.tipoDoc);
            fd.append("tituloDoc", completeModal.tituloDoc);
            fd.append("observaciones", completeModal.observaciones);
            if (completeModal.fechaRecepcion) fd.append("fechaRecepcion", completeModal.fechaRecepcion);

            // Soporte para múltiples archivos
            if (completeModal.files && completeModal.files.length > 0) {
                completeModal.files.forEach(f => {
                    fd.append("file", f);
                });
            } else if (completeModal.file) {
                fd.append("file", completeModal.file);
            }

            // Lógica específica
            if (completeModal.gestion.tipo === "RECEPCION_PROPUESTA") {
                fd.append("aceptado", completeModal.aceptado);
                if (completeModal.montoPropuesta) fd.append("montoPropuesta", completeModal.montoPropuesta);
            }
            if (completeModal.gestion.tipo === "INFORME_FINAL" || completeModal.gestion.tipo === "IMPUGNACION") {
                if (completeModal.gestion.tipo === "INFORME_FINAL") {
                    fd.append("impugnado", completeModal.impugnado);
                }
                const isAccepted = completeModal.gestion.tipo === "IMPUGNACION" ? (completeModal.impugnacionAceptada === true) : (completeModal.impugnado === false || completeModal.impugnacionAceptada === true);
                if (completeModal.montoIndemnizacion && isAccepted) {
                    fd.append("montoIndemnizacion", completeModal.montoIndemnizacion);
                }
                const showImpugnacionFields = completeModal.gestion.tipo === "IMPUGNACION" || completeModal.impugnado;
                if (showImpugnacionFields) {
                    fd.append("impugnacionAceptada", completeModal.impugnacionAceptada);
                    if (completeModal.gestion.tipo === "IMPUGNACION" && !completeModal.impugnacionAceptada) {
                        fd.append("quiereDemanda", completeModal.quiereDemanda);
                        if (completeModal.quiereDemanda && completeModal.abogadosIds && completeModal.abogadosIds.length > 0) {
                            fd.append("abogadosIds", JSON.stringify(completeModal.abogadosIds));
                        }
                    }
                }
            }
            if (completeModal.gestion.tipo === "PRESUPUESTO" && completeModal.montoPresupuesto) {
                fd.append("montoPresupuesto", completeModal.montoPresupuesto);
            }

            const resultado = await apiPostForm(`/siniestros/${id}/gestiones/${completeModal.gestion.id}/completar`, fd);
            inspeccionToast(toast, resultado.avisoPresupuesto, selected);
            setCompleteModal({ open: false, gestion: null, file: null, files: [], aceptado: true, impugnado: false, montoPresupuesto: "", montoPropuesta: "", montoIndemnizacion: "", impugnacionAceptada: true, quiereDemanda: true, abogadosAsignados: "", abogadosIds: [] });
            await reloadSelected();
        } catch (e) {
            if (completeModal.gestion?.tipo === "INSPECCION") {
                toast("error", "No se pudo completar la inspección", e.response?.data?.error || "Revisa el acta e inténtalo nuevamente.");
            } else setError(e?.response?.data?.error || "Error completando gestión.");
        } finally {
            setBusy(false);
        }
    };

    const confirmarPasarAJuicio = async () => {
        setBusy(true);
        try {
            await apiPatch(`/siniestros/${id}/info`, { estado: "EN_JUICIO" });
            setOpenJuicioModal(false);
            await reloadSelected();
        } catch (e) {
            setError(e?.response?.data?.error || "Error al cambiar estado a EN JUICIO");
        } finally {
            setBusy(false);
        }
    };

    const confirmarResolucionJuicio = async () => {
        setBusy(true);
        const resolvedType = confirmJuicioModal.type;
        try {
            await apiPatch(`/siniestros/${id}/info`, { estado: resolvedType });
            setConfirmJuicioModal({ open: false, type: "" });
            setJuicioResultToast({
                type: resolvedType,
                title: resolvedType === "JUICIO_GANADO" ? "🏆 Juicio Ganado Registrado" : "❌ Juicio Perdido Registrado",
                detail: resolvedType === "JUICIO_GANADO"
                    ? "Se ha registrado con éxito la resolución del juicio como GANADO para este cliente."
                    : "Se ha registrado la resolución del juicio como PERDIDO para este cliente."
            });
            await reloadSelected();
        } catch (e) {
            setError(e?.response?.data?.error || "Error al actualizar resolución del juicio");
        } finally {
            setBusy(false);
        }
    };

    const impugnar = async () => {
        try {
            setBusy(true);
            await apiPost(`/siniestros/${id}/impugnar`, { observaciones: "Impugnación iniciada." });
            await reloadSelected();
        } catch (e) {
            setError("Error.");
        } finally {
            setBusy(false);
        }
    };

    const saveFacturacion = async () => {
        try {
            setBusy(true);
            await apiPatch(`/siniestros/${id}/facturacion`, {
                ...factForm,
                montoIndemnizacion: factForm.montoIndemnizacion === "" ? null : Number(factForm.montoIndemnizacion),
            });
            await reloadSelected();
            setInfoSaved("Información general de facturación guardada correctamente.");
        } catch (e) {
            setError(e?.response?.data?.error || "Error guardando facturación.");
        } finally {
            setBusy(false);
        }
    };

    // ✅ DESISTIMIENTO
    const [openDesistir, setOpenDesistir] = useState(false);
    const [desistirForm, setDesistirForm] = useState({
        observaciones: "",
        asunto: "",
        mensaje: "",
        emailLiquidador: "",
        enviarEmail: false
    });

    const desistir = async () => {
        try {
            setBusy(true);
            await apiPost(`/casos/${id}/desistir`, {
                observaciones: desistirForm.observaciones,
                emailLiquidador: desistirForm.enviarEmail ? desistirForm.emailLiquidador : null,
                asunto: desistirForm.enviarEmail ? desistirForm.asunto : null,
                mensaje: desistirForm.enviarEmail ? desistirForm.mensaje : null
            });
            setOpenDesistir(false);
            await reloadSelected();
            setInfoSaved("Caso marcado como DESISTIDO.");
        } catch (e) {
            setError(e?.response?.data?.error || "Error al desistir caso.");
        } finally {
            setBusy(false);
        }
    };

    const addPagoCaso = async () => {
        setPagoErr(null);
        setPagoSuccess(null);

        if (!nuevoPago.porcentajeCobro || !nuevoPago.montoHonorarios) {
            setPagoErr("Debes ingresar el porcentaje y el monto del cobro.");
            return;
        }

        const pIntento = Number(nuevoPago.porcentajeCobro);
        if (pIntento < 0) {
            setPagoErr("El porcentaje no puede ser negativo.");
            return;
        }

        const currentTotal = selected?.pagos?.reduce((acc, p) => acc + (p.porcentajeCobro || 0), 0) || 0;
        if (currentTotal + pIntento > 100.01) {
            setPagoErr(`Error: No puedes exceder el 100% del cobro. Total actual: ${currentTotal}%, Intento: ${pIntento}%`);
            return;
        }
        try {
            setBusy(true);
            const fd = new FormData();
            fd.append("porcentajeCobro", nuevoPago.porcentajeCobro);
            fd.append("montoHonorarios", nuevoPago.montoHonorarios);
            fd.append("estadoFacturacion", nuevoPago.estadoFacturacion);
            if (nuevoPago.fechaPago) fd.append("fechaPago", nuevoPago.fechaPago);
            if (nuevoPago.fechaEnvioBoleta) fd.append("fechaEnvioBoleta", nuevoPago.fechaEnvioBoleta);
            if (nuevoPago.notas) fd.append("notas", nuevoPago.notas);
            if (nuevoPago.file) fd.append("file", nuevoPago.file);

            await apiPostForm(`/siniestros/${id}/pagos`, fd);

            // ✅ Limpiar el formulario inmediatamente tras el éxito del POST
            setNuevoPago({
                porcentajeCobro: "",
                montoHonorarios: "",
                estadoFacturacion: "PENDIENTE",
                fechaPago: "",
                fechaEnvioBoleta: "",
                notas: "",
                file: null,
            });

            // ✅ Recargar la vista (si falla aquí, el registro ya existe en el servidor)
            try {
                await reloadSelected();
                setPagoSuccess("¡Tramo de cobro registrado correctamente!");
            } catch (err) {
                console.error("Error recargando vista:", err);
                setError("Pago registrado, pero hubo un error al refrescar la lista. Por favor recarga (F5).");
            }
        } catch (e) {
            // ✅ Mostrar error detallado del backend si está disponible
            const detail = e.response?.data?.error || e.message || "Error desconocido";
            setPagoErr(`Error registrando el pago: ${detail}`);
        } finally {
            setBusy(false);
        }
    };

    const removePagoCaso = async (pagoId) => {
        if (!confirm("¿Eliminar este registro de pago?")) return;
        try {
            setBusy(true);
            await apiDelete(`/siniestros/${id}/pagos/${pagoId}`);
            await reloadSelected();
        } catch (e) {
            setError("Error eliminando pago.");
        } finally {
            setBusy(false);
        }
    };

    const updatePagoStatus = async (pagoId, newStatus, customData = {}) => {
        try {
            setBusy(true);
            const data = { estadoFacturacion: newStatus, ...customData };
            if (newStatus === "PAGADO" && !data.fechaPago) {
                data.fechaPago = new Date().toISOString().slice(0, 10);
            }
            await apiPatch(`/siniestros/${id}/pagos/${pagoId}`, data);
            await reloadSelected();
        } catch (e) {
            const detail = e.response?.data?.error || e.message || "Error desconocido";
            setError(`Error actualizando estado del pago: ${detail}`);
        } finally {
            setBusy(false);
        }
    };

    const saveEdicionPago = async (pagoId) => {
        try {
            setBusy(true);
            const data = editPago[pagoId];

            // Validar límites si el porcentaje cambió
            if (data.porcentajeCobro !== undefined) {
                const nuevoP = Number(data.porcentajeCobro);
                if (nuevoP < 0) {
                    setError("El porcentaje no puede ser negativo.");
                    return;
                }

                const otrosTotal = selected?.pagos?.filter(p => p.id !== pagoId)
                    .reduce((acc, p) => acc + (p.porcentajeCobro || 0), 0) || 0;

                if (otrosTotal + nuevoP > 100.01) {
                    setError(`No se puede actualizar: La suma total excedería el 100% (Quedaría en ${otrosTotal + nuevoP}%).`);
                    return;
                }
            }

            const fd = new FormData();
            Object.keys(data).forEach(key => {
                if (data[key] !== undefined && data[key] !== null) {
                    fd.append(key, data[key]);
                }
            });

            await apiPatchForm(`/siniestros/${id}/pagos/${pagoId}`, fd);
            setEditPago(p => {
                const copy = { ...p };
                delete copy[pagoId];
                return copy;
            });
            await reloadSelected();
        } catch (e) {
            const detail = e.response?.data?.error || e.message || "Error desconocido";
            setError(`Error guardando cambios del pago: ${detail}`);
        } finally {
            setBusy(false);
        }
    };

    const emitirBoleta = async (pagoId, referenciaBoleta = "") => {
        if (!confirm("¿Confirmas la emisión de la boleta para este tramo de pago?")) return;
        try {
            setBusy(true);
            await apiPatch(`/siniestros/${id}/pagos/${pagoId}/boleta`, { referenciaBoleta });
            await reloadSelected();
        } catch (e) {
            const detail = e.response?.data?.error || e.message || "Error desconocido";
            setError(`Error emitiendo boleta: ${detail}`);
        } finally {
            setBusy(false);
        }
    };

    const marcarPagado = async () => {
        setFactForm((p) => ({ ...p, estadoFacturacion: "PAGADO" }));
        setTimeout(saveFacturacion, 100);
    };

    const marcarEnviado = async () => {
        setFactForm((p) => ({ ...p, estadoFacturacion: "ENVIADO_CLIENTE", fechaEnvioCliente: new Date().toISOString().slice(0, 10) }));
        setTimeout(saveFacturacion, 100);
    };

    const uploadFactDoc = async (tipo) => {
        if (!docForm.file) {
            setError("Por favor, selecciona el archivo de respaldo.");
            return;
        }
        try {
            setBusy(true);
            const fd = new FormData();
            fd.append("tipo", tipo);
            fd.append("titulo", docForm.titulo || TipoDocumentoLabel[tipo]);
            fd.append("file", docForm.file);
            await apiPostForm(`/siniestros/${id}/documentos`, fd);
            setDocForm({ tipo: "OTRO", titulo: "", file: null });
            await reloadSelected();
        } catch (e) {
            setError("Error subiendo comprobante.");
        } finally {
            setBusy(false);
        }
    };

    const isCerradoSelected = selected?.etapa === "CERRADO" || selected?.estado === "CERRADO";

    if (loading)
        return (
            <div className="flex h-screen items-center justify-center bg-surface">
                <div className="flex flex-col items-center gap-4">
                    <span className="material-symbols-outlined text-6xl animate-pulse text-primary">cloud_sync</span>
                    <p className="font-black uppercase tracking-widest text-on-surface-variant/40 animate-pulse">Cargando Expediente...</p>
                </div>
            </div>
        );

    if (!selected) return null;

    return (
        <div className="min-h-screen bg-surface px-4 pb-20 pt-6 text-on-surface transition-colors duration-500 md:px-8 relative">
            {/* Global Error Toast */}
            {error && (
                <div className="fixed top-20 left-3 right-3 sm:top-6 sm:left-auto sm:right-6 z-[200] animate-in slide-in-from-right fade-in duration-300">
                    <div className="flex max-sm:flex-wrap items-center gap-3 rounded-[20px] border border-error/20 bg-surface p-4 shadow-2xl relative pr-12 min-w-0 w-full sm:min-w-80 max-w-full sm:max-w-[400px]">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-error/10 text-error">
                            <span className="material-symbols-outlined text-2xl">error</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-black text-on-surface">Error</span>
                            <span className="text-xs font-bold text-on-surface-variant max-w-[280px] break-words">{error}</span>
                        </div>
                        <button onClick={() => setError(null)} className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant/40 hover:bg-surface-container hover:text-on-surface transition">
                            <span className="material-symbols-outlined text-lg">close</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Header / Breadcrumb */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <button onClick={() => router.push("/siniestros")} className="group flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors">
                    <span className="material-symbols-outlined transition-transform group-hover:-translate-x-1">arrow_back</span>
                    <span className="text-sm font-black uppercase tracking-tighter">Volver al Panel</span>
                </button>

                <Pill tone={selected?.estado === "DESISTIMIENTO" ? "red" : (isCerradoSelected ? "gray" : "green")}>
                    {selected?.estado === "DESISTIMIENTO" ? "Desistido" : (isCerradoSelected ? "Finalizado" : "En Liquidación")}
                </Pill>
            </div>

            <div className="flex flex-col gap-6">
                {/* Banner de Estado */}
                <div className={cls(
                    "flex items-center gap-5 rounded-[2rem] border p-6 backdrop-blur-xl animate-in fade-in slide-in-from-top-4 duration-700 shadow-sm",
                    isCerradoSelected ? "border-primary/20 bg-primary/5 shadow-primary/5" : "border-outline-variant/10 bg-surface-container-low/40 shadow-surface-container-highest/20"
                )}>
                    <div className={cls(
                        "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl transition-transform duration-500 shadow-sm",
                        isCerradoSelected ? "bg-primary text-on-primary" : "bg-surface-container-highest text-primary"
                    )}>
                        <span className="material-symbols-outlined text-3xl">
                            {isCerradoSelected ? "verified_user" : "pending_actions"}
                        </span>
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex max-sm:flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-black tracking-tighter text-on-surface">
                                SIN-{String(selected.folio).padStart(6, "0")}
                            </h1>
                            <Pill tone="purple">{TipoCasoLabel[selected.tipo]}</Pill>
                        </div>
                        <p className="text-sm font-bold text-on-surface-variant/70">
                            {isCerradoSelected
                                ? `Expediente cerrado el ${fmtDate(selected.actualizadoEn)}`
                                : "Gestionando hitos de liquidación y seguimiento."}
                        </p>
                    </div>
                </div>

                <MasterCaseControls caso={selected} user={session?.user} onChange={reloadSelected} />
                {/* Sección de Información & Tabs */}
                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Bloque Izquierdo: Resumen & Tabs */}
                    <div className="lg:col-span-12 space-y-6">
                        <Section
                            title="Información del Siniestro"
                            desc="Resumen de asegurado y liquidación"
                            rightClassName="w-full xl:w-auto"
                            right={
                                <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3 sm:justify-start xl:justify-end [&>button]:min-w-0 [&>button]:min-h-11 [&>button]:w-full [&>button]:whitespace-normal [&>button]:px-2.5 [&>button]:text-xs [&>button]:leading-snug sm:[&>button]:w-auto sm:[&>button]:min-h-9 sm:[&>button]:px-4">
                                    {canEditInfo && !infoEdit && (
                                        <Button variant="secondary" onClick={() => setInfoEdit(true)} className="col-span-2 h-11 sm:h-9 px-4 text-xs border-primary/20 text-primary hover:bg-primary/5">
                                            <span className="material-symbols-outlined text-base leading-none">edit</span>
                                            Editar Información
                                        </Button>
                                    )}
                                    {infoEdit && (
                                        <>
                                            <Button variant="secondary" onClick={() => { setInfoEdit(false); setInfoErr(null); setInfoSaved(null); hydrateFactForm(selected); }} disabled={busy} className="h-9 px-4 text-xs">
                                                Cancelar
                                            </Button>
                                            <Button onClick={saveInfoForm} disabled={busy} className="h-9 px-4 text-xs">
                                                <span className="material-symbols-outlined text-base leading-none">save</span>
                                                {busy ? "Guardando..." : "Guardar Cambios"}
                                            </Button>
                                        </>
                                    )}
                                    {!infoEdit && (
                                        <>
                                            <Button variant="secondary" onClick={openGenerarWord} className="h-9 px-4 border-outline-variant/30 text-xs shadow-sm">
                                                <span className="material-symbols-outlined text-base leading-none">description</span>
                                                Generar Ficha
                                            </Button>
                                            <Button variant="secondary" onClick={exportExcelCase} disabled={busy} className="h-9 px-4 border-outline-variant/30 text-xs shadow-sm">
                                                <span className="material-symbols-outlined text-base leading-none">download</span>
                                                Exportar Excel
                                            </Button>
                                            <Button
                                                variant="secondary"
                                                onClick={() => {
                                                    setEmailForm({
                                                        destinatarios: selected?.emailLiquidador || "",
                                                        cc: "",
                                                        asunto: `Presupuesto y Evidencia - Folio SIN-${String(selected?.folio).padStart(6, "0")}`,
                                                        mensaje: `Buen día,\n\nSe adjunta el presupuesto y la evidencia fotográfica correspondiente al siniestro SIN-${String(selected?.folio).padStart(6, "0")}.\n\nMonto del Presupuesto: ${selected?.montoPresupuesto ? `$${selected.montoPresupuesto.toLocaleString("es-CL")}` : "No especificado"}\n\nSaludos.`
                                                    });
                                                    setSelectedFotosWord(selected?.fotos?.map(f => f.id) || []);
                                                    setOpenBudgetModal(true);
                                                }}
                                                disabled={!selected?.documentos?.some(d => d.tipo === "PRESUPUESTO_EXCEL")}
                                                className="col-span-2 h-9 px-4 border-outline-variant/30 text-xs shadow-sm"
                                            >
                                                <span className="material-symbols-outlined text-base leading-none">analytics</span>
                                                Presupuesto
                                            </Button>
                                            {(isOps || userRole === "MASTER" || userRole === "SUPERADMIN") && (
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => {
                                                        setDesistirForm({
                                                            observaciones: "",
                                                            asunto: `Desistimiento de Siniestro - Folio SIN-${String(selected?.folio).padStart(6, "0")}`,
                                                            mensaje: `Estimado Liquidador,\n\nPor medio de la presente informamos el desistimiento del siniestro del cliente ${selected?.nombreCliente}, folio ${selected?.folio}.\n\nQuedamos atentos a sus comentarios.\n\nSaludos.`,
                                                            emailLiquidador: selected?.emailLiquidador || "",
                                                            enviarEmail: true
                                                        });
                                                        setOpenDesistir(true);
                                                    }}
                                                    className="col-span-2 mt-1 max-sm:border-error/25 max-sm:bg-error/5 h-9 px-4 text-error hover:bg-error/10 text-xs font-black uppercase tracking-widest"
                                                >
                                                    <span className="material-symbols-outlined text-base">cancel</span>
                                                    Desistir
                                                </Button>
                                            )}
                                        </>
                                    )}
                                </div>
                            }
                        >
                            <div className="grid gap-6">
                                {/* Feedback en modo edición */}
                                {infoEdit && infoErr && (
                                    <div className="rounded-xl border border-error/30 bg-error/5 p-3 text-[12px] font-bold text-error flex items-center gap-2">
                                        <span className="material-symbols-outlined text-lg">error</span>{infoErr}
                                    </div>
                                )}
                                {infoEdit && infoSaved && (
                                    <div className="rounded-xl border border-tertiary/30 bg-tertiary/5 p-3 text-[12px] font-bold text-tertiary flex items-center gap-2">
                                        <span className="material-symbols-outlined text-lg">check_circle</span>{infoSaved}
                                    </div>
                                )}

                                {/* Asegurado y Ubicación */}
                                {infoEdit ? (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 grid gap-3">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Asegurado</span>
                                            <Input label="Nombre Completo" value={infoForm.nombreCliente} onChange={v => setInfoForm(p => ({ ...p, nombreCliente: v }))} />
                                            <Input label="RUT" value={infoForm.rutCliente} onChange={v => setInfoForm(p => ({ ...p, rutCliente: v }))} />
                                        </div>
                                        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 grid gap-3">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Ubicación</span>
                                            <Input label="Dirección" value={infoForm.direccion} onChange={v => setInfoForm(p => ({ ...p, direccion: v }))} />
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <Select
                                                    label="Región *"
                                                    options={comunasData.regions.map(r => ({ value: r.name, label: r.name }))}
                                                    value={infoForm.region}
                                                    onChange={(v) => setInfoForm(p => ({ ...p, region: v, comuna: "" }))}
                                                />
                                                <Select
                                                    label="Comuna *"
                                                    options={(comunasData.regions.find(r => r.name === infoForm.region)?.communes || []).map(c => ({ value: c.name, label: c.name }))}
                                                    value={infoForm.comuna}
                                                    onChange={(v) => setInfoForm(p => ({ ...p, comuna: v }))}
                                                    disabled={!infoForm.region}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div className="flex flex-col gap-1.5 rounded-2xl bg-surface-container-lowest/50 p-5 border border-outline-variant/10 shadow-sm transition-all hover:bg-surface-container-lowest">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Asegurado</span>
                                            <div className="space-y-0.5">
                                                <p className="text-xl font-black text-on-surface">{selected.nombreCliente}</p>
                                                {selected.emailCliente && (
                                                    <p className="text-sm font-medium text-on-surface-variant">{selected.emailCliente}</p>
                                                )}
                                                <p className="text-xs font-bold text-on-surface-variant/60">{selected.rutCliente}</p>
                                                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-wider">
                                                    <span className="material-symbols-outlined text-[14px]">{selected.esCasoAsesur ? "business" : "person"}</span>
                                                    {selected.esCasoAsesur ? "Origen: Asesur" : "Origen: Propio"}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-1.5 rounded-2xl bg-surface-container-lowest/50 p-5 border border-outline-variant/10 shadow-sm transition-all hover:bg-surface-container-lowest">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Ubicación</span>
                                            <div className="space-y-0.5">
                                                <p className="text-base font-black text-on-surface leading-tight">{selected.direccion}</p>
                                                <p className="text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-wider">
                                                    {selected.comuna}{selected.region ? `, ${selected.region}` : ""}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-1.5 rounded-2xl bg-surface-container-lowest/50 p-5 border border-outline-variant/10 shadow-sm transition-all hover:bg-surface-container-lowest md:col-span-2">
                                            <h3 className="mb-3 font-bold">Responsables</h3>
                                            <div className="grid gap-6 md:grid-cols-2">
                                                <div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Captado por</span>
                                                    <p className="mt-2 text-sm font-black">{selected.captadoPor?.nombre || "Sin registrar"}</p>
                                                    <p className="text-[11px] break-words">{selected.captadoPor?.email}</p>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Asesor Asignado</span>
                                                    <div className="mt-2 flex max-sm:flex-wrap items-center gap-3">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                            <span className="material-symbols-outlined text-xl">person</span>
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-black">{selected.asesor?.nombre || "No asignado"}</div>
                                                            <div className="text-[11px] font-medium text-on-surface-variant/60">{selected.asesor?.email || "—"}</div>
                        <ChangeAdvisor key={selected.id} caso={selected} onChanged={async (caso) => { setSelected(p => ({ ...p, asesorId: caso.asesorId, asesor: caso.asesor })); }} />
                                                        </div>
                                                    </div>
                                                </div>
                                                <CaseInspector key={selected.id} caso={selected} onChanged={({ inspectorId, inspector }, warning) => {
                                                    setSelected(p => ({ ...p, inspectorId, inspector }));
                                                    toast(warning ? "warning" : "success", "Inspector actualizado", warning || inspector.nombre);
                                                    reloadSelected();
                                                }} />
                                                <div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">Encargado de Presupuesto</span>
                                                    <div className="mt-2 flex max-sm:flex-wrap items-center gap-3">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                                                            <span className="material-symbols-outlined text-xl">payments</span>
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-black">{selected.encargadoPresupuesto?.nombre || selected.encargadoPresupuesto?.email || "Sin asignar"}</div>
                                                            <div className="text-[11px] font-medium text-on-surface-variant/60">{selected.encargadoPresupuesto ? selected.encargadoPresupuesto.email : "Al finalizar la inspección se avisará a Carlos de Beer."}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Compañía / N° Siniestro / Liquidador / Estado */}
                                {infoEdit ? (
                                    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <span className="sm:col-span-2 text-[10px] font-black uppercase tracking-widest text-primary/60">Datos del Seguro y Liquidación</span>
                                        <Input label="Compañía Seguro" value={infoForm.companiaSeguro} onChange={v => setInfoForm(p => ({ ...p, companiaSeguro: v }))} />
                                        <Input label="N° Siniestro Aseguradora" value={infoForm.numeroSiniestro} onChange={v => setInfoForm(p => ({ ...p, numeroSiniestro: v }))} />
                                        <Input label="Nombre Liquidador *" value={infoForm.nombreLiquidador} onChange={v => setInfoForm(p => ({ ...p, nombreLiquidador: v }))} />
                                        <Input label="Email Liquidador *" type="email" value={infoForm.emailLiquidador} onChange={v => setInfoForm(p => ({ ...p, emailLiquidador: v }))} />
                                        <Input label="Teléfono Liquidador" value={infoForm.telefonoLiquidador} onChange={v => setInfoForm(p => ({ ...p, telefonoLiquidador: v }))} />
                                        <Input label="Nombre Analista" value={infoForm.nombreAnalista} onChange={v => setInfoForm(p => ({ ...p, nombreAnalista: v }))} />
                                        <div className="sm:col-span-2">
                                            <Select
                                                label="Estado General"
                                                value={infoForm.estado}
                                                onChange={v => setInfoForm(p => ({ ...p, estado: v }))}
                                                options={Object.keys(EstadoSiniestroLabel).map(k => ({ value: k, label: EstadoSiniestroLabel[k] }))}
                                            />
                                        </div>
                                        {["SUPERADMIN", "MASTER"].includes(userRole) && (
                                            <div className="sm:col-span-2">
                                                <Select
                                                    label="Encargado de Presupuesto"
                                                    value={infoForm.encargadoPresupuestoId}
                                                    onChange={v => setInfoForm(p => ({ ...p, encargadoPresupuestoId: v }))}
                                                    options={[
                                                        { value: "", label: "Sin asignar" },
                                                        ...encargados.map(u => ({ value: u.id, label: `${u.nombre || u.email} (${u.rol})` }))
                                                    ]}
                                                />
                                            </div>
                                        )}
                                        <div className="sm:col-span-2 space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/70 ml-1">
                                                Abogados Asignados (Demanda)
                                            </label>

                                            {/* Selected Lawyers Pills */}
                                            <div className="flex flex-wrap gap-2 mb-2">
                                                {(infoForm.abogadosIds || []).map(id => {
                                                    const abg = allAbogados.find(a => a.id === id);
                                                    if (!abg) return null;
                                                    return (
                                                        <div key={id} className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-error/10 border border-error/20 text-xs font-bold text-error">
                                                            <span>{abg.nombre}</span>
                                                            <button
                                                                type="button"
                                                                onClick={() => setInfoForm(p => ({
                                                                    ...p,
                                                                    abogadosIds: p.abogadosIds.filter(x => x !== id)
                                                                }))}
                                                                className="hover:text-error-hover active:scale-95 transition"
                                                            >
                                                                <span className="material-symbols-outlined text-sm font-black">close</span>
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                                {(infoForm.abogadosIds || []).length === 0 && (
                                                    <span className="text-[10px] font-bold text-on-surface-variant/40 italic uppercase ml-1">
                                                        Sin abogados asignados
                                                    </span>
                                                )}
                                            </div>

                                            {/* Search Input */}
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    placeholder="Escribe para buscar o agregar abogado..."
                                                    value={abogadoSearchEdit}
                                                    onChange={e => setAbogadoSearchEdit(e.target.value)}
                                                    className="w-full h-11 px-4 rounded-xl border border-outline-variant/30 bg-surface-container-low text-xs font-bold text-on-surface outline-none focus:border-error/50 transition-colors"
                                                />
                                                {abogadoSearchEdit.trim() !== "" && (
                                                    <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto rounded-xl border border-outline-variant/20 bg-surface-container shadow-lg p-1 space-y-0.5">
                                                        {filteredAbogadosEdit.map(a => (
                                                            <button
                                                                type="button"
                                                                key={a.id}
                                                                onClick={() => {
                                                                    setInfoForm(p => ({ ...p, abogadosIds: [...(p.abogadosIds || []), a.id] }));
                                                                    setAbogadoSearchEdit("");
                                                                }}
                                                                className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-error/10 hover:text-error transition"
                                                            >
                                                                {a.nombre}
                                                            </button>
                                                        ))}
                                                        {filteredAbogadosEdit.length === 0 && (
                                                            <div className="p-2 text-center text-[10px] font-bold text-on-surface-variant/40 uppercase">
                                                                No se encontraron abogados
                                                            </div>
                                                        )}
                                                        {/* Add/Create option */}
                                                        {!allAbogados.some(a => a.nombre.toLowerCase() === abogadoSearchEdit.trim().toLowerCase()) && (
                                                            <button
                                                                type="button"
                                                                onClick={async () => {
                                                                    try {
                                                                        setBusy(true);
                                                                        const nuevo = await apiPost("/abogados", { nombre: abogadoSearchEdit.trim() });
                                                                        setAllAbogados(p => [...p, nuevo]);
                                                                        setInfoForm(p => ({ ...p, abogadosIds: [...(p.abogadosIds || []), nuevo.id] }));
                                                                        setAbogadoSearchEdit("");
                                                                    } catch (err) {
                                                                        setError("Error al crear nuevo abogado.");
                                                                    } finally {
                                                                        setBusy(false);
                                                                    }
                                                                }}
                                                                className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-black text-error bg-error/5 hover:bg-error/15 border-t border-outline-variant/10 transition flex flex-wrap items-center justify-between gap-3"
                                                            >
                                                                <span>+ Crear abogado "{abogadoSearchEdit.trim()}"</span>
                                                                <span className="material-symbols-outlined text-sm">add</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40 ml-3">Compañía</label>
                                                <div className="rounded-xl bg-surface-container-low px-3 py-2 text-sm font-bold text-on-surface/80 border border-outline-variant/5">{selected.companiaSeguro || "—"}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40 ml-3">N° Siniestro</label>
                                                <div className="rounded-xl bg-surface-container-low px-3 py-2 text-sm font-bold text-on-surface/80 border border-outline-variant/5">{selected.numeroSiniestro || "—"}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40 ml-3">Liquidador</label>
                                                <div className="rounded-xl bg-surface-container-low px-3 py-2 text-sm font-bold text-on-surface/80 border border-outline-variant/5">{selected.nombreLiquidador || "—"}</div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40 ml-3">Estado General</label>
                                                <div className="flex h-9 text-xs items-center rounded-xl bg-primary/5 px-3 font-black text-primary border border-primary/10">
                                                    {EstadoSiniestroLabel[selected.estado] || selected.estado}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid gap-6 sm:grid-cols-3 border-t border-outline-variant/10 pt-6">
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-amber-600/70 ml-3">Monto Presupuesto</label>
                                                <div className="rounded-xl bg-amber-500/5 px-3 py-2 text-sm font-black text-amber-700 border border-amber-500/10 shadow-inner">
                                                    {selected.montoPresupuesto ? `$${selected.montoPresupuesto.toLocaleString("es-CL")}` : "—"}
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-primary/70 ml-3">Monto Propuesta Liquidador</label>
                                                <div className="rounded-xl bg-primary/5 px-3 py-2 text-sm font-black text-primary border border-primary/10 shadow-inner">
                                                    {selected.montoPropuesta ? `$${selected.montoPropuesta.toLocaleString("es-CL")}` : "—"}
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-tertiary/70 ml-3">Indemnización Final</label>
                                                <div className="rounded-xl bg-tertiary/5 px-3 py-2 text-sm font-black text-tertiary border border-tertiary/10 shadow-inner">
                                                    {selected.montoIndemnizacion ? `$${selected.montoIndemnizacion.toLocaleString("es-CL")}` : "—"}
                                                </div>
                                            </div>
                                        </div>

                                        {selected.abogadosAsignados && (
                                            <div className="rounded-xl bg-error/5 p-4 border border-error/10 flex flex-wrap items-center justify-between gap-3 mt-4">
                                                <div className="space-y-1">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-error">Abogados Asignados (Demanda)</span>
                                                    <div className="text-sm font-black text-on-surface/90">{selected.abogadosAsignados}</div>
                                                </div>
                                                <span className="material-symbols-outlined text-error text-2xl">gavel</span>
                                            </div>
                                        )}

                                        {(!["CERRADO", "JUICIO_GANADO", "JUICIO_PERDIDO", "DESISTIMIENTO"].includes(selected.estado)) && (
                                            <div className="border-t border-outline-variant/10 pt-6 space-y-4">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/70 block">Acciones de Flujo / Judiciales</span>
                                                <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:gap-3 [&>button]:w-full [&>button]:min-h-12 [&>button]:justify-center sm:[&>button]:w-auto sm:[&>button]:min-h-11">
                                                    {selected.estado === "DEMANDA" && (
                                                        <button
                                                            disabled={busy}
                                                            onClick={() => setOpenJuicioModal(true)}
                                                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-primary text-on-primary hover:bg-primary-hover shadow-md transition-all active:scale-95"
                                                        >
                                                            <span className="material-symbols-outlined text-sm">gavel</span>
                                                            Cambiar a "EN JUICIO"
                                                        </button>
                                                    )}
                                                    {selected.estado === "EN_JUICIO" && (
                                                        <>
                                                            <button
                                                                disabled={busy}
                                                                onClick={() => setConfirmJuicioModal({ open: true, type: "JUICIO_GANADO" })}
                                                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-tertiary text-on-tertiary hover:bg-tertiary-hover shadow-md transition-all active:scale-95 cursor-pointer"
                                                            >
                                                                <span className="material-symbols-outlined text-sm">emoji_events</span>
                                                                🏆 Juicio Ganado
                                                            </button>
                                                            <button
                                                                disabled={busy}
                                                                onClick={() => setConfirmJuicioModal({ open: true, type: "JUICIO_PERDIDO" })}
                                                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-error text-on-error hover:bg-error-hover shadow-md transition-all active:scale-95 cursor-pointer"
                                                            >
                                                                <span className="material-symbols-outlined text-sm">gavel</span>
                                                                ❌ Juicio Perdido
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        disabled={busy}
                                                        onClick={() => setConfirmDesistirModal(true)}
                                                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 border-error text-error hover:bg-error/10 bg-error/5 shadow-lg shadow-error/10 hover:shadow-error/20 transition-all duration-200 active:scale-95 ml-auto"
                                                    >
                                                        <span className="material-symbols-outlined text-sm">block</span>
                                                        Desistir Caso
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="mt-2 min-w-0">
                                    <Tabs
                                        tab={tab}
                                        setTab={setTab}
                                        items={[
                                            { key: "antecedentes", icon: "list_alt", label: "Bitácora (Gestiones)" },
                                            { key: "fotos", icon: "photo_library", label: `Registro Visual (${selected.fotos?.length || 0})` },
                                            { key: "bitacora", icon: "edit_note", label: `Anotaciones (${selected.bitacora?.length || 0})` },
                                            { key: "docs", icon: "folder_open", label: `Expediente Documental (${selected.documentos?.length || 0})` },
                                            { key: "facturacion", icon: "account_balance_wallet", label: "Gestión Administrativa" },
                                        ]}
                                    />
                                </div>
                            </div>
                        </Section>


                        {/* Contenido Dinámico de Tabs */}
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                            {tab === "antecedentes" && (
                                <Section
                                    title="Gestión de Siniestro (Workflow)"
                                    desc="Progreso cronológico del caso y hitos de liquidación"
                                    right={
                                        <div className="flex gap-2">
                                            <button
                                                onClick={impugnar}
                                                disabled={busy}
                                                className="h-10 px-4 rounded-xl text-xs font-black uppercase tracking-wider border-2 border-amber-500 text-amber-500 hover:bg-amber-500/10 bg-amber-500/5 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-200 active:scale-95 flex items-center gap-1.5"
                                            >
                                                <span className="material-symbols-outlined text-sm">warning</span>
                                                Impugnar Informe
                                            </button>
                                        </div>
                                    }
                                >
                                    <div className="relative border-l-2 border-outline-variant/20 ml-6 pl-10 space-y-10 pb-10">
                                        {(() => {
                                            const weight = {
                                                INSPECCION: 1,
                                                PRESUPUESTO: 2,
                                                DESPACHO_ANTECEDENTES_LIQUIDADOR: 3,
                                                RECEPCION_PROPUESTA: 4,
                                                INFORME_FINAL: 5,
                                                IMPUGNACION: 6,
                                                CIERRE: 7,
                                                DESPACHO_BOLETA_INFORME_CLIENTE: 8
                                            };
                                            const sorted = [...(selected.gestiones || [])].sort((a, b) => {
                                                const wA = weight[a.tipo] || 999;
                                                const wB = weight[b.tipo] || 999;
                                                if (wA !== wB) return wA - wB;
                                                return new Date(a.creadoEn) - new Date(b.creadoEn);
                                            });
                                            return (
                                                <>
                                                    {sorted.map((g, idx) => {
                                                        const isDone = g.estado === "COMPLETADA";
                                                        const isBlocked = g.estado === "BLOQUEADA";
                                                        const isPending = g.estado === "PENDIENTE" || g.estado === "EN_PROGRESO";

                                                        const tone = isDone ? "green" : isBlocked ? "red" : isPending ? "amber" : "gray";
                                                        const isBudget = g.tipo === "PRESUPUESTO";
                                                        const canComplete = !isBudget || (
                                                            userRole === "SUPERADMIN" ||
                                                            userRole === "MASTER" ||
                                                            session?.user?.email === "cdebeer@asesoriasasesur.com" ||
                                                            (selected?.encargadoPresupuestoId && selected.encargadoPresupuestoId === userId)
                                                        );
                                                        const icon = {
                                                            INSPECCION: "hail",
                                                            PRESUPUESTO: "request_quote",
                                                            DESPACHO_ANTECEDENTES_LIQUIDADOR: "send",
                                                            RECEPCION_PROPUESTA: "fact_check",
                                                            INFORME_FINAL: "description",
                                                            IMPUGNACION: "gavel",
                                                            CIERRE: "task_alt",
                                                            DESPACHO_BOLETA_INFORME_CLIENTE: "mark_email_read"
                                                        }[g.tipo] || "assignment";

                                                        return (
                                                            <div key={g.id} className="relative group">
                                                                {/* Conector Circular */}
                                                                <div className={cls(
                                                                    "absolute -left-[51px] top-4 h-6 w-6 rounded-full border-4 border-surface shadow-md transition-all duration-500 z-10",
                                                                    isDone ? "bg-tertiary scale-110" : isBlocked ? "bg-error" : isPending ? "bg-amber-400 animate-pulse" : "bg-outline-variant"
                                                                )}>
                                                                    {isDone && <span className="material-symbols-outlined text-[12px] text-on-tertiary absolute inset-0 flex items-center justify-center font-black">check</span>}
                                                                </div>

                                                                {/* Card de Gestión */}
                                                                <div
                                                                    onClick={() => {
                                                                        if (isPending && !isBlocked && canComplete) openCompletarGestion(g);
                                                                    }}
                                                                    className={cls(
                                                                        "rounded-[2.5rem] border p-8 shadow-sm transition-all duration-500",
                                                                        isDone
                                                                            ? "border-tertiary/10 bg-surface-container-low/40 hover:shadow-xl hover:shadow-tertiary/5"
                                                                            : isPending && !isBlocked
                                                                                ? canComplete
                                                                                    ? "border-primary/20 bg-surface shadow-lg hover:shadow-primary/10 hover:-translate-y-1 cursor-pointer"
                                                                                    : "border-primary/10 bg-surface/80 opacity-80"
                                                                                : "border-outline-variant/10 bg-surface-container-lowest/50 opacity-60"
                                                                    )}
                                                                >
                                                                    <div className="flex flex-col gap-6 sm:flex-row sm:items-start justify-between">
                                                                        <div className="space-y-3">
                                                                            <div className="flex max-sm:flex-wrap items-center gap-3">
                                                                                <div className={cls(
                                                                                    "flex h-10 w-10 items-center justify-center rounded-2xl shadow-inner",
                                                                                    isDone ? "bg-tertiary/10 text-tertiary" : "bg-primary/5 text-primary"
                                                                                )}>
                                                                                    <span className="material-symbols-outlined text-xl">{icon}</span>
                                                                                </div>
                                                                                <div>
                                                                                    <h5 className="text-lg font-black text-on-surface uppercase tracking-tight">
                                                                                        {TipoGestionLabel[g.tipo] || g.tipo}
                                                                                    </h5>
                                                                                    {isDone && g.fechaTermino && (
                                                                                        <p className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest mt-0.5">
                                                                                            {fmt(g.fechaTermino)} — Completado
                                                                                        </p>
                                                                                    )}
                                                                                </div>
                                                                            </div>

                                                                            <div className="pl-1 space-y-2">
                                                                                <p className={cls(
                                                                                    "text-sm font-medium leading-relaxed",
                                                                                    isDone ? "text-on-surface-variant/70" : "text-on-surface/80"
                                                                                )}>
                                                                                    {g.observaciones || `Pendiente de ejecución para el avance del caso siniestro.`}
                                                                                </p>
                                                                                {isBlocked && (
                                                                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-error/10 text-error text-[11px] font-black uppercase">
                                                                                        <span className="material-symbols-outlined text-[14px]">lock</span>
                                                                                        Gestión Bloqueada (Hito previo pendiente)
                                                                                    </div>
                                                                                )}
                                                                                {g.tipo === "IMPUGNACION" && isPending && (
                                                                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-500/10 text-amber-600 text-[11px] font-black uppercase">
                                                                                        <span className="material-symbols-outlined text-[14px]">timer</span>
                                                                                        Bloqueo automático al día 6 de recepción
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        </div>

                                                                        <div className="flex flex-col items-end gap-3 shrink-0">
                                                                            <Pill tone={tone} className="px-4 py-1.5 text-[11px]">{EstadoGestionLabel[g.estado]}</Pill>

                                                                            {isDone && g.documentoRelacionado && (
                                                                                <div className="flex items-center gap-2">
                                                                                    <a
                                                                                        href={fileUrl(g.documentoRelacionado.urlArchivo)}
                                                                                        target="_blank"
                                                                                        rel="noreferrer"
                                                                                        onClick={e => e.stopPropagation()}
                                                                                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-high border border-outline-variant/10 text-[11px] font-black text-primary hover:bg-primary hover:text-on-primary transition-all shadow-sm"
                                                                                    >
                                                                                        <span className="material-symbols-outlined text-sm">attach_file</span>
                                                                                        VER DOCUMENTO
                                                                                    </a>
                                                                                    <Button
                                                                                        variant="secondary"
                                                                                        onClick={(e) => {
                                                                                            e.stopPropagation();
                                                                                            const paths = [];
                                                                                            if (g.tipo === "DESPACHO_ANTECEDENTES_LIQUIDADOR") {
                                                                                                const relatedDocs = selected.documentos?.filter(d => d.tipo === "ENVIO_INFORMACION_LIQUIDADOR") || [];
                                                                                                paths.push(...relatedDocs.map(d => d.urlArchivo));
                                                                                            } else if (g.documentoRelacionado?.urlArchivo) {
                                                                                                paths.push(g.documentoRelacionado.urlArchivo);
                                                                                            }
                                                                                            setEmailForm({
                                                                                                destinatarios: "",
                                                                                                cc: "",
                                                                                                asunto: `Documento: ${g.titulo || g.tipo} - Siniestro SIN-${String(selected.folio).padStart(6, "0")}`,
                                                                                                mensaje: `Adjunto documento correspondiente a: ${g.titulo || g.tipo}.\n\nSaludos.`,
                                                                                                files: [],
                                                                                                adjuntosPath: paths
                                                                                            });
                                                                                            setOpenEmail(true);
                                                                                        }}
                                                                                        className="px-3 h-10"
                                                                                        title="Enviar por correo"
                                                                                    >
                                                                                        <span className="material-symbols-outlined text-sm">forward_to_inbox</span>
                                                                                    </Button>
                                                                                </div>
                                                                            )}

                                                                            {isPending && !isBlocked && canComplete && g.tipo !== "DESPACHO_ANTECEDENTES_LIQUIDADOR" && (
                                                                                <Button
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        openCompletarGestion(g);
                                                                                    }}
                                                                                    className="h-11 px-4 sm:px-6 text-xs shadow-lg shadow-primary/20"
                                                                                >
                                                                                    Cargar y Finalizar
                                                                                </Button>
                                                                            )}
                                                                        </div>
                                                                    </div>

                                                                    {/* Lógica Específica por Tipo de Gestión (si está pendiente) */}
                                                                    {isPending && !isBlocked && g.tipo === "PRESUPUESTO" && (
                                                                        <div className="mt-6 pt-6 border-t border-outline-variant/10 flex flex-wrap items-center justify-between gap-4">
                                                                            <div className="flex flex-wrap gap-3">
                                                                                <Button
                                                                                    variant="secondary"
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        setEmailForm(p => ({
                                                                                            ...p,
                                                                                            asunto: `Presupuesto Disponible - Siniestro SIN-${String(selected.folio).padStart(6, "0")}`,
                                                                                            mensaje: `Estimado Asesor,\n\nSe ha cargado el presupuesto para el siniestro del cliente ${selected.nombreCliente}. Por favor, revisar en plataforma.\n\nMonto del Presupuesto: ${selected.montoPresupuesto ? `$${selected.montoPresupuesto.toLocaleString("es-CL")}` : "No especificado"}\n\nSaludos.`
                                                                                        }));
                                                                                        setOpenEmail(true);
                                                                                    }}
                                                                                    className="h-9 px-4 text-[10px]"
                                                                                >
                                                                                    <span className="material-symbols-outlined text-sm">alternate_email</span>
                                                                                    Avisar al Asesor
                                                                                </Button>
                                                                            </div>

                                                                            {(userRole === "SUPERADMIN" || userRole === "MASTER" || session?.user?.email === "cdebeer@asesoriasasesur.com") && (
                                                                                <BudgetAssigneeSelect
                                                                                    users={encargados}
                                                                                    value={selected?.encargadoPresupuestoId || ""}
                                                                                    onChange={updateBudgetAssignee}
                                                                                    disabled={busy}
                                                                                />
                                                                            )}
                                                                        </div>
                                                                    )}

                                                                    {isPending && !isBlocked && g.tipo === "DESPACHO_ANTECEDENTES_LIQUIDADOR" && (
                                                                        <div className="mt-6 pt-6 border-t border-outline-variant/10 flex flex-col gap-4">
                                                                            {(!selected.nombreLiquidador?.trim() || !selected.emailLiquidador?.trim()) && (
                                                                                <div className="flex items-center gap-2 text-xs font-bold text-error bg-error/5 p-3 rounded-xl border border-error/10 w-fit">
                                                                                    <span className="material-symbols-outlined text-sm">warning</span>
                                                                                    <span>Falta registrar el liquidador (Nombre y Email) en los datos generales.</span>
                                                                                </div>
                                                                            )}
                                                                            <div className="flex flex-wrap gap-3">
                                                                                <Button
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        if (!selected.nombreLiquidador?.trim() || !selected.emailLiquidador?.trim()) {
                                                                                            setLiquidadorFormModal({
                                                                                                open: true,
                                                                                                nombreLiquidador: selected.nombreLiquidador || "",
                                                                                                emailLiquidador: selected.emailLiquidador || "",
                                                                                                gestion: g
                                                                                            });
                                                                                            return;
                                                                                        }
                                                                                        setEmailGestion(g);
                                                                                        const allDocs = selected.documentos?.map(d => d.urlArchivo) || [];
                                                                                        setEmailForm({
                                                                                            destinatarios: selected.emailLiquidador || "",
                                                                                            cc: "",
                                                                                            asunto: `SINIESTRO ${selected.numeroSiniestro || ""}`,
                                                                                            mensaje: `Estimado ${selected.nombreLiquidador || "Liquidador"},\n\nAdjunto enviamos antecedentes para el proceso de liquidación del siniestro N° ${selected.numeroSiniestro || ""}.\n\nQuedamos a su disposición.`,
                                                                                            files: [],
                                                                                            adjuntosPath: allDocs
                                                                                        });
                                                                                        setOpenEmail(true);
                                                                                    }}
                                                                                    className="h-11 px-4 sm:px-6 text-xs shadow-lg shadow-primary/20"
                                                                                >
                                                                                    <span className="material-symbols-outlined text-sm">forward_to_inbox</span>
                                                                                    ENVIAR ANTECEDENTES
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    )}

                                                                    {isPending && !isBlocked && g.tipo === "RECEPCION_PROPUESTA" && (() => {
                                                                        const rejections = selected.documentos?.filter(d => d.tipo === "OTRO" && d.titulo?.startsWith("Correo Rechazo:")) || [];
                                                                        return (
                                                                            <div className="mt-6 pt-6 border-t border-outline-variant/10 flex flex-wrap gap-3">
                                                                                <Button
                                                                                    variant="secondary"
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        setRechazoPropuestaModal({
                                                                                            open: true,
                                                                                            observaciones: "",
                                                                                            file: null,
                                                                                            gestion: g
                                                                                        });
                                                                                    }}
                                                                                    className="h-11 px-4 sm:px-6 text-xs text-error hover:bg-error/5 hover:text-error border-error/20"
                                                                                >
                                                                                    <span className="material-symbols-outlined text-sm mr-1">cancel</span>
                                                                                    Rechazar Propuesta
                                                                                </Button>

                                                                                {rejections.length > 0 && (
                                                                                    <Button
                                                                                        variant="secondary"
                                                                                        onClick={(e) => {
                                                                                            e.stopPropagation();
                                                                                            const lastDoc = rejections[rejections.length - 1];
                                                                                            viewRejection(lastDoc);
                                                                                        }}
                                                                                        className="h-11 px-4 sm:px-6 text-xs text-primary border-primary/20"
                                                                                    >
                                                                                        <span className="material-symbols-outlined text-sm mr-1">visibility</span>
                                                                                        Ver Correo Rechazo
                                                                                    </Button>
                                                                                )}

                                                                                {rejections.length >= 2 && (
                                                                                    <Button
                                                                                        onClick={async (e) => {
                                                                                            e.stopPropagation();
                                                                                            if (confirm("¿Estás seguro de que deseas dar por terminado el proceso de propuesta sin aceptación? Esto desbloqueará las siguientes etapas.")) {
                                                                                                setBusy(true);
                                                                                                try {
                                                                                                    const fd = new FormData();
                                                                                                    fd.append("tipoDoc", "PROPUESTA_LIQUIDADOR");
                                                                                                    fd.append("tituloDoc", "Propuesta Rechazada Definitivamente");
                                                                                                    fd.append("observaciones", "Se finaliza el proceso de propuesta tras múltiples rechazos.");
                                                                                                    fd.append("aceptado", "false");
                                                                                                    await apiPostForm(`/siniestros/${id}/gestiones/${g.id}/completar`, fd);
                                                                                                    await reloadSelected();
                                                                                                    setInfoSaved("Proceso finalizado.");
                                                                                                    setTimeout(() => setInfoSaved(null), 2000);
                                                                                                } catch (err) {
                                                                                                    setError(err?.response?.data?.error || "Error al finalizar proceso.");
                                                                                                } finally {
                                                                                                    setBusy(false);
                                                                                                }
                                                                                            }
                                                                                        }}
                                                                                        className="h-11 px-4 sm:px-6 text-xs bg-amber-600 text-white hover:bg-amber-700 shadow-md border-0"
                                                                                    >
                                                                                        <span className="material-symbols-outlined text-sm mr-1">done_all</span>
                                                                                        Finalizar Sin Aceptación
                                                                                    </Button>
                                                                                )}
                                                                            </div>
                                                                        );
                                                                    })()}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}

                                                    {/* Botón para Nueva Gestión */}
                                                    <div className="relative group pt-4">
                                                        <div className="absolute -left-[51px] top-6 h-6 w-6 rounded-full border-4 border-surface shadow-md bg-surface-container-high z-10 flex items-center justify-center">
                                                            <span className="material-symbols-outlined text-[14px] text-on-surface-variant">add</span>
                                                        </div>
                                                        <div className="rounded-[2.5rem] border-2 border-dashed border-outline-variant/20 bg-surface-container-low/20 p-4 sm:p-8 flex flex-col items-center justify-center gap-4 transition hover:border-primary/40 hover:bg-primary/5">
                                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-container-high text-on-surface-variant">
                                                                <span className="material-symbols-outlined text-2xl">more_time</span>
                                                            </div>
                                                            <div className="text-center">
                                                                <h5 className="text-sm font-black text-on-surface uppercase tracking-widest">Nueva Gestión Personalizada</h5>
                                                                <p className="text-xs font-medium text-on-surface-variant/60 mt-1">¿Necesitas agregar un paso extra en este caso?</p>
                                                            </div>
                                                            <div className="grid gap-4 w-full max-w-2xl mt-4 sm:grid-cols-12 items-end">
                                                                <div className="sm:col-span-4">
                                                                    <Input label="Título" value={newGestion.titulo} onChange={(v) => setNewGestion((p) => ({ ...p, titulo: v }))} placeholder="Ej: Visita adicional..." />
                                                                </div>
                                                                <div className="sm:col-span-6">
                                                                    <Input label="Notas" value={newGestion.observaciones} onChange={(v) => setNewGestion((p) => ({ ...p, observaciones: v }))} placeholder="Detalles de la gestión..." />
                                                                </div>
                                                                <div className="sm:col-span-2">
                                                                    <Button onClick={crearGestionPers} disabled={busy || !newGestion.titulo} className="w-full h-[52px]">Programar</Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </div>
                                </Section>
                            )}

                            {tab === "bitacora" && (
                                <Section title="Bitácora de Eventos" desc="Historial de seguimiento">
                                    <div className="mb-8 rounded-3xl border border-outline-variant/10 bg-surface-container-high/10 p-4 sm:p-6">
                                        <h4 className="mb-4 text-xs font-black uppercase tracking-widest text-primary/60">Registrar Evento</h4>
                                        <div className="grid gap-4 lg:grid-cols-2">
                                            <Input label="Título" value={bitForm.titulo} onChange={(v) => setBitForm((p) => ({ ...p, titulo: v }))} />
                                            <div className="flex items-end pb-1.5">
                                                <Button onClick={addEvento} className="w-full h-12">Guardar Nota</Button>
                                            </div>
                                            <div className="lg:col-span-2">
                                                <Textarea label="Detalle" value={bitForm.detalle} onChange={(v) => setBitForm((p) => ({ ...p, detalle: v }))} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="relative border-l-2 border-outline-variant/30 ml-4 pl-8 space-y-8">
                                        {selected.bitacora?.map(ev => {
                                            const editing = !!editEvento[ev.id];
                                            const ef = editEvento[ev.id] || {};
                                            return (
                                                <div key={ev.id} className="relative group">
                                                    <div className={cls("absolute -left-[41px] top-1 h-5 w-5 rounded-full border-4 border-surface shadow-sm transition-colors", ev.completado ? "bg-primary" : "bg-amber-400")}></div>
                                                    <div className={cls("rounded-2xl border p-6 shadow-sm transition-all", editing ? "border-primary/30 bg-primary/5" : "border-outline-variant/10 bg-surface-container-lowest/50")}>
                                                        {editing ? (
                                                            <div className="space-y-3">
                                                                <Input
                                                                    label="Título del evento"
                                                                    value={ef.titulo}
                                                                    onChange={v => setEditEvento(p => ({ ...p, [ev.id]: { ...p[ev.id], titulo: v } }))}
                                                                />
                                                                <Textarea
                                                                    label="Detalle"
                                                                    value={ef.detalle}
                                                                    onChange={v => setEditEvento(p => ({ ...p, [ev.id]: { ...p[ev.id], detalle: v } }))}
                                                                />
                                                                <div className="flex justify-end gap-3 pt-1">
                                                                    <Button variant="secondary" onClick={() => closeEditEvento(ev.id)} disabled={busy} className="h-9 px-4 text-xs">
                                                                        Cancelar
                                                                    </Button>
                                                                    <Button onClick={() => saveEditEvento(ev.id)} disabled={busy} className="h-9 px-5 text-xs">
                                                                        <span className="material-symbols-outlined text-sm">save</span>
                                                                        {busy ? "Guardando..." : "Guardar"}
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start justify-between">
                                                                    <div className="space-y-1">
                                                                        <h5 className="text-base font-black text-on-surface uppercase">{ev.titulo}</h5>
                                                                        <p className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-widest">{fmt(ev.creadoEn)}</p>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 shrink-0">
                                                                        {!["Asignación de inspector", "Cambio de inspector"].includes(ev.titulo) && <button
                                                                            onClick={() => openEditEvento(ev)}
                                                                            title="Editar evento"
                                                                            className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-primary opacity-0 group-hover:opacity-100 transition hover:bg-primary/15"
                                                                        >
                                                                            <span className="material-symbols-outlined text-base">edit</span>
                                                                        </button>}
                                                                        <Pill tone={ev.completado ? "green" : "amber"}>{ev.completado ? "Resuelto" : "Pendiente"}</Pill>
                                                                    </div>
                                                                </div>
                                                                {ev.detalle && <p className="mt-4 rounded-xl bg-primary/5 p-4 text-sm font-bold text-on-surface-variant/80 italic leading-relaxed">"{ev.detalle}"</p>}
                                                                {!ev.completado && <div className="mt-4 flex justify-end"><Button variant="secondary" onClick={() => completarEvento(ev.id)} className="h-9 px-4 text-xs">Cerrar Evento</Button></div>}
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </Section>
                            )}

                            {tab === "fotos" && (
                                <Section title="Galería del Caso" desc="Evidencias capturadas en terreno">
                                    <PhotoSectorComments photos={selected.fotos} />
                                    {!selected.fotos?.length && (
                                        <p className="text-center text-sm font-bold text-on-surface-variant/40 py-12">Sin fotos registradas.</p>
                                    )}
                                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {selected.fotos?.map(f => {
                                            const editing = !!editFoto[f.id];
                                            const ef = editFoto[f.id] || {};
                                            return (
                                                <div key={f.id} className={cls(
                                                    "group relative overflow-hidden rounded-[2.5rem] border shadow-lg transition-all",
                                                    editing ? "border-primary/40 aspect-auto p-5 bg-surface-container-lowest" : "border-outline-variant/10 bg-surface-container-lowest"
                                                )}>
                                                    {editing ? (
                                                        /* ── Modo edición foto ── */
                                                        <div className="space-y-3">
                                                            <div className="flex max-sm:flex-wrap items-center gap-3 mb-2">
                                                                {/* Preview: nueva o actual */}
                                                                <div className="relative h-20 w-20 rounded-2xl overflow-hidden border-2 border-outline-variant/20 shrink-0">
                                                                    <img
                                                                        src={ef.file ? URL.createObjectURL(ef.file) : fileUrl(f.urlArchivo)}
                                                                        className="h-full w-full object-cover"
                                                                    />
                                                                    {ef.file && (
                                                                        <div className="absolute inset-0 flex items-center justify-center bg-primary/50">
                                                                            <span className="material-symbols-outlined text-white text-base">swap_horiz</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-xs font-black uppercase tracking-widest text-primary/60">Editando foto</p>
                                                                    <p className="text-sm font-bold text-on-surface truncate">{f.titulo || "Sin título"}</p>
                                                                    {ef.file && (
                                                                        <p className="text-[10px] font-bold text-primary mt-0.5 truncate">↳ {ef.file.name}</p>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <Input
                                                                label="Título"
                                                                value={ef.titulo}
                                                                onChange={v => setEditFoto(p => ({ ...p, [f.id]: { ...p[f.id], titulo: v } }))}
                                                            />
                                                            <Select
                                                                label="Sección de la casa"
                                                                value={ef.parteCasa}
                                                                onChange={v => setEditFoto(p => ({ ...p, [f.id]: { ...p[f.id], parteCasa: v } }))}
                                                                options={Object.keys(ParteCasaLabel).map(k => ({ value: k, label: ParteCasaLabel[k] }))}
                                                            />

                                                            {/* Zone reemplazo imagen */}
                                                            <div className="space-y-1.5">
                                                                <span className="text-[11px] font-black uppercase tracking-wider text-on-surface-variant/60">
                                                                    Reemplazar imagen (opcional)
                                                                </span>
                                                                <label className={`flex items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-3 cursor-pointer transition ${ef.file ? "border-primary/50 bg-primary/5" : "border-outline-variant/30 hover:border-primary/30 hover:bg-primary/5"
                                                                    }`}>
                                                                    <input
                                                                        type="file"
                                                                        accept="image/*"
                                                                        className="hidden"
                                                                        onChange={e => {
                                                                            const file = e.target.files?.[0] || null;
                                                                            setEditFoto(p => ({ ...p, [f.id]: { ...p[f.id], file } }));
                                                                        }}
                                                                    />
                                                                    <span className="material-symbols-outlined text-xl text-on-surface-variant/50">add_photo_alternate</span>
                                                                    <span className="text-xs font-black uppercase tracking-wider text-on-surface-variant/50">
                                                                        {ef.file ? "Cambiar selección" : "Seleccionar imagen"}
                                                                    </span>
                                                                </label>
                                                                {ef.file && (
                                                                    <button
                                                                        onClick={() => setEditFoto(p => ({ ...p, [f.id]: { ...p[f.id], file: null } }))}
                                                                        className="text-[10px] font-black text-error/60 hover:text-error transition uppercase tracking-wider"
                                                                    >
                                                                        ✕ Quitar nueva imagen
                                                                    </button>
                                                                )}
                                                            </div>

                                                            <div className="flex justify-end gap-3 pt-2">
                                                                <Button variant="secondary" onClick={() => closeEditFoto(f.id)} disabled={busy} className="h-9 px-4 text-xs">
                                                                    Cancelar
                                                                </Button>
                                                                <Button onClick={() => saveFotoEdit(f.id)} disabled={busy} className="h-9 px-5 text-xs">
                                                                    <span className="material-symbols-outlined text-sm">save</span>
                                                                    {busy ? "Guardando..." : "Guardar"}
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        /* ── Vista normal foto ── */
                                                        <>
                                                            <img src={fileUrl(f.urlArchivo)} alt={ParteCasaLabel[f.parteCasa] || f.parteCasa} className="aspect-[4/3] w-full object-cover" />
                                                            <div className="bg-surface-container-highest p-4 sm:p-6 flex flex-col justify-end">
                                                                <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">{ParteCasaLabel[f.parteCasa] || f.parteCasa}</p>
                                                                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-on-surface">{f.titulo || "Sin comentario"}</p>
                                                                <div className="mt-4 flex items-center gap-2">
                                                                    <a href={fileUrl(f.urlArchivo)} target="_blank" className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary transition-all hover:bg-primary hover:text-on-primary">
                                                                        <span className="material-symbols-outlined text-xl">zoom_in</span>
                                                                    </a>
                                                                    {canEditDocs(selected) && (
                                                                        <>
                                                                            <button
                                                                                onClick={() => openEditFoto(f)}
                                                                                title="Editar foto"
                                                                                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary transition-all hover:bg-primary hover:text-on-primary"
                                                                            >
                                                                                <span className="material-symbols-outlined text-xl">edit</span>
                                                                            </button>
                                                                            <button
                                                                                onClick={() => deleteFoto(f.id)}
                                                                                title="Eliminar foto"
                                                                                disabled={busy}
                                                                                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary transition-all hover:bg-error hover:text-on-error"
                                                                            >
                                                                                <span className="material-symbols-outlined text-xl">delete</span>
                                                                            </button>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </Section>
                            )}

                            {tab === "docs" && (
                                <Section title="Documentación de Respaldo" desc="Archivos del expediente">
                                    <div className="mb-10 rounded-[2.5rem] border border-outline-variant/10 bg-surface-container-high/10 p-10">
                                        <Select label="Tipo" value={docForm.tipo} onChange={v => setDocForm(p => ({ ...p, tipo: v }))} options={Object.keys(TipoDocumentoLabel).map(k => ({ value: k, label: TipoDocumentoLabel[k] }))} />
                                        <div className="mt-6 grid gap-6 md:grid-cols-2">
                                            <Input label="Nombre Personalizado" value={docForm.titulo} onChange={v => setDocForm(p => ({ ...p, titulo: v }))} />
                                            <div className="relative rounded-2xl border-2 border-dashed border-outline-variant/30 p-4 h-[52px] flex items-center justify-center hover:bg-primary/5 transition-colors cursor-pointer">
                                                <input type="file" onChange={e => setDocForm(p => ({ ...p, file: e.target.files[0] }))} className="absolute inset-0 opacity-0 cursor-pointer" />
                                                <span className="text-[10px] font-black uppercase tracking-widest">{docForm.file ? docForm.file.name : "Seleccionar Archivo"}</span>
                                            </div>
                                        </div>
                                        <Button onClick={addDocumento} className="mt-8 w-full h-14">Subir Documento</Button>
                                    </div>
                                    <div className="grid gap-4">
                                        {selected.documentos?.map(d => (
                                            <div key={d.id} className="flex items-center gap-6 rounded-[2rem] border border-outline-variant/10 bg-surface-container-lowest/50 p-4 sm:p-6 transition-all hover:border-primary/20 hover:shadow-lg">
                                                <div className="h-14 w-14 shrink-0 rounded-2xl bg-surface-container-high flex items-center justify-center text-primary shadow-inner">
                                                    <span className="material-symbols-outlined text-3xl">draft</span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-lg font-black text-on-surface truncate">{TipoDocumentoLabel[d.tipo]}</p>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-primary/60">{d.titulo || "Documento"}</p>
                                                </div>
                                                <div className="flex items-center gap-2 shrink-0">
                                                    {canEditDocs(selected) && (
                                                        <button
                                                            onClick={() => setEditDocModal({ open: true, doc: d, newFile: null, newTitulo: d.titulo || "" })}
                                                            title="Reemplazar documento"
                                                            className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-500/20 bg-amber-500/5 text-amber-600 transition hover:bg-amber-500/20"
                                                        >
                                                            <span className="material-symbols-outlined text-xl">swap_horiz</span>
                                                        </button>
                                                    )}
                                                    <Button
                                                        variant="secondary"
                                                        onClick={() => {
                                                            setEmailForm({
                                                                destinatarios: "",
                                                                cc: "",
                                                                asunto: `Documento: ${d.titulo || d.tipo} - Siniestro SIN-${String(selected.folio).padStart(6, "0")}`,
                                                                mensaje: `Adjunto documento correspondiente a: ${d.titulo || d.tipo}.\n\nSaludos.`,
                                                                files: [],
                                                                adjuntosPath: [d.urlArchivo]
                                                            });
                                                            setOpenEmail(true);
                                                        }}
                                                        className="h-11 w-11 rounded-full p-0"
                                                        title="Enviar por correo"
                                                    >
                                                        <span className="material-symbols-outlined text-[18px]">forward_to_inbox</span>
                                                    </Button>
                                                    <Button variant="secondary" onClick={() => window.open(fileUrl(d.urlArchivo))} className="h-11 w-11 rounded-full p-0" title="Descargar">
                                                        <span className="material-symbols-outlined">download</span>
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {tab === "facturacion" && (() => {
                                let informeFinalDate = null;
                                if (selected?.gestiones) {
                                    const inf = selected.gestiones.find(g => g.tipo === "INFORME_FINAL" && g.estado === "COMPLETADA");
                                    if (inf) informeFinalDate = new Date(inf.fechaTermino || inf.actualizadoEn);
                                }
                                let daysPassed = 0;
                                let isDelayed = false;
                                let showTimer = false;

                                // Timer general si no se ha cerrado la facturación total
                                if (informeFinalDate && factForm.estadoFacturacion !== "ENVIADO_CLIENTE" && factForm.estadoFacturacion !== "PAGADO") {
                                    showTimer = true;
                                    daysPassed = Math.floor((new Date() - informeFinalDate) / (1000 * 60 * 60 * 24));
                                    isDelayed = daysPassed > 5;
                                }

                                return (
                                    <div className="space-y-10">
                                        <Section title="Estructura de Cobro" desc="Definición de indemnización y estados globales">
                                            {showTimer && (
                                                <div className={`mb-6 rounded-2xl border p-4 flex items-center gap-4 shadow-lg ${isDelayed ? "border-error/30 bg-error/10 text-error" : "border-primary/20 bg-primary/5 text-primary"}`}>
                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20">
                                                        <span className="material-symbols-outlined text-2xl">{isDelayed ? "warning" : "schedule"}</span>
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-black uppercase tracking-widest">{isDelayed ? "Alerta de Facturación" : "Plazo de Cobro Activo"}</span>
                                                        <span className="text-xs font-bold opacity-80 mt-1">Han pasado {daysPassed} días desde el Informe Final.</span>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="rounded-2xl sm:rounded-[3rem] border border-outline-variant/10 bg-surface-container-high/10 p-4 sm:p-8 lg:p-10">
                                                <div className="grid gap-8">
                                                    <div className="grid gap-6 sm:grid-cols-2">
                                                        <Input label="Indemnización Total del Siniestro (CLP)" type="number"
                                                            value={factForm.montoIndemnizacion}
                                                            onChange={(v) => setFactForm(prev => ({ ...prev, montoIndemnizacion: v }))}
                                                        />
                                                        <Select label="Estado Global de Facturación" value={factForm.estadoFacturacion} onChange={v => setFactForm(p => ({ ...p, estadoFacturacion: v }))} options={Object.keys(EstadoFacturacionLabel).map(k => ({ value: k, label: EstadoFacturacionLabel[k] }))} />
                                                    </div>
                                                    <Textarea label="Notas Administrativas Generales" value={factForm.notasFacturacion} onChange={v => setFactForm(p => ({ ...p, notasFacturacion: v }))} />
                                                    <div className="grid w-full min-w-0 grid-cols-1 gap-3 border-t border-outline-variant/10 pt-4 sm:pt-8 sm:flex sm:flex-wrap sm:justify-end [&>button]:w-full [&>button]:min-w-0 [&>button]:min-h-12 [&>button]:px-4 [&>button]:whitespace-normal [&>button]:break-normal sm:[&>button]:w-auto">
                                                        <Button variant="secondary" onClick={marcarPagado}>Marcar Todo como Pagado</Button>
                                                        <Button onClick={saveFacturacion} className="sm:px-8">Guardar Definición General</Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </Section>

                                        <Section title="Registro de Pagos y Boletas" desc="Gestión de cobros parciales por hitos">
                                            {/* Formulario Nuevo Pago */}
                                            <div className="mb-8 rounded-[2.5rem] border border-primary/20 bg-primary/5 p-10">
                                                <h4 className="text-sm font-black uppercase tracking-widest text-primary mb-6">Registrar Nuevo Cobro</h4>

                                                {/* Mensajes de Feedback Localizado */}
                                                {(pagoErr || pagoSuccess) && (
                                                    <div className={cls(
                                                        "mb-8 p-6 rounded-3xl flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-300",
                                                        pagoErr ? "bg-error/10 border border-error/20 text-error" : "bg-primary/10 border border-primary/20 text-primary"
                                                    )}>
                                                        <span className="material-symbols-outlined mt-0.5">
                                                            {pagoErr ? "error" : "check_circle"}
                                                        </span>
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-xs font-black uppercase tracking-widest leading-none">
                                                                {pagoErr ? "Error en Registro" : "Acción Exitosa"}
                                                            </span>
                                                            <span className="text-sm font-bold opacity-90">{pagoErr || pagoSuccess}</span>
                                                        </div>
                                                        <button
                                                            onClick={() => { setPagoErr(null); setPagoSuccess(null); }}
                                                            className="ml-auto opacity-50 hover:opacity-100 transition-opacity"
                                                        >
                                                            <span className="material-symbols-outlined text-sm">close</span>
                                                        </button>
                                                    </div>
                                                )}

                                                <div className="grid gap-6">
                                                    <div className="grid gap-6 sm:grid-cols-3">
                                                        <Input label="% de Cobro" type="number" value={nuevoPago.porcentajeCobro}
                                                            onChange={(v) => {
                                                                setPagoErr(null); // Limpiar error al tipear
                                                                let p = Number(v);
                                                                if (p > 100) p = 100;
                                                                const m = Number(factForm.montoIndemnizacion);
                                                                const calc = (m && p) ? Math.trunc(m * (p / 100)) : "";
                                                                setNuevoPago(prev => ({ ...prev, porcentajeCobro: v, montoHonorarios: String(calc) }));
                                                            }}
                                                        />
                                                        <Input label="Monto Honorarios (Calculado)" type="number" value={nuevoPago.montoHonorarios}
                                                            onChange={(v) => setNuevoPago(prev => ({ ...prev, montoHonorarios: v }))}
                                                        />
                                                        <div className="flex flex-col gap-2 justify-center">
                                                            <label className="flex max-sm:flex-wrap items-center gap-3 cursor-pointer">
                                                                <div className={cls(
                                                                    "flex h-6 w-6 items-center justify-center rounded border transition",
                                                                    nuevoPago.estadoFacturacion === 'PAGADO' ? "bg-primary border-primary text-on-primary" : "border-outline-variant text-transparent"
                                                                )}>
                                                                    <span className="material-symbols-outlined text-[16px] font-bold">check</span>
                                                                </div>
                                                                <input
                                                                    type="checkbox"
                                                                    className="hidden"
                                                                    checked={nuevoPago.estadoFacturacion === 'PAGADO'}
                                                                    onChange={(e) => {
                                                                        const isChecked = e.target.checked;
                                                                        const today = new Date().toISOString().slice(0, 10);
                                                                        setNuevoPago(p => ({
                                                                            ...p,
                                                                            estadoFacturacion: isChecked ? 'PAGADO' : 'PENDIENTE',
                                                                            fechaPago: isChecked ? (p.fechaPago || today) : '',
                                                                            fechaEnvioBoleta: ''
                                                                        }));
                                                                    }}
                                                                />
                                                                <span className="text-sm font-bold text-on-surface">¿Pagado?</span>
                                                            </label>
                                                        </div>
                                                    </div>

                                                    {nuevoPago.estadoFacturacion === 'PAGADO' && (
                                                        <div className="grid gap-6 sm:grid-cols-2 animate-in fade-in slide-in-from-top-1">
                                                            <Input label="Fecha Pago" type="date" value={nuevoPago.fechaPago} onChange={v => setNuevoPago(p => ({ ...p, fechaPago: v }))} />
                                                        </div>
                                                    )}
                                                    <Input label="Nota del pago (Hito)" value={nuevoPago.notas} onChange={v => setNuevoPago(p => ({ ...p, notas: v }))} placeholder="Ej: Pago hito 1..." />

                                                    <div className="space-y-1.5">
                                                        <span className="text-[11px] font-black uppercase tracking-wider text-on-surface-variant/60">Comprobante de pago (Opcional)</span>
                                                        <label className={cls(
                                                            "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 cursor-pointer transition",
                                                            nuevoPago.file ? "border-primary/50 bg-primary/5" : "border-outline-variant/30 hover:border-primary/30 hover:bg-primary/5"
                                                        )}>
                                                            <input type="file" accept="application/pdf,image/*" className="hidden" onChange={e => setNuevoPago(p => ({ ...p, file: e.target.files?.[0] || null }))} />
                                                            {nuevoPago.file ? (
                                                                <div className="flex items-center gap-2 text-primary text-xs font-black">
                                                                    <span className="material-symbols-outlined text-base">check_circle</span>
                                                                    {nuevoPago.file.name}
                                                                </div>
                                                            ) : (
                                                                <div className="flex items-center gap-2 text-on-surface-variant/40">
                                                                    <span className="material-symbols-outlined text-xl">upload_file</span>
                                                                    <span className="text-[11px] font-black uppercase tracking-wider">Clic para adjuntar</span>
                                                                </div>
                                                            )}
                                                        </label>
                                                    </div>

                                                    <Button onClick={addPagoCaso} disabled={busy} className="w-full h-14">Agregar Tramo de Pago</Button>
                                                </div>
                                            </div>

                                            {/* Listado de Pagos */}
                                            <div className="grid gap-4">
                                                {selected?.pagos?.length > 0 && (
                                                    <div className="flex justify-between items-center px-4 sm:px-8 py-4 bg-surface-container-low rounded-2xl border border-outline-variant/10">
                                                        <span className="text-xs font-black uppercase tracking-widest opacity-60">Total Facturado</span>
                                                        <div className="flex max-sm:flex-wrap items-center gap-3">
                                                            <div className="w-48 h-2 bg-outline-variant/20 rounded-full overflow-hidden">
                                                                <div
                                                                    className={cls("h-full transition-all", (selected?.pagos?.reduce((acc, p) => acc + (p.porcentajeCobro || 0), 0) || 0) > 100 ? "bg-error" : "bg-primary")}
                                                                    style={{ width: `${Math.min(100, selected?.pagos?.reduce((acc, p) => acc + (p.porcentajeCobro || 0), 0) || 0)}%` }}
                                                                />
                                                            </div>
                                                            <span className={cls("text-sm font-black", (selected?.pagos?.reduce((acc, p) => acc + (p.porcentajeCobro || 0), 0) || 0) > 100 ? "text-error" : "text-primary")}>
                                                                {selected?.pagos?.reduce((acc, p) => acc + (p.porcentajeCobro || 0), 0) || 0}%
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                                {!selected?.pagos?.length && (
                                                    <p className="text-center text-sm font-bold opacity-30 py-10">No hay pagos registrados aún.</p>
                                                )}
                                                {selected?.pagos?.map((p, idx) => {
                                                    const editing = !!editPago[p.id];
                                                    const ep = editPago[p.id] || {};

                                                    // Calcular mora: más de 5 días en ENVIADO_CLIENTE sin pago
                                                    const fechaEnvio = p.fechaEnvioCliente || p.fechaEnvioBoleta;
                                                    const enMora = p.estadoFacturacion === "ENVIADO_CLIENTE" && fechaEnvio &&
                                                        (new Date() - new Date(fechaEnvio)) / (1000 * 60 * 60 * 24) > 5;

                                                    // Sin boleta: ya pagado pero sin boleta emitida
                                                    const sinBoleta = p.estadoFacturacion === "PAGADO" && !p.boletaEmitida;

                                                    return (
                                                        <div key={p.id} className={cls(
                                                            "flex flex-col gap-6 rounded-[2.5rem] border p-8 transition-all",
                                                            enMora ? "border-error/30 bg-error/5" :
                                                                editing ? "border-primary/40 bg-surface-container-lowest shadow-xl" : "border-outline-variant/10 bg-surface-container-lowest/50 hover:shadow-lg"
                                                        )}>
                                                            <div className="flex gap-6">
                                                                <div className={cls(
                                                                    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-primary",
                                                                    enMora ? "bg-error/10 text-error" : "bg-primary/10"
                                                                )}>
                                                                    <span className="font-black text-xl">{idx + 1}</span>
                                                                </div>

                                                                {editing ? (
                                                                    /* MODO EDICIÓN */
                                                                    <div className="flex-1 min-w-0 space-y-6">
                                                                        <div className="grid gap-6 sm:grid-cols-3">
                                                                            <Input label="% de Cobro" type="number" value={ep.porcentajeCobro}
                                                                                onChange={v => setEditPago(prev => ({ ...prev, [p.id]: { ...prev[p.id], porcentajeCobro: v, montoHonorarios: String(Math.trunc(Number(factForm.montoIndemnizacion) * (Number(v) / 100))) } }))}
                                                                            />
                                                                            <Input label="Monto Honorarios" type="number" value={ep.montoHonorarios}
                                                                                onChange={v => setEditPago(prev => ({ ...prev, [p.id]: { ...prev[p.id], montoHonorarios: v } }))}
                                                                            />
                                                                            <Select label="Estado" value={ep.estadoFacturacion} onChange={v => setEditPago(prev => ({ ...prev, [p.id]: { ...prev[p.id], estadoFacturacion: v } }))} options={Object.keys(EstadoFacturacionLabel).map(k => ({ value: k, label: EstadoFacturacionLabel[k] }))} />
                                                                        </div>
                                                                        <div className="grid gap-6 sm:grid-cols-2">
                                                                            <Input label="Fecha Pago" type="date" value={toDateInput(ep.fechaPago)} onChange={v => setEditPago(prev => ({ ...prev, [p.id]: { ...prev[p.id], fechaPago: v } }))} />
                                                                        </div>

                                                                        <div className="space-y-1.5">
                                                                            <span className="text-[11px] font-black uppercase tracking-wider text-on-surface-variant/60">
                                                                                {p.urlComprobante ? "Reemplazar Comprobante" : "Adjuntar Comprobante"}
                                                                            </span>
                                                                            <label className={cls(
                                                                                "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 cursor-pointer transition",
                                                                                ep.file ? "border-primary/50 bg-primary/5" : "border-outline-variant/30 hover:border-primary/30 hover:bg-primary/5"
                                                                            )}>
                                                                                <input type="file" accept="application/pdf,image/*" className="hidden" onChange={e => setEditPago(prev => ({ ...prev, [p.id]: { ...prev[p.id], file: e.target.files?.[0] || null } }))} />
                                                                                {ep.file ? (
                                                                                    <div className="flex items-center gap-2 text-primary text-xs font-black">
                                                                                        <span className="material-symbols-outlined text-base">check_circle</span>
                                                                                        {ep.file.name}
                                                                                    </div>
                                                                                ) : (
                                                                                    <div className="flex items-center gap-2 text-on-surface-variant/40">
                                                                                        <span className="material-symbols-outlined text-xl">upload_file</span>
                                                                                        <span className="text-[11px] font-black uppercase tracking-wider">
                                                                                            {p.urlComprobante ? "Clic para cambiar archivo" : "Clic para adjuntar"}
                                                                                        </span>
                                                                                    </div>
                                                                                )}
                                                                            </label>
                                                                            {ep.file && (
                                                                                <button onClick={() => setEditPago(prev => ({ ...prev, [p.id]: { ...prev[p.id], file: null } }))} className="text-[10px] font-black text-error/60 mt-1 uppercase tracking-wider hover:text-error">✕ Quitar selección</button>
                                                                            )}
                                                                        </div>
                                                                        <Input label="Notas" value={ep.notas} onChange={v => setEditPago(prev => ({ ...prev, [p.id]: { ...prev[p.id], notas: v } }))} />

                                                                        <div className="flex justify-end gap-2">
                                                                            <Button variant="secondary" onClick={() => setEditPago(prev => {
                                                                                const copy = { ...prev };
                                                                                delete copy[p.id];
                                                                                return copy;
                                                                            })}>Cancelar</Button>
                                                                            <Button onClick={() => saveEdicionPago(p.id)}>Guardar Cambios</Button>
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    /* MODO VISTA */
                                                                    <div className="flex-1 min-w-0 flex flex-col gap-6">
                                                                        <div className="flex items-start gap-6">
                                                                            <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 sm:grid-cols-5 gap-6">
                                                                                <div className="flex flex-col">
                                                                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Tramo / %</span>
                                                                                    <span className="text-lg font-black">{p.porcentajeCobro}%</span>
                                                                                </div>
                                                                                <div className="flex flex-col">
                                                                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Honorarios</span>
                                                                                    <span className="text-lg font-black text-primary">${p.montoHonorarios?.toLocaleString("es-CL")}</span>
                                                                                </div>
                                                                                <div className="flex flex-col gap-1">
                                                                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Estado</span>
                                                                                    <div className="flex flex-col gap-1">
                                                                                        <span className={cls("text-sm font-bold",
                                                                                            p.estadoFacturacion === 'PAGADO' ? 'text-primary' :
                                                                                                p.estadoFacturacion === 'ENVIADO_CLIENTE' ? 'text-amber-500' : 'text-on-surface-variant'
                                                                                        )}>
                                                                                            {EstadoFacturacionLabel[p.estadoFacturacion] || '—'}
                                                                                        </span>
                                                                                        {/* Alerta de mora: +5 días en ENVIADO_CLIENTE sin pago */}
                                                                                        {enMora && (
                                                                                            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-error">
                                                                                                <span className="material-symbols-outlined text-sm">warning</span>
                                                                                                Mora
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                                <div className="flex flex-col gap-1">
                                                                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Comprobante</span>
                                                                                    {p.urlComprobante ? (
                                                                                        <a href={fileUrl(p.urlComprobante)} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs font-black text-primary hover:underline">
                                                                                            <span className="material-symbols-outlined text-sm">attachment</span>
                                                                                            Ver archivo
                                                                                        </a>
                                                                                    ) : (
                                                                                        <span className="text-xs font-bold opacity-30">—</span>
                                                                                    )}
                                                                                </div>
                                                                                <div className="flex flex-col gap-1">
                                                                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Fecha de Pago</span>
                                                                                    {p.fechaPago ? (
                                                                                        <span className="text-sm font-bold text-on-surface">
                                                                                            {new Date(p.fechaPago).toLocaleDateString()}
                                                                                        </span>
                                                                                    ) : (
                                                                                        <span className="text-sm font-bold opacity-30">—</span>
                                                                                    )}
                                                                                </div>
                                                                            </div>

                                                                            <div className="flex items-center gap-2">
                                                                                {p.estadoFacturacion !== 'PAGADO' && (
                                                                                    <button
                                                                                        onClick={() => setConfirmPago(prev => ({ ...prev, [p.id]: { fechaPago: new Date().toISOString().slice(0, 10) } }))}
                                                                                        title="Marcar como pagado"
                                                                                        className={cls(
                                                                                            "h-10 w-10 flex items-center justify-center rounded-full transition-all shadow-sm",
                                                                                            confirmPago[p.id] ? "bg-primary text-on-primary ring-4 ring-primary/20" : "bg-primary/10 text-primary hover:bg-primary hover:text-white"
                                                                                        )}
                                                                                    >
                                                                                        <span className="material-symbols-outlined">
                                                                                            {confirmPago[p.id] ? 'calendar_month' : 'check_circle'}
                                                                                        </span>
                                                                                    </button>
                                                                                )}
                                                                                <button
                                                                                    onClick={() => setEditPago(prev => ({ ...prev, [p.id]: { ...p } }))}
                                                                                    title="Editar registro"
                                                                                    className="h-10 w-10 flex items-center justify-center rounded-full bg-surface-container-high text-on-surface hover:bg-primary/10 hover:text-primary transition-all"
                                                                                >
                                                                                    <span className="material-symbols-outlined text-xl">edit</span>
                                                                                </button>
                                                                                <button
                                                                                    onClick={() => removePagoCaso(p.id)}
                                                                                    title="Eliminar"
                                                                                    className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-error/10 text-error transition-colors"
                                                                                >
                                                                                    <span className="material-symbols-outlined">delete</span>
                                                                                </button>
                                                                            </div>
                                                                        </div>

                                                                        {confirmPago[p.id] && (
                                                                            <div className="flex flex-col gap-4 p-4 sm:p-6 rounded-3xl bg-primary/5 border border-primary/20 animate-in fade-in slide-in-from-top-2">
                                                                                <div className="flex flex-col gap-1">
                                                                                    <span className="text-xs font-black uppercase text-primary">Confirmar Fecha de Pago</span>
                                                                                    <span className="text-[10px] opacity-60">Indica la fecha real en que el cliente realizó este pago para tus registros administrativos.</span>
                                                                                </div>
                                                                                <div className="flex items-center gap-4">
                                                                                    <input
                                                                                        type="date"
                                                                                        className="bg-surface-container-lowest border border-outline-variant/20 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
                                                                                        value={confirmPago[p.id].fechaPago}
                                                                                        onChange={e => setConfirmPago(prev => ({ ...prev, [p.id]: { fechaPago: e.target.value } }))}
                                                                                    />
                                                                                    <div className="flex gap-2">
                                                                                        <button
                                                                                            onClick={() => {
                                                                                                updatePagoStatus(p.id, 'PAGADO', { fechaPago: confirmPago[p.id].fechaPago });
                                                                                                setConfirmPago(prev => { const n = { ...prev }; delete n[p.id]; return n; });
                                                                                            }}
                                                                                            className="px-4 py-2 bg-primary text-on-primary rounded-xl text-xs font-black shadow-sm hover:shadow-md transition-all flex items-center gap-2"
                                                                                        >
                                                                                            <span className="material-symbols-outlined text-sm">check</span>
                                                                                            Confirmar Pago
                                                                                        </button>
                                                                                        <button
                                                                                            onClick={() => setConfirmPago(prev => { const n = { ...prev }; delete n[p.id]; return n; })}
                                                                                            className="px-4 py-2 bg-surface-container-high text-on-surface rounded-xl text-xs font-black hover:bg-surface-container-highest transition-all"
                                                                                        >
                                                                                            Cancelar
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            {!editing && p.notas && (
                                                                <div className="mt-2 text-xs font-bold text-on-surface-variant/60 italic pl-20">
                                                                    ↳ "{p.notas}"
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </Section>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modales */}
            {completeModal.open && (
                <Modal open={completeModal.open} onClose={() => setCompleteModal(p => ({ ...p, open: false }))} title="Completar Gestión" footer={<Button disabled={busy} onClick={completarGestion}>Finalizar Hito</Button>}>
                    <div className="space-y-6">
                        <Select label="Documento a Adjuntar" value={completeModal.tipoDoc} onChange={v => setCompleteModal(p => ({ ...p, tipoDoc: v }))} options={(completeModal.gestion?.tipo === "INSPECCION" ? ["ACTA_INSPECCION"] : Object.keys(TipoDocumentoLabel)).map(k => ({ value: k, label: TipoDocumentoLabel[k] }))} />
                        {completeModal.gestion?.tipo === "INSPECCION" && <p className="text-sm">Adjunta el acta de inspección. Las fotos de la app se conservan por separado.</p>}
                        <Input label="Nombre del Archivo" value={completeModal.tituloDoc} onChange={v => setCompleteModal(p => ({ ...p, tituloDoc: v }))} />
                        {completeModal.gestion?.tipo === "PRESUPUESTO" && (
                            <div className="mt-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                                <Input
                                    label="Monto del Presupuesto ($)"
                                    type="number"
                                    placeholder="Ej: 1250000"
                                    value={completeModal.montoPresupuesto}
                                    onChange={v => setCompleteModal(p => ({ ...p, montoPresupuesto: v }))}
                                />
                                <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest mt-2 px-1">
                                    * Se enviará correo automático al asesor con este monto.
                                </p>
                            </div>
                        )}
                        {completeModal.gestion?.tipo === "INSPECCION" && <Input label="Fecha Real Inspección" type="date" value={completeModal.fechaRecepcion} onChange={v => setCompleteModal(p => ({ ...p, fechaRecepcion: v }))} />}
                        {completeModal.gestion?.tipo === "RECEPCION_PROPUESTA" && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/10">
                                    <span className="text-xs font-black uppercase tracking-widest text-on-surface-variant">¿Se acepta la propuesta?</span>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setCompleteModal(p => ({ ...p, aceptado: true }))}
                                            className={cls("px-4 py-2 rounded-xl text-[10px] font-black uppercase transition", completeModal.aceptado ? "bg-tertiary text-on-tertiary" : "bg-surface-container-high text-on-surface-variant opacity-40")}
                                        >
                                            Si, Aceptar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const currentG = completeModal.gestion;
                                                setCompleteModal(p => ({ ...p, open: false }));
                                                setRechazoPropuestaModal({
                                                    open: true,
                                                    observaciones: "",
                                                    file: null,
                                                    gestion: currentG
                                                });
                                            }}
                                            className="px-4 py-2 rounded-xl text-[10px] font-black uppercase bg-error text-on-error hover:bg-error/90 transition"
                                        >
                                            No, Rechazar
                                        </button>
                                    </div>
                                </div>
                                {completeModal.aceptado && (
                                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                                        <Input
                                            label="Monto Aceptado en la Propuesta ($)"
                                            type="number"
                                            placeholder="Ej: 3450000"
                                            value={completeModal.montoPropuesta}
                                            onChange={v => setCompleteModal(p => ({ ...p, montoPropuesta: v }))}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                        {completeModal.gestion?.tipo === "INFORME_FINAL" && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/10">
                                    <span className="text-xs font-black uppercase tracking-widest text-on-surface-variant">¿Se impugna el informe?</span>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setCompleteModal(p => ({ ...p, impugnado: true, tipoDoc: "INFORME_FINAL", tituloDoc: "Informe Final" }))}
                                            className={cls("px-4 py-2 rounded-xl text-[10px] font-black uppercase transition", completeModal.impugnado ? "bg-error text-on-error" : "bg-surface-container-high text-on-surface-variant opacity-40")}
                                        >
                                            Si, Impugnar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setCompleteModal(p => ({ ...p, impugnado: false, tipoDoc: "INFORME_FINAL", tituloDoc: "Informe Final" }))}
                                            className={cls("px-4 py-2 rounded-xl text-[10px] font-black uppercase transition", !completeModal.impugnado ? "bg-tertiary text-on-tertiary" : "bg-surface-container-high text-on-surface-variant opacity-40")}
                                        >
                                            No Impugnar
                                        </button>
                                    </div>
                                </div>

                                {!completeModal.impugnado && (
                                    <div className="p-4 rounded-2xl bg-tertiary/5 border border-tertiary/10">
                                        <Input
                                            label="Monto Final Acordado ($)"
                                            type="number"
                                            placeholder="Ej: 3800000"
                                            value={completeModal.montoIndemnizacion}
                                            onChange={v => setCompleteModal(p => ({ ...p, montoIndemnizacion: v }))}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                        {completeModal.gestion?.tipo === "IMPUGNACION" && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/10">
                                    <span className="text-xs font-black uppercase tracking-widest text-on-surface-variant">¿Se acepta la impugnación?</span>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setCompleteModal(p => ({ ...p, impugnacionAceptada: true, tipoDoc: "INFORME_FINAL", tituloDoc: "Informe Final" }))}
                                            className={cls("px-4 py-2 rounded-xl text-[10px] font-black uppercase transition", completeModal.impugnacionAceptada ? "bg-tertiary text-on-tertiary" : "bg-surface-container-high text-on-surface-variant opacity-40")}
                                        >
                                            Sí, la aceptan
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setCompleteModal(p => ({ ...p, impugnacionAceptada: false, tipoDoc: "MANDATO_ASESORIA_NOTARIAL", tituloDoc: "Mandato Asesoría Notarial para juicio" }))}
                                            className={cls("px-4 py-2 rounded-xl text-[10px] font-black uppercase transition", !completeModal.impugnacionAceptada ? "bg-error text-on-error" : "bg-surface-container-high text-on-surface-variant opacity-40")}
                                        >
                                            No, la rechazan
                                        </button>
                                    </div>
                                </div>

                                {!completeModal.impugnacionAceptada && (
                                    <div className="space-y-4 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/10">
                                        <div className="flex items-center gap-4">
                                            <span className="text-xs font-black uppercase tracking-widest text-on-surface-variant">¿Cliente quiere demanda?</span>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setCompleteModal(p => ({ ...p, quiereDemanda: true, tipoDoc: "MANDATO_ASESORIA_NOTARIAL", tituloDoc: "Mandato Asesoría Notarial para juicio" }))}
                                                    className={cls("px-4 py-2 rounded-xl text-[10px] font-black uppercase transition", completeModal.quiereDemanda ? "bg-error text-on-error" : "bg-surface-container-high text-on-surface-variant opacity-40")}
                                                >
                                                    Sí, demanda
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setCompleteModal(p => ({ ...p, quiereDemanda: false, tipoDoc: "INFORME_FINAL", tituloDoc: "Informe Final" }))}
                                                    className={cls("px-4 py-2 rounded-xl text-[10px] font-black uppercase transition", !completeModal.quiereDemanda ? "bg-tertiary text-on-tertiary" : "bg-surface-container-high text-on-surface-variant opacity-40")}
                                                >
                                                    No demandar
                                                </button>
                                            </div>
                                        </div>

                                        {completeModal.quiereDemanda && (
                                            <div className="space-y-4 p-4 rounded-xl bg-error/5 border border-error/10">
                                                <p className="text-[10px] font-black uppercase text-error tracking-widest leading-relaxed">
                                                    * Se iniciará demanda judicial. Por favor asigne el/los abogado(s) encargados y suba el Mandato Asesoría Notarial para juicio.
                                                </p>

                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/70 ml-1">
                                                        Asignar Abogado(s) *
                                                    </label>

                                                    {/* Selected Lawyers Pills */}
                                                    <div className="flex flex-wrap gap-2 mb-2">
                                                        {(completeModal.abogadosIds || []).map(id => {
                                                            const abg = allAbogados.find(a => a.id === id);
                                                            if (!abg) return null;
                                                            return (
                                                                <div key={id} className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-error/10 border border-error/20 text-xs font-bold text-error">
                                                                    <span>{abg.nombre}</span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setCompleteModal(p => ({
                                                                            ...p,
                                                                            abogadosIds: p.abogadosIds.filter(x => x !== id)
                                                                        }))}
                                                                        className="hover:text-error-hover active:scale-95 transition"
                                                                    >
                                                                        <span className="material-symbols-outlined text-sm font-black">close</span>
                                                                    </button>
                                                                </div>
                                                            );
                                                        })}
                                                        {(completeModal.abogadosIds || []).length === 0 && (
                                                            <span className="text-[10px] font-bold text-on-surface-variant/40 italic uppercase ml-1">
                                                                Sin abogados asignados
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Search Input */}
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            placeholder="Escribe para buscar o agregar abogado..."
                                                            value={abogadoSearchModal}
                                                            onChange={e => setAbogadoSearchModal(e.target.value)}
                                                            className="w-full h-11 px-4 rounded-xl border border-outline-variant/30 bg-surface-container-low text-xs font-bold text-on-surface outline-none focus:border-error/50 transition-colors"
                                                        />
                                                        {abogadoSearchModal.trim() !== "" && (
                                                            <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto rounded-xl border border-outline-variant/20 bg-surface-container shadow-lg p-1 space-y-0.5">
                                                                {filteredAbogadosModal.map(a => (
                                                                    <button
                                                                        type="button"
                                                                        key={a.id}
                                                                        onClick={() => {
                                                                            setCompleteModal(p => ({ ...p, abogadosIds: [...(p.abogadosIds || []), a.id] }));
                                                                            setAbogadoSearchModal("");
                                                                        }}
                                                                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-error/10 hover:text-error transition"
                                                                    >
                                                                        {a.nombre}
                                                                    </button>
                                                                ))}
                                                                {filteredAbogadosModal.length === 0 && (
                                                                    <div className="p-2 text-center text-[10px] font-bold text-on-surface-variant/40 uppercase">
                                                                        No se encontraron abogados
                                                                    </div>
                                                                )}
                                                                {/* Add/Create option */}
                                                                {!allAbogados.some(a => a.nombre.toLowerCase() === abogadoSearchModal.trim().toLowerCase()) && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={async () => {
                                                                            try {
                                                                                setBusy(true);
                                                                                const nuevo = await apiPost("/abogados", { nombre: abogadoSearchModal.trim() });
                                                                                setAllAbogados(p => [...p, nuevo]);
                                                                                setCompleteModal(p => ({ ...p, abogadosIds: [...(p.abogadosIds || []), nuevo.id] }));
                                                                                setAbogadoSearchModal("");
                                                                            } catch (err) {
                                                                                setError("Error al crear nuevo abogado.");
                                                                            } finally {
                                                                                setBusy(false);
                                                                            }
                                                                        }}
                                                                        className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-black text-error bg-error/5 hover:bg-error/15 border-t border-outline-variant/10 transition flex flex-wrap items-center justify-between gap-3"
                                                                    >
                                                                        <span>+ Crear abogado "{abogadoSearchModal.trim()}"</span>
                                                                        <span className="material-symbols-outlined text-sm">add</span>
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {completeModal.impugnacionAceptada && (
                                    <div className="p-4 rounded-2xl bg-tertiary/5 border border-tertiary/10">
                                        <Input
                                            label="Monto Final Acordado ($)"
                                            type="number"
                                            placeholder="Ej: 3800000"
                                            value={completeModal.montoIndemnizacion}
                                            onChange={v => setCompleteModal(p => ({ ...p, montoIndemnizacion: v }))}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                        <Textarea label="Observaciones Finales" value={completeModal.observaciones} onChange={v => setCompleteModal(p => ({ ...p, observaciones: v }))} />
                        {completeModal.gestion?.tipo === "DESPACHO_ANTECEDENTES_LIQUIDADOR" ? (
                            <div className="space-y-4">
                                <div className="relative rounded-2xl border-2 border-dashed border-outline-variant/30 p-4 sm:p-8 flex flex-col items-center justify-center hover:bg-primary/5 transition-colors cursor-pointer">
                                    <input
                                        type="file"
                                        multiple
                                        onChange={e => {
                                            const selectedFiles = Array.from(e.target.files);
                                            setCompleteModal(p => ({
                                                ...p,
                                                files: [...(p.files || []), ...selectedFiles]
                                            }));
                                        }}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                    <span className="material-symbols-outlined text-4xl mb-2 text-primary/40">cloud_upload</span>
                                    <span className="text-xs font-black uppercase tracking-widest text-center">
                                        Seleccionar o arrastrar archivos
                                    </span>
                                    <span className="text-[10px] text-on-surface-variant/60 font-semibold uppercase mt-1">
                                        (Puedes subir más de 1 archivo)
                                    </span>
                                </div>

                                {completeModal.files && completeModal.files.length > 0 && (
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-bold tracking-widest uppercase text-on-surface-variant/70">Archivos seleccionados ({completeModal.files.length}):</p>
                                        <div className="max-h-48 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                                            {completeModal.files.map((file, idx) => (
                                                <div key={idx} className="flex flex-wrap items-center justify-between gap-3 p-3 bg-surface-container-low border border-outline-variant/10 rounded-xl">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="material-symbols-outlined text-primary text-lg">description</span>
                                                        <span className="text-xs font-semibold text-on-surface truncate">{file.name}</span>
                                                        <span className="text-[9px] text-on-surface-variant font-bold opacity-60">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setCompleteModal(p => ({
                                                                ...p,
                                                                files: p.files.filter((_, i) => i !== idx)
                                                            }));
                                                        }}
                                                        className="p-1 hover:bg-error/10 text-error hover:text-error rounded-lg transition-colors flex items-center justify-center"
                                                    >
                                                        <span className="material-symbols-outlined text-base">close</span>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="relative rounded-2xl border-2 border-dashed border-outline-variant/30 p-4 sm:p-8 flex flex-col items-center justify-center hover:bg-primary/5 transition-colors cursor-pointer">
                                <input type="file" onChange={e => setCompleteModal(p => ({ ...p, file: e.target.files[0] }))} className="absolute inset-0 opacity-0 cursor-pointer" />
                                <span className="material-symbols-outlined text-4xl mb-2 text-primary/40">cloud_upload</span>
                                <span className="text-xs font-black uppercase tracking-widest">{completeModal.file ? completeModal.file.name : "Subir Archivo de Respaldo"}</span>
                            </div>
                        )}
                    </div>
                </Modal>
            )}

            {openWordModal && (
                <Modal open={openWordModal} onClose={() => setOpenWordModal(false)} title="Generar Documento Word" footer={<Button onClick={downloadWordSiniestro}>Descargar Documento</Button>}>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {selected.fotos?.map(f => (
                            <label key={f.id} className={cls("aspect-square rounded-2xl border-4 overflow-hidden relative cursor-pointer transition-all", selectedFotosWord.includes(f.id) ? "border-primary shadow-lg shadow-primary/20 scale-95" : "border-outline-variant/20")}>
                                <input type="checkbox" className="hidden" checked={selectedFotosWord.includes(f.id)} onChange={() => toggleFotoWord(f.id)} />
                                <img src={fileUrl(f.urlArchivo)} className="h-full w-full object-cover" />
                                {selectedFotosWord.includes(f.id) && <div className="absolute inset-0 bg-primary/20 flex items-center justify-center text-white"><span className="material-symbols-outlined text-4xl font-bold">check_circle</span></div>}
                            </label>
                        ))}
                    </div>
                </Modal>
            )}

            {openBudgetModal && (
                <Modal open={openBudgetModal} onClose={() => setOpenBudgetModal(false)} title="Enviar Presupuesto" footer={<Button onClick={sendBudgetEmail}>Enviar por Correo</Button>}>
                    <div className="space-y-6">
                        <Input label="Destinatarios (separados por coma)" value={emailForm.destinatarios} onChange={v => setEmailForm(p => ({ ...p, destinatarios: v }))} />
                        <Input label="Asunto" value={emailForm.asunto} onChange={v => setEmailForm(p => ({ ...p, asunto: v }))} />
                        <Textarea label="Mensaje" value={emailForm.mensaje} onChange={v => setEmailForm(p => ({ ...p, mensaje: v }))} />
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {selected.fotos?.map(f => (
                                <div key={f.id} onClick={() => toggleFotoWord(f.id)} className={cls("aspect-square rounded-lg border-2 overflow-hidden relative cursor-pointer", selectedFotosWord.includes(f.id) ? "border-primary" : "border-outline-variant/10")}>
                                    <img src={fileUrl(f.urlArchivo)} className="h-full w-full object-cover" />
                                </div>
                            ))}
                        </div>
                    </div>
                </Modal>
            )}

            {openJuicioModal && (
                <Modal
                    open={openJuicioModal}
                    onClose={() => setOpenJuicioModal(false)}
                    title="⚖️ Iniciar Juicio"
                    footer={
                        <div className="flex gap-2">
                            <Button onClick={() => setOpenJuicioModal(false)} variant="secondary">Cancelar</Button>
                            <Button onClick={confirmarPasarAJuicio} disabled={busy}>
                                {busy ? "Procesando..." : "Confirmar e Iniciar"}
                            </Button>
                        </div>
                    }
                >
                    <div className="space-y-4 text-left p-2">
                        <div className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                            <span className="material-symbols-outlined text-primary text-2xl mt-0.5">gavel</span>
                            <div className="space-y-1">
                                <h4 className="text-xs font-black uppercase tracking-widest text-primary">¿Confirmas el cambio de estado a EN JUICIO?</h4>
                                <p className="text-xs text-on-surface-variant/80 leading-relaxed">
                                    El caso pasará formalmente a etapa judicial. Se habilitará el registro de resoluciones (Ganado/Perdido) y la gestión del proceso.
                                </p>
                            </div>
                        </div>

                        <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 text-xs font-medium space-y-2">
                            <div className="flex justify-between">
                                <span className="text-on-surface-variant/60">Caso:</span>
                                <span className="font-bold text-on-surface">#{selected.id?.substring(0, 8)} - {selected.nombreCliente}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-on-surface-variant/60">Estado Actual:</span>
                                <span className="font-bold text-error uppercase tracking-wider bg-error/10 px-2 py-0.5 rounded-lg text-[10px]">{selected.estado}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-on-surface-variant/60">Abogados:</span>
                                <span className="font-bold text-on-surface">{selected.abogadosAsignados || "—"}</span>
                            </div>
                        </div>
                    </div>
                </Modal>
            )}

            {confirmJuicioModal.open && (
                <Modal
                    open={confirmJuicioModal.open}
                    onClose={() => setConfirmJuicioModal({ open: false, type: "" })}
                    title={confirmJuicioModal.type === "JUICIO_GANADO" ? "🏆 Confirmar Juicio Ganado" : "❌ Confirmar Juicio Perdido"}
                    footer={
                        <div className="flex gap-2">
                            <Button onClick={() => setConfirmJuicioModal({ open: false, type: "" })} variant="secondary">Cancelar</Button>
                            <Button
                                onClick={confirmarResolucionJuicio}
                                disabled={busy}
                                className={confirmJuicioModal.type === "JUICIO_GANADO" ? "bg-tertiary hover:bg-tertiary-hover text-on-tertiary" : "bg-error hover:bg-error-hover text-on-error"}
                            >
                                {busy ? "Procesando..." : "Confirmar Resolución"}
                            </Button>
                        </div>
                    }
                >
                    <div className="space-y-4 text-left p-2">
                        <div className={`flex items-start gap-3 p-4 rounded-2xl border ${confirmJuicioModal.type === "JUICIO_GANADO" ? "bg-tertiary/10 border-tertiary/20 text-tertiary" : "bg-error/10 border-error/20 text-error"}`}>
                            <span className="material-symbols-outlined text-2xl mt-0.5">
                                {confirmJuicioModal.type === "JUICIO_GANADO" ? "emoji_events" : "gavel"}
                            </span>
                            <div className="space-y-1">
                                <h4 className="text-xs font-black uppercase tracking-widest">
                                    {confirmJuicioModal.type === "JUICIO_GANADO" ? "¿Confirmas la resolución como GANADO?" : "¿Confirmas la resolución como PERDIDO?"}
                                </h4>
                                <p className="text-xs text-on-surface-variant/80 leading-relaxed">
                                    Esta acción es definitiva y finalizará formalmente el flujo de este caso, registrando el resultado como {confirmJuicioModal.type === "JUICIO_GANADO" ? "GANADO" : "PERDIDO"}.
                                </p>
                            </div>
                        </div>

                        <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 text-xs font-medium space-y-2">
                            <div className="flex justify-between">
                                <span className="text-on-surface-variant/60">Caso:</span>
                                <span className="font-bold text-on-surface">SIN-{String(selected.folio).padStart(6, "0")}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-on-surface-variant/60">Cliente:</span>
                                <span className="font-bold text-on-surface">{selected.nombreCliente}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-on-surface-variant/60">Resolución a registrar:</span>
                                <span className={`font-bold uppercase tracking-wider ${confirmJuicioModal.type === "JUICIO_GANADO" ? "text-tertiary" : "text-error"}`}>
                                    {confirmJuicioModal.type === "JUICIO_GANADO" ? "Juicio Ganado" : "Juicio Perdido"}
                                </span>
                            </div>
                        </div>
                    </div>
                </Modal>
            )}

            {juicioResultToast && (
                <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[99] w-full max-w-md p-4 animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="flex items-start gap-3 rounded-2xl border border-outline-variant/10 bg-surface-container-high p-4 shadow-2xl backdrop-blur-xl">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${juicioResultToast.type === "JUICIO_GANADO" ? "bg-tertiary/10 text-tertiary" : "bg-error/10 text-error"}`}>
                            <span className="material-symbols-outlined">{juicioResultToast.type === "JUICIO_GANADO" ? "emoji_events" : "gavel"}</span>
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                            <h4 className="text-sm font-black text-on-surface">{juicioResultToast.title}</h4>
                            <p className="text-xs font-medium text-on-surface-variant">{juicioResultToast.detail}</p>
                        </div>
                        <button onClick={() => setJuicioResultToast(null)} className="p-1 hover:bg-surface-container-highest rounded-lg transition-colors text-on-surface-variant">
                            <span className="material-symbols-outlined text-sm">close</span>
                        </button>
                    </div>
                </div>
            )}
            {confirmDesistirModal && (
                <Modal
                    open={confirmDesistirModal}
                    onClose={() => setConfirmDesistirModal(false)}
                    title="Confirmar Desistimiento"
                    footer={
                        <div className="flex gap-2 w-full justify-end">
                            <Button
                                variant="secondary"
                                onClick={() => setConfirmDesistirModal(false)}
                                disabled={busy}
                            >
                                Cancelar
                            </Button>
                            <Button
                                onClick={async () => {
                                    setBusy(true);
                                    try {
                                        await apiPatch(`/siniestros/${id}/info`, { estado: "DESISTIMIENTO" });
                                        await reloadSelected();
                                        setConfirmDesistirModal(false);
                                        setDesistirToast({
                                            title: "Caso Desistido",
                                            detail: `El caso N° ${selected.numeroSiniestro || selected.folio} ha sido marcado como DESISTIDO.`
                                        });
                                    } catch (e) {
                                        setError(e?.response?.data?.error || "Error al registrar desistimiento");
                                    } finally {
                                        setBusy(false);
                                    }
                                }}
                                disabled={busy}
                                className="bg-error text-on-error hover:bg-error/90 font-black uppercase tracking-wider"
                            >
                                {busy ? "Registrando..." : "Confirmar Desistimiento"}
                            </Button>
                        </div>
                    }
                >
                    <div className="space-y-4 text-left p-2">
                        <div className="flex items-start gap-3 p-4 rounded-2xl border bg-error/10 border-error/20 text-error">
                            <span className="material-symbols-outlined text-2xl mt-0.5">block</span>
                            <div className="space-y-1">
                                <h4 className="text-xs font-black uppercase tracking-widest">¿Confirmas el desistimiento del caso?</h4>
                                <p className="text-xs text-on-surface-variant/80 leading-relaxed">
                                    Esta acción registrará el siniestro como DESISTIDO, dando por finalizado todo su flujo de trabajo y deteniendo cualquier gestión pendiente.
                                </p>
                            </div>
                        </div>
                    </div>
                </Modal>
            )}

            {desistirToast && (
                <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[99] w-full max-w-md p-4 animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="flex items-start gap-3 rounded-2xl border border-outline-variant/10 bg-surface-container-high p-4 shadow-2xl backdrop-blur-xl">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-error/10 text-error">
                            <span className="material-symbols-outlined">block</span>
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                            <h4 className="text-sm font-black text-on-surface">{desistirToast.title}</h4>
                            <p className="text-xs font-medium text-on-surface-variant">{desistirToast.detail}</p>
                        </div>
                        <button onClick={() => setDesistirToast(null)} className="p-1 hover:bg-surface-container-highest rounded-lg transition-colors text-on-surface-variant">
                            <span className="material-symbols-outlined text-sm">close</span>
                        </button>
                    </div>
                </div>
            )}

            {liquidadorFormModal.open && (
                <Modal
                    open={liquidadorFormModal.open}
                    onClose={() => setLiquidadorFormModal({ open: false, nombreLiquidador: "", emailLiquidador: "", gestion: null })}
                    title="Registrar Datos del Liquidador"
                    footer={
                        <Button onClick={saveLiquidadorForm} disabled={busy}>
                            {busy ? "Guardando..." : "Guardar y Continuar"}
                        </Button>
                    }
                >
                    <div className="space-y-4">
                        <p className="text-xs text-on-surface-variant/80">
                            Para poder realizar el despacho de antecedentes, primero debes registrar el nombre y correo del liquidador responsable de este caso.
                        </p>
                        <Input
                            label="Nombre del Liquidador"
                            value={liquidadorFormModal.nombreLiquidador}
                            onChange={(val) => setLiquidadorFormModal(p => ({ ...p, nombreLiquidador: val }))}
                            placeholder="Ej: Juan Pérez"
                        />
                        <Input
                            label="Email del Liquidador"
                            value={liquidadorFormModal.emailLiquidador}
                            onChange={(val) => setLiquidadorFormModal(p => ({ ...p, emailLiquidador: val }))}
                            placeholder="Ej: jperez@liquidadora.cl"
                        />
                    </div>
                </Modal>
            )}

            {rechazoPropuestaModal.open && (
                <Modal
                    open={rechazoPropuestaModal.open}
                    onClose={() => setRechazoPropuestaModal({ open: false, observaciones: "", file: null, gestion: null })}
                    title="Rechazar Propuesta de Liquidación"
                    footer={
                        <Button onClick={registrarRechazoPropuesta} disabled={busy}>
                            {busy ? "Guardando..." : "Registrar Rechazo"}
                        </Button>
                    }
                >
                    <div className="space-y-4 text-left">
                        <p className="text-xs text-on-surface-variant/80">
                            Ingresa las observaciones sobre el rechazo de la propuesta. Esta acción registrará un evento en la bitácora del siniestro pero mantendrá el hito de la propuesta pendiente para futuras propuestas.
                        </p>
                        <Textarea
                            label="Observaciones del Rechazo"
                            value={rechazoPropuestaModal.observaciones}
                            onChange={(val) => setRechazoPropuestaModal(p => ({ ...p, observaciones: val }))}
                            placeholder="Ej: Se envió correo solicitando una nueva propuesta con mejores condiciones..."
                            rows={4}
                        />
                        <div className="mt-2 text-left">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-2">Adjuntar Correo de Respaldo (.eml)</label>
                            {rechazoPropuestaModal.file ? (
                                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-surface-container border border-outline-variant/15 text-xs font-bold">
                                    <span className="truncate flex items-center gap-2">
                                        <span className="material-symbols-outlined text-primary text-base">mail</span>
                                        {rechazoPropuestaModal.file.name}
                                    </span>
                                    <button type="button" onClick={() => setRechazoPropuestaModal(p => ({ ...p, file: null }))} className="text-error font-black uppercase text-[10px] hover:underline">
                                        Remover
                                    </button>
                                </div>
                            ) : (
                                <div className="relative rounded-2xl border-2 border-dashed border-outline-variant/30 p-4 sm:p-8 flex flex-col items-center justify-center hover:bg-primary/5 transition-colors cursor-pointer">
                                    <input type="file" accept=".eml" onChange={e => setRechazoPropuestaModal(p => ({ ...p, file: e.target.files?.[0] || null }))} className="absolute inset-0 opacity-0 cursor-pointer" />
                                    <span className="material-symbols-outlined text-4xl mb-2 text-primary/40">mail</span>
                                    <span className="text-xs font-black uppercase tracking-widest text-center">Seleccionar Archivo .eml de Respaldo</span>
                                </div>
                            )}
                        </div>
                    </div>
                </Modal>
            )}

            {openRejectionViewer && selectedRejectionDoc && (
                <Modal
                    open={openRejectionViewer}
                    onClose={() => { setOpenRejectionViewer(false); setSelectedRejectionDoc(null); setEmlParsed(null); }}
                    title={`Visor de Correo: ${selectedRejectionDoc.titulo || "Correo de Rechazo"}`}
                    footer={
                        <div className="flex gap-2 w-full justify-end">
                            <a
                                href={fileUrl(selectedRejectionDoc.urlArchivo)}
                                download
                                className="px-4 py-2 bg-primary text-on-primary rounded-xl text-xs font-black shadow-sm hover:shadow-md transition flex items-center gap-1"
                            >
                                <span className="material-symbols-outlined text-sm">download</span>
                                Descargar EML
                            </a>
                            <Button variant="secondary" onClick={() => { setOpenRejectionViewer(false); setSelectedRejectionDoc(null); setEmlParsed(null); }}>
                                Cerrar
                            </Button>
                        </div>
                    }
                >
                    <div className="space-y-4 text-left">
                        {(!emlParsed || emlParsed.loading) ? (
                            <div className="py-8 flex flex-col items-center justify-center gap-2">
                                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                <span className="text-xs font-medium text-on-surface-variant">Cargando correo...</span>
                            </div>
                        ) : emlParsed.error ? (
                            <div className="p-4 rounded-2xl bg-error/5 border border-error/10 text-error text-xs font-bold flex items-center gap-2">
                                <span className="material-symbols-outlined">warning</span>
                                <span>No se pudo procesar la visualización gráfica de este correo.</span>
                            </div>
                        ) : (
                            <div className="border border-outline-variant/10 rounded-2xl overflow-hidden bg-surface-container/30 text-on-surface shadow-sm">
                                {/* Panel de Cabeceras */}
                                <div className="bg-surface-container-high px-4 py-3 border-b border-outline-variant/10 space-y-1.5 text-[11px] leading-relaxed">
                                    {emlParsed.from && (
                                        <div className="flex gap-2">
                                            <span className="font-black text-on-surface-variant/60 w-12 shrink-0">De:</span>
                                            <span className="font-bold text-on-surface">{emlParsed.from}</span>
                                        </div>
                                    )}
                                    {emlParsed.to && (
                                        <div className="flex gap-2">
                                            <span className="font-black text-on-surface-variant/60 w-12 shrink-0">Para:</span>
                                            <span className="font-bold text-on-surface">{emlParsed.to}</span>
                                        </div>
                                    )}
                                    {emlParsed.date && (
                                        <div className="flex gap-2">
                                            <span className="font-black text-on-surface-variant/60 w-12 shrink-0">Fecha:</span>
                                            <span className="font-medium text-on-surface">{formatEmlDate(emlParsed.date)}</span>
                                        </div>
                                    )}
                                    {emlParsed.subject && (
                                        <div className="flex gap-2 border-t border-outline-variant/5 pt-1.5 mt-1.5">
                                            <span className="font-black text-on-surface-variant/60 w-12 shrink-0">Asunto:</span>
                                            <span className="font-black text-on-surface">{emlParsed.subject}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Cuerpo del Correo */}
                                <div className="p-4 bg-surface-container/20 min-h-[200px] max-h-[450px] overflow-auto">
                                    {emlParsed.isHtml ? (
                                        <iframe
                                            srcDoc={`<!DOCTYPE html><html><head><style>body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-size: 13px; line-height: 1.5; color: #e3e3e3; margin: 0; background-color: transparent; }</style></head><body>${emlParsed.body}</body></html>`}
                                            className="w-full min-h-[300px] border-0 bg-transparent"
                                            title="Contenido del Correo"
                                        />
                                    ) : (
                                        <pre className="text-xs font-sans whitespace-pre-wrap break-words text-on-surface leading-relaxed">
                                            {emlParsed.body}
                                        </pre>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </Modal>
            )}

            {openEmail && (
                <Modal
                    open={openEmail}
                    onClose={() => { if (!busy) { setOpenEmail(false); setEmailError(""); } }}
                    title="Enviar por Correo"
                    footer={
                        <Button onClick={sendEmailManual} disabled={busy || !emailForm.destinatarios.trim() || !emailForm.asunto.trim() || !emailForm.mensaje.trim()}>
                            {busy ? "Enviando..." : "Enviar Correo"}
                        </Button>
                    }
                >
                    <div className="space-y-4">
                        {emailError && <p role="alert" className="rounded-xl border border-error/20 bg-error/10 p-3 text-sm text-error">{emailError}</p>}
                        <div className="flex flex-wrap gap-2 mb-2">
                            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mr-2 flex items-center">Agregar rápidos:</span>
                            {selected.emailLiquidador && (
                                <button onClick={() => setEmailForm(p => ({ ...p, destinatarios: p.destinatarios ? p.destinatarios + `, ${selected.emailLiquidador}` : selected.emailLiquidador }))} className="px-2 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-lg hover:bg-primary/20 transition-colors">+ Liquidador</button>
                            )}
                            {selected.asesor?.email && (
                                <button onClick={() => setEmailForm(p => ({ ...p, destinatarios: p.destinatarios ? p.destinatarios + `, ${selected.asesor.email}` : selected.asesor.email }))} className="px-2 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-lg hover:bg-primary/20 transition-colors">+ Asesor</button>
                            )}
                            {selected.emailCliente && (
                                <button onClick={() => setEmailForm(p => ({ ...p, destinatarios: p.destinatarios ? p.destinatarios + `, ${selected.emailCliente}` : selected.emailCliente }))} className="px-2 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-lg hover:bg-primary/20 transition-colors">+ Cliente</button>
                            )}
                            {selected.inspector?.email && (
                                <button onClick={() => setEmailForm(p => ({ ...p, destinatarios: p.destinatarios ? p.destinatarios + `, ${selected.inspector.email}` : selected.inspector.email }))} className="px-2 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-lg hover:bg-primary/20 transition-colors">+ Inspector</button>
                            )}
                        </div>
                        <Input label="Destinatarios (separados por coma)" value={emailForm.destinatarios} onChange={v => setEmailForm(p => ({ ...p, destinatarios: v }))} />
                        <Input label="CC (separados por coma)" value={emailForm.cc} onChange={v => setEmailForm(p => ({ ...p, cc: v }))} />
                        <Input label="Asunto" value={emailForm.asunto} onChange={v => setEmailForm(p => ({ ...p, asunto: v }))} />
                        <Textarea label="Mensaje" value={emailForm.mensaje} onChange={v => setEmailForm(p => ({ ...p, mensaje: v }))} rows={4} />

                        <div className="mt-4 border-t border-outline-variant/20 pt-4">
                            <span className="text-xs font-black uppercase tracking-widest text-on-surface-variant mb-3 block">Archivos del Expediente (Pre-adjuntar)</span>

                            {((selected.documentos && selected.documentos.length > 0) || (selected.fotos && selected.fotos.length > 0)) ? (
                                <div className="max-h-48 overflow-y-auto space-y-2 mb-4 pr-1 custom-scrollbar">
                                    {selected.documentos?.map((doc) => {
                                        const isSelected = emailForm.adjuntosPath?.includes(doc.urlArchivo);
                                        return (
                                            <div
                                                key={doc.id}
                                                onClick={() => {
                                                    setEmailForm(p => {
                                                        const current = p.adjuntosPath || [];
                                                        const next = current.includes(doc.urlArchivo)
                                                            ? current.filter(x => x !== doc.urlArchivo)
                                                            : [...current, doc.urlArchivo];
                                                        return { ...p, adjuntosPath: next };
                                                    });
                                                }}
                                                className={cls(
                                                    "flex items-center justify-between p-3 rounded-xl border transition cursor-pointer text-left",
                                                    isSelected
                                                        ? "bg-primary/5 border-primary text-primary"
                                                        : "bg-surface-container-low border-outline-variant/10 hover:bg-surface-container-high text-on-surface"
                                                )}
                                            >
                                                <div className="flex max-sm:flex-wrap items-center gap-3 min-w-0">
                                                    <span className="material-symbols-outlined text-lg shrink-0">
                                                        {isSelected ? "check_box" : "check_box_outline_blank"}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-black uppercase tracking-wider truncate">
                                                            {TipoDocumentoLabel[doc.tipo] || doc.tipo}
                                                        </p>
                                                        <p className="text-[9px] font-bold opacity-60 truncate">
                                                            {doc.titulo || "Sin título"}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="material-symbols-outlined text-base opacity-40 shrink-0">attachment</span>
                                            </div>
                                        );
                                    })}
                                    {selected.fotos?.map((f) => {
                                        const isSelected = emailForm.adjuntosPath?.includes(f.urlArchivo);
                                        return (
                                            <div
                                                key={f.id}
                                                onClick={() => {
                                                    setEmailForm(p => {
                                                        const current = p.adjuntosPath || [];
                                                        const next = current.includes(f.urlArchivo)
                                                            ? current.filter(x => x !== f.urlArchivo)
                                                            : [...current, f.urlArchivo];
                                                        return { ...p, adjuntosPath: next };
                                                    });
                                                }}
                                                className={cls(
                                                    "flex items-center justify-between p-3 rounded-xl border transition cursor-pointer text-left",
                                                    isSelected
                                                        ? "bg-primary/5 border-primary text-primary"
                                                        : "bg-surface-container-low border-outline-variant/10 hover:bg-surface-container-high text-on-surface"
                                                )}
                                            >
                                                <div className="flex max-sm:flex-wrap items-center gap-3 min-w-0">
                                                    <span className="material-symbols-outlined text-lg shrink-0">
                                                        {isSelected ? "check_box" : "check_box_outline_blank"}
                                                    </span>
                                                    <div className="min-w-0 flex items-center gap-2">
                                                        <div className="h-8 w-8 rounded-lg overflow-hidden border border-outline-variant/20 shrink-0">
                                                            <img src={fileUrl(f.urlArchivo)} className="h-full w-full object-cover" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-[10px] font-black uppercase tracking-wider truncate">
                                                                IMAGEN
                                                            </p>
                                                            <p className="text-[9px] font-bold opacity-60 truncate">
                                                                {f.etiqueta || f.descripcion || "Imagen del caso"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className="material-symbols-outlined text-base opacity-40 shrink-0">image</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-widest mb-3">No hay archivos ni imágenes en el expediente</p>
                            )}

                            <span className="text-xs font-black uppercase tracking-widest text-on-surface-variant mb-2 block">Archivos adicionales desde tu PC</span>
                            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-outline-variant/30 px-4 sm:px-6 py-6 transition cursor-pointer bg-surface-container-lowest hover:border-primary/40 hover:bg-primary/5">
                                <input
                                    type="file"
                                    multiple
                                    className="hidden"
                                    disabled={busy}
                                    onChange={(e) => {
                                        const files = [...Array.from(emailForm.files || []), ...Array.from(e.target.files || [])];
                                        e.target.value = "";
                                        if (files.length + (emailForm.adjuntosPath?.length || 0) > 20 || files.reduce((total, f) => total + f.size, 0) > 20 * 1024 * 1024) {
                                            setEmailError("Puedes adjuntar hasta 20 archivos y 20 MB en total por correo.");
                                            return;
                                        }
                                        if (files.some(f => !f.size)) { setEmailError("No puedes adjuntar archivos vacíos."); return; }
                                        setEmailError("");
                                        setEmailForm(p => ({ ...p, files }));
                                    }}
                                />
                                <span className="material-symbols-outlined text-3xl mb-2 text-primary/40">cloud_upload</span>
                                <span className="text-xs font-bold text-on-surface text-center">
                                    {emailForm.files && emailForm.files.length > 0
                                        ? `${emailForm.files.length} archivo(s) seleccionado(s)`
                                        : "Seleccionar archivos locales"}
                                </span>
                            </label>
                            <p className="mt-2 text-xs text-on-surface-variant">Hasta 20 adjuntos y 20 MB en total, incluidos los archivos del expediente.</p>
                            {emailForm.files && emailForm.files.length > 0 && (
                                <div className="mt-3 space-y-2">
                                    {Array.from(emailForm.files).map((f, i) => (
                                        <div key={i} className="flex items-center gap-3 rounded-xl border border-outline-variant/20 bg-surface-container-low p-3 text-xs text-on-surface">
                                            <span aria-hidden="true" className="material-symbols-outlined text-xl text-primary">attach_file</span>
                                            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{f.name}</p><p className="text-on-surface-variant">{(f.size / 1024).toFixed(1)} KB</p></div>
                                            <button type="button" aria-label={`Quitar ${f.name}`} disabled={busy} onClick={() => { setEmailError(""); setEmailForm(p => ({ ...p, files: Array.from(p.files).filter((_, index) => index !== i) })); }} className="rounded-lg p-1 text-on-surface-variant hover:bg-error/10 hover:text-error disabled:opacity-50"><span aria-hidden="true" className="material-symbols-outlined text-lg">close</span></button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </Modal>
            )}

            {/* MODAL: Reemplazar Documento */}
            {editDocModal.open && (
                <Modal
                    open={editDocModal.open}
                    title="Reemplazar Documento"
                    onClose={() => setEditDocModal({ open: false, doc: null, newFile: null, newTitulo: "", successMsg: null, errorMsg: null })}
                    footer={
                        <>
                            <Button variant="secondary" onClick={() => setEditDocModal({ open: false, doc: null, newFile: null, newTitulo: "", successMsg: null, errorMsg: null })} disabled={busy}>
                                Cancelar
                            </Button>
                            <Button onClick={reemplazarDocSin} disabled={busy || !editDocModal.newFile}>
                                <span className="material-symbols-outlined text-sm">swap_horiz</span>
                                {busy ? "Subiendo..." : "Confirmar Reemplazo"}
                            </Button>
                        </>
                    }
                >
                    <div className="grid gap-5">
                        {/* Documento actual */}
                        <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-4">
                            <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/50">Documento Actual</span>
                            <div className="mt-2 flex max-sm:flex-wrap items-center gap-3">
                                <span className="material-symbols-outlined text-2xl text-primary/60">description</span>
                                <div>
                                    <div className="text-sm font-black text-on-surface">
                                        {TipoDocumentoLabel[editDocModal.doc?.tipo] || editDocModal.doc?.tipo}
                                    </div>
                                    <div className="text-[11px] font-bold text-on-surface-variant/60">
                                        {editDocModal.doc?.titulo || "Sin nombre"}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex max-sm:flex-wrap items-center gap-3 text-on-surface-variant/40">
                            <div className="flex-1 min-w-0 border-t border-outline-variant/20"></div>
                            <span className="material-symbols-outlined text-lg">arrow_downward</span>
                            <div className="flex-1 min-w-0 border-t border-outline-variant/20"></div>
                        </div>

                        {/* Nuevo título opcional */}
                        <Input
                            label="Nuevo Título Descriptivo (opcional)"
                            value={editDocModal.newTitulo}
                            onChange={(v) => setEditDocModal((p) => ({ ...p, newTitulo: v }))}
                            placeholder="Ej: Inspección v2, Mandato corregido..."
                        />

                        {/* Selector de nuevo archivo */}
                        <div className="flex flex-col gap-2">
                            <span className="ml-1 text-[11px] font-black uppercase tracking-wider text-on-surface-variant/70">
                                Nuevo Archivo <span className="text-error">*</span>
                            </span>
                            <label className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 sm:px-6 py-8 transition cursor-pointer ${editDocModal.newFile
                                ? "border-amber-500/60 bg-amber-500/5"
                                : "border-outline-variant/30 bg-surface-container-lowest hover:border-amber-500/40 hover:bg-amber-500/5"
                                }`}>
                                <input
                                    type="file"
                                    accept="application/pdf,image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] ?? null;
                                        setEditDocModal((p) => ({ ...p, newFile: file, errorMsg: null }));
                                        e.target.value = "";
                                    }}
                                />
                                <span className={`material-symbols-outlined text-4xl mb-2 ${editDocModal.newFile ? "text-amber-500" : "text-amber-500/40"}`}>
                                    upload_file
                                </span>
                                <p className={`text-sm font-bold text-center break-all px-2 ${editDocModal.newFile ? "text-on-surface" : "text-on-surface-variant/60"}`}>
                                    {editDocModal.newFile ? editDocModal.newFile.name : "Haz clic para seleccionar el nuevo archivo"}
                                </p>
                                {editDocModal.newFile && (
                                    <p className="text-[10px] font-bold text-amber-600 mt-1">
                                        {(editDocModal.newFile.size / 1024).toFixed(1)} KB — listo para subir
                                    </p>
                                )}
                                {!editDocModal.newFile && (
                                    <p className="text-xs font-medium text-on-surface-variant/40 mt-1">PDF o Imagen (Máx 20MB)</p>
                                )}
                            </label>
                        </div>

                        {/* Feedback error */}
                        {editDocModal.errorMsg && (
                            <div className="rounded-xl border border-error/30 bg-error/5 p-3 text-[12px] font-bold text-error flex items-center gap-2">
                                <span className="material-symbols-outlined text-lg">error</span>
                                {editDocModal.errorMsg}
                            </div>
                        )}

                        {/* Feedback éxito */}
                        {editDocModal.successMsg && (
                            <div className="rounded-xl border border-tertiary/30 bg-tertiary/5 p-3 text-[12px] font-bold text-tertiary flex items-center gap-2">
                                <span className="material-symbols-outlined text-lg">check_circle</span>
                                {editDocModal.successMsg}
                            </div>
                        )}

                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] font-bold text-amber-700">
                            ⚠️ El archivo anterior será eliminado y reemplazado. Quedará registro del cambio en la bitácora del caso.
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal Desistimiento */}
            <Modal
                open={openDesistir}
                onClose={() => setOpenDesistir(false)}
                title="Desistir Caso"
                desc="Esta acción marcará el caso como desistido y detendrá el flujo."
            >
                <div className="space-y-6 pt-4">
                    <Textarea
                        label="Observaciones Internas"
                        placeholder="Explica el motivo del desistimiento..."
                        value={desistirForm.observaciones}
                        onChange={v => setDesistirForm(p => ({ ...p, observaciones: v }))}
                    />

                    <div className="rounded-2xl border border-outline-variant/10 bg-surface-container-low p-4 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs font-black uppercase tracking-widest text-on-surface-variant">¿Notificar al Liquidador?</span>
                            <Switch
                                checked={desistirForm.enviarEmail}
                                onChange={v => setDesistirForm(p => ({ ...p, enviarEmail: v }))}
                            />
                        </div>

                        {desistirForm.enviarEmail && (
                            <div className="space-y-3 pt-2">
                                <Input
                                    label="Email Liquidador"
                                    value={desistirForm.emailLiquidador}
                                    onChange={v => setDesistirForm(p => ({ ...p, emailLiquidador: v }))}
                                />
                                <Input
                                    label="Asunto"
                                    value={desistirForm.asunto}
                                    onChange={v => setDesistirForm(p => ({ ...p, asunto: v }))}
                                />
                                <Textarea
                                    label="Mensaje"
                                    value={desistirForm.mensaje}
                                    onChange={v => setDesistirForm(p => ({ ...p, mensaje: v }))}
                                    rows={5}
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="secondary" onClick={() => setOpenDesistir(false)} disabled={busy}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={desistir}
                            disabled={busy || !desistirForm.observaciones}
                            className="bg-error text-on-error hover:bg-error/90 px-4 sm:px-8"
                        >
                            {busy ? "Procesando..." : "Confirmar Desistimiento"}
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
