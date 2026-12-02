// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 2.0 (punto de partida de la sección 2)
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
  concepto: "Teclado mecánico",
  unidades: 3,
  precioUnitario: 35,
  pagada: false,
  formaPago: "Tarjeta",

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
duplicado.unidades = 1;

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
  concepto,
  unidades,
  cliente: { nombre, nif, direccion, telefono = "Sin indicar" }
}, { base, iva, total }) {
  const [anio, mes, dia] = fecha.split("-");
  const { moneda } = configuracion;

  pintarFicha(selector, `Factura ${numero}`, {
    Fecha: `${dia}/${mes}/${anio}`,
    Cliente: `${nombre} (${nif})`,
    "Envío a": direccion?.ciudad ?? "Sin indicar",
    Teléfono: telefono,
    Concepto: concepto,
    Unidades: unidades,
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
}

// (1.3) Botón «Recalcular total»: función flecha para no perder this.
document.querySelector("#recalcular").addEventListener("click", () => {
  factura.unidades += 1;
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${factura.calcularTotal()} ${configuracion.moneda}`);
});


// -----------------------------------------------------------------------------
// Pintado inicial
// -----------------------------------------------------------------------------
pintarFacturas();
mostrarEstado("Sección 1 completada. Añade el HTML de la sección 2 para empezar.");
