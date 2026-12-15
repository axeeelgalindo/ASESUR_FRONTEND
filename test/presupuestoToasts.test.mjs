import test from "node:test";
import assert from "node:assert/strict";
import { permisoToast, autorizacionToast, asignacionToast, inspeccionToast, errorEncargadoToast } from "../src/lib/presupuestoToasts.mjs";

const persona = { id: "a", nombre: "Ana" };
const anterior = { encargadoPresupuestoId: "a", encargadoPresupuesto: persona };
const nuevo = { id: "b", nombre: "Pedro" };

test("permiso habilitado y deshabilitado identifica al usuario", () => {
    for (const enabled of [true, false]) {
        permisoToast((tipo, titulo, texto) => {
            assert.equal(tipo, "success");
            assert.equal(titulo, enabled ? "Permiso habilitado" : "Permiso deshabilitado");
            assert.match(texto, /Ana/);
        }, { ...persona, puedeElaborarPresupuestos: enabled });
    }
});

test("autorización indica inspector y encargado o asignación pendiente", () => {
    autorizacionToast((tipo, titulo, texto) => assert.match(texto, /Pedro.*Ana/), { ...anterior, inspector: nuevo });
    autorizacionToast((tipo, titulo, texto) => assert.match(texto, /pendiente/), {});
});

test("asignar, cambiar y quitar, sin duplicar cuando no cambia", () => {
    const avisos = [];
    const ejecutar = (actual, id) => asignacionToast((...args) => avisos.push(args), actual, [persona, nuevo], { caso: { encargadoPresupuestoId: id } });
    ejecutar({}, "a");
    ejecutar(anterior, "a");
    ejecutar(anterior, "b");
    ejecutar(anterior, null);
    assert.equal(avisos.length, 3);
    assert.match(avisos[0][2], /Ana/);
    assert.match(avisos[1][2], /Ana.*Pedro/);
    assert.equal(avisos[2][0], "warning");
});

test("inspección distingue correo enviado, pendiente, aviso parcial y fallo", () => {
    const avisos = [];
    const ejecutar = (estado, encargadoId) => inspeccionToast((...args) => avisos.push(args), { estado, encargadoId }, anterior);
    ejecutar("enviado", "a");
    ejecutar("enviado", null);
    ejecutar("solo_plataforma", "a");
    ejecutar("fallido", "a");
    assert.deepEqual(avisos.map(a => a[0]), ["success", "warning", "warning", "warning"]);
    assert.match(avisos[0][2], /Ana/);
    assert.match(avisos[1][2], /Carlos de Beer/);
    assert.match(avisos[2][2], /Correo sin confirmar/);
    assert.doesNotMatch(avisos[3][2], /Se envió/);
});

test("usuario no elegible y falla de conexión tienen avisos distintos", () => {
    const avisos = [];
    const toast = (...args) => avisos.push(args);
    errorEncargadoToast(toast, { response: { data: { code: "ENCARGADO_NO_DISPONIBLE" } } });
    errorEncargadoToast(toast, new Error(), true);
    assert.deepEqual(avisos.map(a => a[0]), ["warning", "error"]);
});
