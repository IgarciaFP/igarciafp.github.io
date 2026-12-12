// =============================================================================
// storage.js · Persistencia en localStorage y sessionStorage (Bloque 3)
// =============================================================================

import { LineaFactura } from "./modelo.js";

const CLAVE_BORRADOR = "dwec:ud03:bloque3:borrador";
const CLAVE_BUSQUEDA = "dwec:ud03:bloque3:busqueda";

function validarLineas(lineas) {
  if (!Array.isArray(lineas)) {
    throw new TypeError("Las líneas deben ser un array.");
  }
  return lineas.map((item) => {
    if (typeof item !== "object" || item === null) {
      throw new TypeError("Línea no válida.");
    }
    const { codigo, concepto, categoria = "general", unidades, precioUnitario } = item;
    if (typeof concepto !== "string" || !Number.isInteger(unidades) || unidades <= 0 || typeof precioUnitario !== "number") {
      throw new RangeError("Datos de línea incorrectos.");
    }
    return new LineaFactura(codigo, concepto, categoria, unidades, precioUnitario);
  });
}

export function guardarBorrador(factura) {
  const datos = factura.lineas.map((l) => ({
    codigo: l.codigo,
    concepto: l.concepto,
    categoria: l.categoria,
    unidades: l.unidades,
    precioUnitario: l.precioUnitario
  }));
  try {
    localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(datos));
    return true;
  } catch (error) {
    console.error("No se pudo guardar el borrador:", error);
    return false;
  }
}

export function cargarBorrador(factura) {
  try {
    const texto = localStorage.getItem(CLAVE_BORRADOR);
    if (!texto) return false;
    const lineas = validarLineas(JSON.parse(texto));
    factura.reemplazarLineas(lineas);
    return true;
  } catch (error) {
    console.error("Borrador dañado, se usan los datos iniciales:", error);
    return false;
  }
}

export function borrarBorrador() {
  try {
    localStorage.removeItem(CLAVE_BORRADOR);
    return true;
  } catch (error) {
    console.error("No se pudo borrar el borrador:", error);
    return false;
  }
}

export function guardarBusqueda(texto) {
  try {
    sessionStorage.setItem(CLAVE_BUSQUEDA, texto);
  } catch {}
}

export function cargarBusqueda() {
  try {
    return sessionStorage.getItem(CLAVE_BUSQUEDA) ?? "";
  } catch {
    return "";
  }
}
