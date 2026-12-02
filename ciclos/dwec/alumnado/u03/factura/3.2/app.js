// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 3.2
// -----------------------------------------------------------------------------
// Al empezar la sección 3 hemos limpiado app.js: se han quitado las pruebas de
// consola de la sección 2. Los comentarios (1.x), (2.x) y (3.x) indican en qué
// apartado se añadió o se reescribió cada parte.
// =============================================================================

// Funciones de pintado que se dan hechas (ver ui.js).
import { pintarFicha, pintarTabla, mostrarEstado } from "./ui.js";

console.log("app.js cargado correctamente");


// -----------------------------------------------------------------------------
// Configuración y emisor (1.1)
// -----------------------------------------------------------------------------
const configuracion = Object.freeze({
  iva: 0.21,
  moneda: "€"
});

const nombre = "TecnoShop S.L.";
const cif = "B00000000";
const ciudad = "Granada";
const proveedor = { nombre, cif, ciudad };


// -----------------------------------------------------------------------------
// Catálogo (2.1)
// -----------------------------------------------------------------------------

const catalogo = [
  { id: 101, nombre: "Teclado mecánico", categoria: "periféricos", precio: 35, stock: 8 },
  { id: 102, nombre: "Ratón inalámbrico", categoria: "periféricos", precio: 20, stock: 0 },
  { id: 103, nombre: "Monitor 27 pulgadas", categoria: "pantallas", precio: 180, stock: 3 },
  { id: 104, nombre: "Alfombrilla", categoria: "accesorios", precio: 8, stock: 15 }
];

// (2.3) find(): primer producto con ese código, o undefined.
function buscarProducto(codigo) {
  return catalogo.find(producto => producto.id === codigo);
}


// -----------------------------------------------------------------------------
// Líneas de factura
// -----------------------------------------------------------------------------
// (3.1) Función constructora: define una vez cómo se construye cada línea.
// Se llama con new, que crea el objeto, lo usa como this y lo devuelve.
function LineaFactura(codigo, concepto, categoria, unidades, precioUnitario) {
  this.codigo = codigo;
  this.concepto = concepto;
  this.categoria = categoria;
  this.unidades = unidades;
  this.precioUnitario = precioUnitario;
}

// (3.1) crearLinea() utiliza ahora la constructora.
function crearLinea(producto, unidades) {
  return new LineaFactura(producto.id, producto.nombre, producto.categoria, unidades, producto.precio);
}

// (3.2) El método se guarda UNA sola vez en el prototipo y lo comparten todas
// las líneas creadas con new LineaFactura(...). Sustituye a importeLinea().
LineaFactura.prototype.calcularImporte = function () {
  return this.unidades * this.precioUnitario;
};


// -----------------------------------------------------------------------------
// Facturas
// -----------------------------------------------------------------------------
// (1.1, 1.3 y 2.1) Factura principal: datos, líneas y métodos en un objeto literal.
const factura = {
  numero: "F-2026-0001",
  fecha: "2026-12-02",
  cliente: {
    nombre: "Lucía Martín",
    nif: "12345678Z",
    email: "lucia@example.com"
  },
  proveedor,
  lineas: [
    // (3.1) Las líneas se crean con new: misma estructura garantizada.
    new LineaFactura(101, "Teclado mecánico", "periféricos", 2, 35),
    new LineaFactura(103, "Monitor 27 pulgadas", "pantallas", 1, 180)
  ],
  pagada: false,
  formaPago: "Tarjeta",

  calcularBase() {
    return this.lineas.reduce((acumulado, linea) => acumulado + linea.calcularImporte(), 0);
  },
  calcularIva() {
    return this.calcularBase() * configuracion.iva;
  },
  calcularTotal() {
    return this.calcularBase() + this.calcularIva();
  }
};

// (3.2) Propiedad propia frente a propiedad heredada del prototipo.
const [primeraLinea, segundaLinea] = factura.lineas;
console.log(primeraLinea.calcularImporte === segundaLinea.calcularImporte); // true: la misma función
console.log(Object.hasOwn(primeraLinea, "concepto"));                       // true
console.log(Object.hasOwn(primeraLinea, "calcularImporte"));                // false: está en el prototipo
console.log("calcularImporte" in primeraLinea);                             // true: in mira también la cadena

// (1.7) Duplicar: copia profunda de los datos y los mismos métodos.
function duplicarFactura(original, nuevoNumero) {
  const { calcularBase, calcularIva, calcularTotal, ...datos } = original;

  const copia = structuredClone(datos);
  copia.numero = nuevoNumero;
  copia.pagada = false;
  copia.calcularBase = calcularBase;
  copia.calcularIva = calcularIva;
  copia.calcularTotal = calcularTotal;

  // (3.2) structuredClone() NO conserva los prototipos: las líneas copiadas serían
  // objetos literales sin calcularImporte(). Las reconstruimos con new.
  copia.lineas = copia.lineas.map(linea =>
    new LineaFactura(linea.codigo, linea.concepto, linea.categoria, linea.unidades, linea.precioUnitario)
  );

  return copia;
}

const duplicado = duplicarFactura(factura, "F-2026-0002");
duplicado.cliente.email = "lucia.martin@example.com";
duplicado.cliente.direccion = { calle: "Gran Vía 10", ciudad: "Málaga" };
duplicado.lineas[0].unidades = 1;

// (2.3) Válida si tiene líneas y todas tienen unidades.
function facturaValida(unaFactura) {
  return unaFactura.lineas.length > 0 && unaFactura.lineas.every(linea => linea.unidades > 0);
}


// -----------------------------------------------------------------------------
// Presentación
// -----------------------------------------------------------------------------
// (1.5) Totales agrupados en un objeto.
function calcularTotales(unaFactura) {
  return {
    base: unaFactura.calcularBase(),
    iva: unaFactura.calcularIva(),
    total: unaFactura.calcularTotal()
  };
}

// (1.4, 1.5 y 2.4) Ficha resumen con parámetros desestructurados.
function pintarResumen(selector, {
  numero,
  fecha,
  lineas,
  cliente: { nombre, nif, direccion, telefono = "Sin indicar" }
}, { base, iva, total }) {
  const [anio, mes, dia] = fecha.split("-");
  const { moneda } = configuracion;

  pintarFicha(selector, `Factura ${numero}`, {
    Fecha: `${dia}/${mes}/${anio}`,
    Cliente: `${nombre} (${nif})`,
    "Envío a": direccion?.ciudad ?? "Sin indicar",
    Teléfono: telefono,
    Conceptos: lineas.map(linea => linea.concepto).join(", "),
    Base: `${base} ${moneda}`,
    IVA: `${iva} ${moneda}`,
    Total: `${total} ${moneda}`
  });
}

// (1.6 y 2.1) Filas [dato, valor] de un objeto, sin métodos y con prefijo en los anidados.
function filasDeObjeto(objeto, prefijo = "") {
  const filas = [];

  for (const [clave, valor] of Object.entries(objeto)) {
    if (typeof valor === "function") {
      continue;
    }

    if (Array.isArray(valor)) {
      filas.push([`${prefijo}${clave}`, `${valor.length} elementos`]);
      continue;
    }

    if (typeof valor === "object" && valor !== null) {
      filas.push(...filasDeObjeto(valor, `${prefijo}${clave}.`));
    } else {
      filas.push([`${prefijo}${clave}`, valor]);
    }
  }

  return filas;
}

// (2.4) Tablas de catálogo, líneas y categorías con map(), groupBy() y reduce().
function pintarCatalogo() {
  pintarTabla("#catalogo", catalogo.map(producto => [
    producto.id, producto.nombre, producto.categoria, `${producto.precio} €`, producto.stock
  ]));
}

function pintarLineas(lineas = factura.lineas) {
  pintarTabla("#lineas", lineas.map((linea, indice) => [
    indice + 1, linea.codigo, linea.concepto, linea.unidades,
    `${linea.precioUnitario} €`, `${linea.calcularImporte()} €`
  ]));
}

function pintarCategorias() {
  const porCategoria = Object.groupBy(factura.lineas, linea => linea.categoria);

  const filas = Object.entries(porCategoria).map(([categoria, lineas]) => [
    categoria,
    `${lineas.reduce((acumulado, linea) => acumulado + linea.calcularImporte(), 0)} €`
  ]);

  pintarTabla("#categorias", filas);
}

// Pinta todo lo que depende de las facturas. Se llama tras cada cambio.
function pintarFacturas() {
  pintarResumen("#ficha-principal", factura, calcularTotales(factura));
  pintarResumen("#oferta", duplicado, calcularTotales(duplicado));
  pintarTabla("#detalles", filasDeObjeto(factura));
  pintarLineas();
  pintarCategorias();
}

// (2.5) Resumen: número de líneas, unidades totales y concepto de mayor importe.
function resumenFactura({ lineas }) {
  if (lineas.length === 0) {
    return null;
  }

  const unidades = lineas.reduce((acumulado, linea) => acumulado + linea.unidades, 0);
  const [masCara] = lineas.toSorted((a, b) => b.calcularImporte() - a.calcularImporte());

  return { lineas: lineas.length, unidades, masCara: masCara.concepto };
}

function estadoValidez() {
  const sinStock = factura.lineas.some(linea => buscarProducto(linea.codigo)?.stock === 0);
  const validez = facturaValida(factura) ? "Factura válida." : "Factura no válida: no tiene líneas.";
  return sinStock ? `${validez} Atención: hay productos sin stock.` : validez;
}


// -----------------------------------------------------------------------------
// Eventos
// -----------------------------------------------------------------------------
const formLinea = document.querySelector("#form-linea");
const campoCodigo = document.querySelector("#codigo");
const campoUnidades = document.querySelector("#unidades");

// (2.2 y 2.3) Añadir una línea, o sumar unidades si el producto ya está.
formLinea.addEventListener("submit", evento => {
  evento.preventDefault();
  const codigo = Number(campoCodigo.value);
  const unidades = Number(campoUnidades.value);
  const producto = buscarProducto(codigo);

  if (producto === undefined) {
    mostrarEstado(`No existe ningún producto con el código ${codigo}.`);
    return;
  }

  const existente = factura.lineas.find(linea => linea.codigo === codigo);
  if (existente !== undefined) {
    existente.unidades += unidades;
  } else {
    factura.lineas.push(crearLinea(producto, unidades));
  }

  pintarFacturas();
  mostrarEstado(`Añadido «${producto.nombre}». ${estadoValidez()}`);
});

// (2.3) Quitar la línea del código indicado.
document.querySelector("#quitar").addEventListener("click", () => {
  const codigo = Number(campoCodigo.value);
  const indice = factura.lineas.findIndex(linea => linea.codigo === codigo);
  const quitada = indice === -1 ? undefined : factura.lineas.splice(indice, 1)[0];

  if (quitada === undefined) {
    mostrarEstado(`La factura no tiene ninguna línea con el código ${codigo}.`);
    return;
  }

  pintarFacturas();
  mostrarEstado(`Quitada la línea «${quitada.concepto}». ${estadoValidez()}`);
});

// (2.2) Vista ordenada por importe; la factura conserva su orden.
document.querySelector("#ordenar").addEventListener("click", () => {
  pintarLineas(factura.lineas.toSorted((a, b) => b.calcularImporte() - a.calcularImporte()));
  mostrarEstado("Vista ordenada por importe (de mayor a menor). La factura no ha cambiado.");
});

// (1.3) Recalcular: suma una unidad a la primera línea.
document.querySelector("#recalcular").addEventListener("click", () => {
  const primera = factura.lineas[0];
  if (primera !== undefined) {
    primera.unidades += 1;
  }
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${factura.calcularTotal()} ${configuracion.moneda}`);
});


// -----------------------------------------------------------------------------
// Pintado inicial
// -----------------------------------------------------------------------------
pintarCatalogo();
pintarFacturas();

const resumen = resumenFactura(factura);
mostrarEstado(`${resumen.lineas} líneas · ${resumen.unidades} unidades · mayor importe: ${resumen.masCara}.`);
