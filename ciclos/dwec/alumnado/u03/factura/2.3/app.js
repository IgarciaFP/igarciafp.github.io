// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 2.3
// -----------------------------------------------------------------------------
// Al empezar la sección 2 hemos limpiado app.js: se han quitado las pruebas de
// consola de la sección 1 y se conserva solo el código que construye la aplicación.
// Cada bloque nuevo empieza con el número del apartado en el que se añadió.
// =============================================================================

// Funciones de pintado que se dan hechas (ver ui.js).
import { pintarFicha, pintarTabla, mostrarEstado } from "./ui.js";

console.log("app.js cargado correctamente");


// =============================================================================
// SECCIÓN 1 · Objetos (versión limpia)
// =============================================================================

// (1.1) Configuración común, congelada.
const configuracion = Object.freeze({
  iva: 0.21,
  moneda: "€"
});

// (1.1) Emisor con propiedades abreviadas.
const nombre = "TecnoShop S.L.";
const cif = "B00000000";
const ciudad = "Granada";
const proveedor = { nombre, cif, ciudad };

// (1.1 y 1.3) Factura principal: datos y métodos en el mismo objeto literal.
const factura = {
  numero: "F-2026-0001",
  fecha: "2026-12-02",
  cliente: {
    nombre: "Lucía Martín",
    nif: "12345678Z",
    email: "lucia@example.com"
  },
  proveedor,
  // (2.1) La factura ya no tiene un único concepto: tiene un array de líneas.
  // Cada línea es un objeto con la misma estructura.
  lineas: [
    { codigo: 101, concepto: "Teclado mecánico", categoria: "periféricos", unidades: 2, precioUnitario: 35 },
    { codigo: 103, concepto: "Monitor 27 pulgadas", categoria: "pantallas", unidades: 1, precioUnitario: 180 }
  ],
  pagada: false,
  formaPago: "Tarjeta",

  // (2.1) La base es la suma de los importes de todas las líneas.
  calcularBase() {
    let base = 0;
    for (const linea of this.lineas) {
      base += linea.unidades * linea.precioUnitario;
    }
    return base;
  },
  calcularIva() {
    return this.calcularBase() * configuracion.iva;
  },
  calcularTotal() {
    return this.calcularBase() + this.calcularIva();
  }
};

// (1.7) Duplicar una factura: copia profunda de los datos y los mismos métodos.
function duplicarFactura(original, nuevoNumero) {
  const { calcularBase, calcularIva, calcularTotal, ...datos } = original;

  const copia = structuredClone(datos); // También copia el array de líneas y sus objetos.
  copia.numero = nuevoNumero;
  copia.pagada = false;
  copia.calcularBase = calcularBase;
  copia.calcularIva = calcularIva;
  copia.calcularTotal = calcularTotal;

  return copia;
}

// (1.2 y 1.4) Duplicado con otro email y una dirección de envío.
const duplicado = duplicarFactura(factura, "F-2026-0002");
duplicado.cliente.email = "lucia.martin@example.com";
duplicado.cliente.direccion = { calle: "Gran Vía 10", ciudad: "Málaga" };
duplicado.lineas[0].unidades = 1; // Solo cambia la copia: structuredClone copió cada línea.

// (1.5) Totales agrupados en un objeto.
function calcularTotales(unaFactura) {
  return {
    base: unaFactura.calcularBase(),
    iva: unaFactura.calcularIva(),
    total: unaFactura.calcularTotal()
  };
}

// (1.4 y 1.5) Ficha resumen con parámetros desestructurados y datos opcionales.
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
    Líneas: lineas.length,
    Base: `${base} ${moneda}`,
    IVA: `${iva} ${moneda}`,
    Total: `${total} ${moneda}`
  });
}

// (1.6) Filas [dato, valor] de un objeto, sin métodos y con prefijo en los anidados.
function filasDeObjeto(objeto, prefijo = "") {
  const filas = [];

  for (const [clave, valor] of Object.entries(objeto)) {
    if (typeof valor === "function") {
      continue;
    }

    // (2.1) Un array también es un objeto: lo detectamos con Array.isArray().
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

// Pinta todo lo que depende de las facturas. Se llama tras cada cambio.
function pintarFacturas() {
  pintarResumen("#ficha-principal", factura, calcularTotales(factura));
  pintarResumen("#oferta", duplicado, calcularTotales(duplicado));
  pintarTabla("#detalles", filasDeObjeto(factura));
  pintarLineas();
}

// (1.3) Botón «Recalcular total»: función flecha para no perder this.
document.querySelector("#recalcular").addEventListener("click", () => {
  const primera = factura.lineas[0];
  if (primera !== undefined) {
    primera.unidades += 1;
  }
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${factura.calcularTotal()} ${configuracion.moneda}`);
});


// =============================================================================
// SECCIÓN 2 · Arrays
// =============================================================================

// -----------------------------------------------------------------------------
// 2.1 · Estructura y recorrido
// Reto: una factura puede incluir varios productos. Pasar a un array de líneas,
// crear el catálogo de la tienda y pintar ambos en sus tablas.
// -----------------------------------------------------------------------------

// Catálogo de la tienda: array de objetos con estructura coherente.
const catalogo = [
  { id: 101, nombre: "Teclado mecánico", categoria: "periféricos", precio: 35, stock: 8 },
  { id: 102, nombre: "Ratón inalámbrico", categoria: "periféricos", precio: 20, stock: 0 },
  { id: 103, nombre: "Monitor 27 pulgadas", categoria: "pantallas", precio: 180, stock: 3 },
  { id: 104, nombre: "Alfombrilla", categoria: "accesorios", precio: 8, stock: 15 }
];

console.log(catalogo.length);               // 4
console.log(catalogo[0].nombre);            // Teclado mecánico
console.log(catalogo.at(-1).nombre);        // Alfombrilla: at() admite posiciones negativas
console.log(catalogo[-1]);                  // undefined: los corchetes no
console.log(Array.isArray(factura.lineas)); // true
console.log(typeof factura.lineas);         // object

// forEach(): una acción con cada elemento (devuelve undefined).
factura.lineas.forEach((linea, indice) => {
  console.log(`${indice}: ${linea.concepto}`);
});

// Filas del catálogo: recorremos con for...of y añadimos un array por fila.
function pintarCatalogo() {
  const filas = [];
  for (const producto of catalogo) {
    filas.push([producto.id, producto.nombre, producto.categoria, `${producto.precio} €`, producto.stock]);
  }
  pintarTabla("#catalogo", filas);
}

// Filas de las líneas: entries() proporciona el índice y el elemento.
// El parámetro permite pintar otra lista (por ejemplo, una ordenada en 2.2).
function pintarLineas(lineas = factura.lineas) {
  const filas = [];
  for (const [indice, linea] of lineas.entries()) {
    const importe = linea.unidades * linea.precioUnitario;
    filas.push([indice + 1, linea.codigo, linea.concepto, linea.unidades, `${linea.precioUnitario} €`, `${importe} €`]);
  }
  pintarTabla("#lineas", filas);
}


// -----------------------------------------------------------------------------
// 2.2 · Modificar
// Reto: añadir líneas desde el formulario, quitar la última y ver las líneas
// ordenadas por importe sin cambiar el orden de la factura.
// -----------------------------------------------------------------------------

const formLinea = document.querySelector("#form-linea");
const campoCodigo = document.querySelector("#codigo");
const campoUnidades = document.querySelector("#unidades");

// Crea una línea a partir de un producto del catálogo (unidades: propiedad abreviada).
function crearLinea(producto, unidades) {
  return {
    codigo: producto.id,
    concepto: producto.nombre,
    categoria: producto.categoria,
    unidades,
    precioUnitario: producto.precio
  };
}

// Ordenar: toSorted() devuelve un array NUEVO; la factura conserva su orden.
// Con sort() cambiaríamos el orden de la propia factura.
document.querySelector("#ordenar").addEventListener("click", () => {
  const ordenadas = factura.lineas.toSorted(
    (a, b) => b.unidades * b.precioUnitario - a.unidades * a.precioUnitario
  );
  pintarLineas(ordenadas);
  mostrarEstado("Vista ordenada por importe (de mayor a menor). La factura no ha cambiado.");
});


// -----------------------------------------------------------------------------
// 2.3 · Buscar
// Reto: buscar productos por código con find(), sumar unidades si el producto
// ya está en la factura, quitar la línea de un código concreto y comprobar si
// la factura es válida.
// -----------------------------------------------------------------------------

// find(): primer elemento que cumple la condición, o undefined.
function buscarProducto(codigo) {
  return catalogo.find(producto => producto.id === codigo);
}

// La factura es válida si tiene alguna línea y todas tienen unidades.
// (every() en un array vacío devuelve true: por eso comprobamos también la longitud).
function facturaValida(unaFactura) {
  return unaFactura.lineas.length > 0 && unaFactura.lineas.every(linea => linea.unidades > 0);
}

function estadoValidez() {
  const sinStock = factura.lineas.some(linea => buscarProducto(linea.codigo)?.stock === 0);
  const validez = facturaValida(factura) ? "Factura válida." : "Factura no válida: no tiene líneas.";
  return sinStock ? `${validez} Atención: hay productos sin stock.` : validez;
}

formLinea.addEventListener("submit", evento => {
  evento.preventDefault();
  const codigo = Number(campoCodigo.value);
  const unidades = Number(campoUnidades.value);
  const producto = buscarProducto(codigo);

  if (producto === undefined) {
    mostrarEstado(`No existe ningún producto con el código ${codigo}.`);
    return;
  }

  // Si el producto ya está en la factura, sumamos unidades en lugar de repetir la línea.
  const existente = factura.lineas.find(linea => linea.codigo === codigo);
  if (existente !== undefined) {
    existente.unidades += unidades;
  } else {
    factura.lineas.push(crearLinea(producto, unidades));
  }

  pintarFacturas();
  mostrarEstado(`Añadido «${producto.nombre}». ${estadoValidez()}`);
});

// Quitar la línea del código indicado: findIndex() + splice().
document.querySelector("#quitar").addEventListener("click", () => {
  const codigo = Number(campoCodigo.value);
  const indice = factura.lineas.findIndex(linea => linea.codigo === codigo);

  // Imprescindible: splice(-1, 1) quitaría la última línea aunque no exista el código.
  if (indice === -1) {
    mostrarEstado(`La factura no tiene ninguna línea con el código ${codigo}.`);
    return;
  }

  const [quitada] = factura.lineas.splice(indice, 1); // splice() devuelve un array con lo eliminado.
  pintarFacturas();
  mostrarEstado(`Quitada la línea «${quitada.concepto}». ${estadoValidez()}`);
});


// -----------------------------------------------------------------------------
// Pintado inicial
// -----------------------------------------------------------------------------
pintarCatalogo();
pintarFacturas();
mostrarEstado(`La factura tiene ${factura.lineas.length} líneas y el catálogo, ${catalogo.length} productos.`);
