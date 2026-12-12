// =============================================================================
// app.js · UD03 · Plantilla limpia de partida para Arrays y Clases (Secc. 2–3)
// Adapta la configuración, los datos del cliente y el catálogo a tu ámbito.
// =============================================================================

import { pintarFicha, pintarTabla, mostrarEstado } from "./ui.js";

// --- 1. Configuración y datos de tu ámbito -----------------------------------

const configuracion = Object.freeze({
  iva: 0.21, // Cambia a 0.10 si tu ámbito es Hotel o Restaurante
  moneda: "€"
});

const proveedor = {
  nombre: "TecnoShop S.L.",
  cif: "B00000000",
  ciudad: "Granada"
};

// --- 2. Factura base de la sección 1 (sin pruebas de consola) ----------------

const factura = {
  numero: "F-2026-0001",
  fecha: "2026-12-02",
  cliente: {
    nombre: "Lucía Martín",
    nif: "12345678Z",
    email: "lucia@example.com"
  },
  proveedor,
  concepto: "Teclado mecánico",
  unidades: 2,
  precioUnitario: 35,
  pagada: false,

  calcularBase() {
    return this.unidades * this.precioUnitario;
  },
  calcularIva() {
    return this.calcularBase() * configuracion.iva;
  },
  calcularTotal() {
    return this.calcularBase() + this.calcularIva();
  }
};

function duplicarFactura(original, nuevoNumero) {
  const { calcularBase, calcularIva, calcularTotal, ...datos } = original;
  const copia = structuredClone(datos);
  copia.numero = nuevoNumero;
  copia.pagada = false;
  copia.calcularBase = calcularBase;
  copia.calcularIva = calcularIva;
  copia.calcularTotal = calcularTotal;
  return copia;
}

const duplicado = duplicarFactura(factura, "F-2026-0002");
duplicado.unidades = 1;
duplicado.cliente.direccion = { calle: "Gran Vía 10", ciudad: "Málaga" };

// --- 3. Presentación ---------------------------------------------------------

function pintarResumen(selector, unaFactura) {
  const {
    numero,
    fecha,
    concepto,
    unidades,
    cliente: { nombre, nif, direccion, telefono = "Sin indicar" }
  } = unaFactura;

  pintarFicha(selector, `Factura ${numero}`, {
    Fecha: fecha,
    Cliente: `${nombre} (${nif})`,
    "Envío a": direccion?.ciudad ?? "Sin indicar",
    Teléfono: telefono,
    Concepto: concepto,
    Unidades: unidades,
    Base: `${unaFactura.calcularBase()} ${configuracion.moneda}`,
    IVA: `${unaFactura.calcularIva()} ${configuracion.moneda}`,
    Total: `${unaFactura.calcularTotal()} ${configuracion.moneda}`
  });
}

function pintarFacturas() {
  pintarResumen("#ficha-principal", factura);
  pintarResumen("#oferta", duplicado);
}

// --- 4. Eventos e inicio -----------------------------------------------------

document.querySelector("#recalcular").addEventListener("click", () => {
  factura.unidades += 1;
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${factura.calcularTotal()} ${configuracion.moneda}`);
});

pintarFacturas();
mostrarEstado("Plantilla limpia lista para la sección 2.");
