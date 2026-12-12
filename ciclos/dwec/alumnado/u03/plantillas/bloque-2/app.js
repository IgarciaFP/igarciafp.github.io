// =============================================================================
// app.js · UD03 · Punto de partida limpio y modular del Bloque 2 (Secc. 4–7)
// Adapta la sección «Datos de tu ámbito» antes de empezar los hitos.
// =============================================================================

import { pintarFicha, pintarTabla, mostrarEstado } from "./ui.js";
import { LineaFactura, Factura, FacturaRectificativa, Catalogo } from "./modelo.js";

// --- 1. Datos de tu ámbito (adapta esto a Hotel, Gimnasio, Taller, etc.) -----

const MONEDA = "€";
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
  fecha: "2026-12-02",
  cliente: { nombre: "Lucía Martín", nif: "12345678Z", email: "lucia@example.com" },
  proveedor,
  lineas: [
    LineaFactura.desdeProducto(catalogo.buscar(101), 2),
    LineaFactura.desdeProducto(catalogo.buscar(102), 1)
  ]
});

const duplicado = factura.duplicar("F-2026-0002");
duplicado.cliente.direccion = { calle: "Gran Vía 10", ciudad: "Málaga" };

const rectificativa = new FacturaRectificativa(
  {
    numero: "R-2026-0001",
    fecha: "2026-12-02",
    cliente: factura.cliente,
    proveedor,
    lineas: [LineaFactura.desdeProducto(catalogo.buscar(102), 1)]
  },
  "Producto defectuoso"
);

// --- 3. Presentación ---------------------------------------------------------

function pintarResumen(selector, unaFactura) {
  const {
    fecha,
    lineas,
    base,
    iva,
    total,
    cliente: { nombre, nif, direccion, telefono = "Sin indicar" }
  } = unaFactura;

  const datos = {
    Fecha: String(fecha),
    Cliente: `${nombre} (${nif})`,
    "Envío a": direccion?.ciudad ?? "Sin indicar",
    Teléfono: telefono,
    Líneas: `${lineas.length} (${lineas.map((l) => l.concepto).join(", ") || "sin líneas"})`,
    Base: `${base} ${MONEDA}`,
    IVA: `${iva} ${MONEDA}`,
    Total: `${total} ${MONEDA}`
  };

  if (unaFactura instanceof FacturaRectificativa) {
    datos.Motivo = unaFactura.motivo;
  }

  pintarFicha(selector, unaFactura.describir(), datos);
}

function pintarLineas(lineas = factura.lineas) {
  const filas = lineas.map((linea, i) => [
    i + 1,
    linea.codigo,
    linea.concepto,
    linea.unidades,
    `${linea.precioUnitario} ${MONEDA}`,
    `${linea.importe} ${MONEDA}`
  ]);
  pintarTabla("#lineas", filas);
}

function pintarCatalogo(productos = catalogo.productos) {
  const filas = productos.map((p) => [
    p.codigo,
    p.nombre,
    p.categoria,
    `${p.precio} ${MONEDA}`,
    p.stock
  ]);
  pintarTabla("#catalogo", filas);
}

function pintarCategorias() {
  const porCategoria = Object.groupBy(factura.lineas, (l) => l.categoria);
  const filas = Object.entries(porCategoria).map(([cat, grupo]) => [
    cat,
    `${grupo.reduce((s, l) => s + l.importe, 0)} ${MONEDA}`
  ]);
  pintarTabla("#categorias", filas);
}

function pintarFacturas() {
  pintarResumen("#ficha-principal", factura);
  pintarResumen("#oferta", duplicado);
  pintarResumen("#especial", rectificativa);
  pintarLineas();
  pintarCategorias();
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
  const quitada = factura.quitarUltima();
  pintarFacturas();
  mostrarEstado(quitada ? `Quitada: ${quitada.concepto}.` : "No hay líneas que quitar.");
});

document.querySelector("#ordenar").addEventListener("click", () => {
  const ordenadas = factura.lineas.toSorted((a, b) => b.importe - a.importe);
  pintarLineas(ordenadas);
  mostrarEstado("Líneas ordenadas por importe (vista temporal).");
});

document.querySelector("#recalcular").addEventListener("click", () => {
  const primera = factura.lineas[0];
  if (primera) {
    factura.agregarLinea(new LineaFactura(primera.codigo, primera.concepto, primera.categoria, 1, primera.precioUnitario));
  }
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${factura.total} ${MONEDA}`);
});

// --- 5. Inicio ---------------------------------------------------------------

pintarCatalogo();
pintarFacturas();
mostrarEstado(`Bloque 2 listo · ${catalogo.cantidad} productos en catálogo.`);
