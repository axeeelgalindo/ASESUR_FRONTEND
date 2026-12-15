function nombre(usuario) {
    return usuario?.nombre || usuario?.email;
}

function resultado(toast, title, detail, aviso, warning = false) {
    if (aviso?.estado === "fallido") {
        toast("warning", title, detail + " No se pudo confirmar el envío de la notificación.");
    } else if (aviso?.estado === "solo_plataforma") {
        toast("warning", title, detail + " Aviso registrado en la plataforma. Correo sin confirmar.");
    } else {
        toast(warning ? "warning" : "success", title, detail);
    }
}

export function permisoToast(toast, usuario) {
    const persona = nombre(usuario);
    if (usuario.puedeElaborarPresupuestos) {
        toast("success", "Permiso habilitado", persona + " tiene permiso para elaborar presupuestos.");
    } else {
        toast("success", "Permiso deshabilitado", persona + " ya no estará disponible para nuevas asignaciones.");
    }
}

export function autorizacionToast(toast, caso) {
    const inspector = nombre(caso.inspector);
    const encargado = nombre(caso.encargadoPresupuesto);
    const detalle = (inspector ? "Inspección a cargo de " + inspector + ". " : "Inspección sin asignar. ") +
        (encargado ? "Presupuesto a cargo de " + encargado + "." : "Presupuesto pendiente de asignación.");
    resultado(toast, "Siniestro autorizado", detalle, caso.avisoPresupuesto);
}

export function asignacionToast(toast, anterior, usuarios, respuesta) {
    const nuevoId = respuesta.caso?.encargadoPresupuestoId;
    if (respuesta.sin_cambios || nuevoId === undefined || nuevoId === anterior.encargadoPresupuestoId) return;
    if (!nuevoId) {
        toast("warning", "Asignación retirada", "El presupuesto quedó pendiente de asignación.");
        return;
    }
    const previo = nombre(anterior.encargadoPresupuesto);
    const nuevo = nombre(usuarios.find(u => u.id === nuevoId)) || "el usuario seleccionado";
    resultado(toast, previo ? "Encargado actualizado" : "Presupuesto asignado",
        previo ? "El presupuesto pasó de " + previo + " a " + nuevo + "." : "Presupuesto a cargo de " + nuevo + ".",
        respuesta.avisoPresupuesto);
}

export function inspeccionToast(toast, aviso, caso) {
    if (!aviso) return;
    const pendiente = !aviso.encargadoId;
    const destino = pendiente ? "Carlos de Beer" :
        (caso.encargadoPresupuestoId === aviso.encargadoId && nombre(caso.encargadoPresupuesto)) || "la persona encargada";
    let detalle = pendiente ? "Presupuesto pendiente de asignación." : "Ya se puede elaborar el presupuesto.";
    if (aviso.estado === "enviado") detalle += " Se envió el aviso a " + destino + ".";
    resultado(toast, "Inspección completada", detalle, aviso, pendiente);
}

export function errorEncargadoToast(toast, error, autorizar = false) {
    const data = error.response?.data;
    if (data?.code === "ENCARGADO_NO_DISPONIBLE") {
        toast("warning", "Encargado no disponible", "Elige otro usuario habilitado para este expediente.");
        return;
    }
    const title = autorizar ? "No se pudo autorizar el siniestro" : "No se pudo cambiar el encargado";
    toast("error", title, data?.error || "No se pudo confirmar el cambio. Revisa el expediente antes de volver a intentarlo.");
}
