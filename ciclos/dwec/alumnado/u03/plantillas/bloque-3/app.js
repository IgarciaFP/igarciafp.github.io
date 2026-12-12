// =============================================================================
// app.js · UD03 · Punto de partida limpio y modular del Bloque 3 (Secc. 8–9)
// Adapta «Datos de tu ámbito» antes de empezar los hitos de las secciones 8 y 9.
// =============================================================================

import { pintarFicha, pintarTabla, mostrarEstado } from "./ui.js";
import {
  LineaFactura,
  Factura,
  Catalogo,
  formatearImporte,
  formatearFecha,
  ocultarNif,
  estadoCobro
} from "./modelo.js";
import {
  guardarBorrador,
  cargarBorrador,
  borrarBorrador,
  guardarBusqueda,
  cargarBusqueda
} from "./storage.js";

// --- 1. Datos de tu ámbito ---------------------------------------------------

Factura.IVA = 0.21; // Usa 0.10 si tu ámbito es Hotel o Restaurante

const proveedor = {
  nombre: "TecnoShop S.L.",
  cif: "B00000000",
  ciudad: "Granada"
};

const catalogo = new Catalogo([
  { codigo: 101, nombre: "Teclado mecánico", categoria: "periféricos", precio: 35, stock: 12 },
  { codigo: 102, nombre: "Ratón inalámbrico", categoria: "periféricos", precio: 20, stock: 18 },
  { codigo: 103, nombre: "Monitor 27 pulgadas", categoria: "pantallas", precio: 180, stock: 4 },
  { codigo: 104, nombre: "Alfombrilla", categoria: "accesorios", precio: 8, stock: 25 }
]);

// --- 2. Facturas iniciales ---------------------------------------------------

const factura = new Factura({
  numero: "F-2026-0001",
  fecha: new Date(),
  cliente: { nombre: "Lucía Martín", nif: "12345678Z", email: "lucia@example.com" },
  proveedor,
  lineas: [
    LineaFactura.desdeProducto(catalogo.buscar(101), 2),
    LineaFactura.desdeProducto(catalogo.buscar(102), 1)
  ]
});

const duplicado = factura.duplicar("F-2026-0002");

// --- 3. Presentación ---------------------------------------------------------

function generarTicket(unaFactura, ancho = 42) {
  const filas = [
    unaFactura.describir(),
    "-".repeat(ancho),
    ...[...unaFactura].map((l) => {
      const izq = `${l.concepto} ×${l.unidades}`;
      const der = formatearImporte(l.importe);
      const espacios = Math.max(1, ancho - izq.length - der.length);
      return `${izq}${" ".repeat(espacios)}${der}`;
    }),
    "-".repeat(ancho),
    `TOTAL:${formatearImporte(unaFactura.total).padStart(ancho - 6)}`
  ];
  return filas.join("\n");
}

function pintarResumen(selector, unaFactura) {
  const { cliente, fecha, vencimiento, base, iva, total } = unaFactura;
  pintarFicha(selector, unaFactura.describir(), {
    Emisión: formatearFecha(fecha),
    Vencimiento: formatearFecha(vencimiento),
    Cobro: estadoCobro(unaFactura),
    Cliente: `${cliente.nombre} (${ocultarNif(cliente.nif)})`,
    Base: formatearImporte(base),
    IVA: formatearImporte(iva),
    Total: formatearImporte(total)
  });
}

function pintarLineas(lineas = [...factura]) {
  const filas = lineas.map((l, i) => [
    i + 1,
    l.codigo,
    l.concepto,
    l.unidades,
    formatearImporte(l.precioUnitario),
    formatearImporte(l.importe),
    "—"
  ]);
  pintarTabla("#lineas", filas);
}

function pintarCatalogo(productos = catalogo.productos) {
  const filas = productos.map((p) => [
    p.codigo,
    p.nombre,
    p.categoria,
    formatearImporte(p.precio),
    p.stock,
    "—"
  ]);
  pintarTabla("#catalogo", filas);
}

function pintarFacturas() {
  pintarResumen("#ficha-principal", factura);
  pintarResumen("#oferta", duplicado);
  pintarLineas();
  document.querySelector("#ticket").textContent = generarTicket(factura);
  guardarBorrador(factura);
}

// --- 4. Eventos básicos ------------------------------------------------------

document.querySelector("#form-linea").addEventListener("submit", (event) => {
  event.preventDefault();
  const codigo = Number(document.querySelector("#codigo").value);
  const unidades = Number(document.querySelector("#unidades").value);
  const producto = catalogo.buscar(codigo);
  if (!producto) {
    mostrarEstado(`No existe ningún producto con el código ${codigo}.`);
    return;
  }
  factura.agregarLinea(LineaFactura.desdeProducto(producto, unidades));
  pintarFacturas();
  mostrarEstado(`Añadida línea: ${producto.nombre} × ${unidades}.`);
});

document.querySelector("#quitar").addEventListener("click", () => {
  const resultado = factura.quitarUltima();
  pintarFacturas();
  mostrarEstado(resultado ? `Quitada: ${resultado.linea.concepto}.` : "No hay líneas que quitar.");
});

document.querySelector("#ordenar").addEventListener("click", () => {
  pintarLineas(factura.lineas.toSorted((a, b) => b.importe - a.importe));
  mostrarEstado("Líneas ordenadas por importe (vista temporal).");
});

document.querySelector("#buscar").addEventListener("input", (event) => {
  const texto = event.target.value;
  guardarBusqueda(texto);
  pintarCatalogo(catalogo.filtrar(texto));
});

document.querySelector("#recalcular").addEventListener("click", () => {
  const primera = factura.lineas[0];
  if (primera) {
    factura.cambiarUnidades(primera.codigo, 1);
  }
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${formatearImporte(factura.total)}`);
});

document.querySelector("#borrar-borrador").addEventListener("click", () => {
  borrarBorrador();
  mostrarEstado("Borrador eliminado.");
});

// --- 5. Inicio ---------------------------------------------------------------

const recuperado = cargarBorrador(factura);
const busquedaInicial = cargarBusqueda();
document.querySelector("#buscar").value = busquedaInicial;
pintarCatalogo(catalogo.filtrar(busquedaInicial));
pintarFacturas();
mostrarEstado(recuperado ? "Borrador recuperado." : "Bloque 3 listo.");
