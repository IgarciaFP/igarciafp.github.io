// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 1.7
// -----------------------------------------------------------------------------
// Cada bloque empieza con el número del apartado en el que se añadió.
// Las marcas ✅ y ❌ señalan la forma correcta y el error que queremos evitar.
// =============================================================================

// Funciones de pintado que se dan hechas (ver ui.js).
import { pintarFicha, pintarTabla, mostrarEstado } from "./ui.js";

// Prueba de carga (puesta en marcha).
console.log("app.js cargado correctamente");


// -----------------------------------------------------------------------------
// 1.1 · Objetos literales
// Reto: representar la factura principal con sus datos, su cliente y su
// proveedor; consultar y actualizar propiedades y mostrar la ficha.
// -----------------------------------------------------------------------------

// Configuración común a todas las facturas.
// Object.freeze() impide modificarla: en un módulo, intentarlo lanza un TypeError.
const configuracion = Object.freeze({
  iva: 0.21,
  moneda: "€"
});

// Datos del emisor con propiedades abreviadas: la clave coincide con la variable.
const nombre = "TecnoShop S.L.";
const cif = "B00000000";
const ciudad = "Granada";
const proveedor = { nombre, cif, ciudad }; // = { nombre: nombre, cif: cif, ciudad: ciudad }

// Factura principal: datos simples y dos objetos anidados (cliente y proveedor).
const factura = {
  numero: "F-2026-0001",
  fecha: "2026-12-02", // Texto por ahora; en la sección 5 trabajaremos con Date.
  cliente: {
    nombre: "Lucía Martín",
    nif: "12345678Z",
    email: "lucia@example.com"
  },
  proveedor,
  concepto: "Teclado mecánico",
  unidades: 2,
  precioUnitario: 35,
  pagada: false
};

// Consultar propiedades: con punto o con corchetes.
console.log(factura.numero);            // F-2026-0001
console.log(factura["precioUnitario"]); // 35
console.log(factura.cliente.email);     // lucia@example.com (objeto anidado)

// Con corchetes, el nombre de la propiedad puede estar en una variable.
const campo = "unidades";
console.log(factura[campo]); // 2
console.log(factura.campo);  // undefined: busca una propiedad llamada "campo"

// Modificar, añadir y eliminar propiedades.
// const impide reasignar la variable, no cambiar el objeto.
factura.unidades = 3;                      // Modifica
factura.formaPago = "Tarjeta";             // Añade
factura.notaInterna = "Revisar el stock";  // Añade...
delete factura.notaInterna;                // ...y elimina

// configuracion.iva = 0.10; // ❌ TypeError: el objeto está congelado.


// -----------------------------------------------------------------------------
// 1.2 · Referencias y copia
// Reto: crear la factura F-2026-0002 para el mismo cliente a partir de la
// primera, sin modificar la original, y mostrarla en #oferta.
// -----------------------------------------------------------------------------

// ❌ Asignar NO copia: alias y factura son el mismo objeto.
const alias = factura;
console.log(alias === factura); // true

// ❌ La copia superficial crea otro objeto exterior, pero comparte los anidados.
const copiaSuperficial = { ...factura, numero: "F-2026-0002" };
console.log(copiaSuperficial === factura);                 // false: objetos distintos
console.log(copiaSuperficial.cliente === factura.cliente); // true: ¡el cliente es compartido!

// ✅ structuredClone() copia también los objetos anidados.
const duplicado = structuredClone(factura);
duplicado.numero = "F-2026-0002";
duplicado.unidades = 1;
duplicado.cliente.email = "lucia.martin@example.com";

console.log(factura.cliente.email);   // lucia@example.com: la original no cambia
console.log(duplicado.cliente.email); // lucia.martin@example.com


// -----------------------------------------------------------------------------
// 1.3 · Métodos y this
// Reto: calcular la base, el IVA y el total con métodos y conectar el botón
// «Recalcular total» sin que el método pierda su objeto.
// -----------------------------------------------------------------------------

// Las operaciones se escriben una sola vez, con la sintaxis de método.
// this será el objeto desde el que se llame al método.
const operaciones = {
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

// Asignamos las MISMAS funciones a las dos facturas.
// Se añaden después de duplicar porque structuredClone() no copia funciones.
factura.calcularBase = operaciones.calcularBase;
factura.calcularIva = operaciones.calcularIva;
factura.calcularTotal = operaciones.calcularTotal;

duplicado.calcularBase = operaciones.calcularBase;
duplicado.calcularIva = operaciones.calcularIva;
duplicado.calcularTotal = operaciones.calcularTotal;

console.log(factura.calcularBase());   // 105: this es factura (3 × 35)
console.log(duplicado.calcularBase()); // 35: this es duplicado (1 × 35)

// ❌ Si guardamos el método en una variable, se pierde el objeto:
// const calcular = factura.calcularTotal;
// calcular(); // TypeError: this es undefined en un módulo

// Botón «Recalcular total»: añade una unidad y vuelve a calcular.
const botonRecalcular = document.querySelector("#recalcular");

// ❌ botonRecalcular.addEventListener("click", factura.calcularTotal);
//    El navegador llama a la función con this = el botón, que no tiene calcularBase():
//    TypeError: this.calcularBase is not a function.

// ✅ La función flecha mantiene la llamada factura.calcularTotal(): this es factura.
botonRecalcular.addEventListener("click", () => {
  factura.unidades += 1;
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${factura.calcularTotal()} ${configuracion.moneda}`);
});


// -----------------------------------------------------------------------------
// 1.4 · Encadenamiento opcional ?.
// Reto: mostrar la ficha aunque falten datos opcionales del cliente
// (dirección de envío o teléfono), con «Sin indicar» donde falte un dato.
// -----------------------------------------------------------------------------

// La factura principal no tiene dirección ni teléfono.
// console.log(factura.cliente.direccion.ciudad); // ❌ TypeError: direccion es undefined
console.log(factura.cliente.direccion?.ciudad);                  // undefined
console.log(factura.cliente.direccion?.ciudad ?? "Sin indicar"); // Sin indicar

// Al duplicado le añadimos una dirección de envío (solo a la copia).
duplicado.cliente.direccion = { calle: "Gran Vía 10", ciudad: "Málaga" };
console.log(duplicado.cliente.direccion?.ciudad ?? "Sin indicar"); // Málaga

// Métodos opcionales: solo se llaman si existen.
factura.enviarPorEmail?.(); // No existe: no se llama y no hay error.


// -----------------------------------------------------------------------------
// 1.5 · Desestructuración
// Reto: sustituir el pintado repetido por una función reutilizable que extraiga
// de cada factura solo los datos que necesita.
// -----------------------------------------------------------------------------

// Desestructurar un objeto: se seleccionan las propiedades por su nombre.
const { numero, concepto } = factura;
console.log(numero, concepto); // F-2026-0001 Teclado mecánico

// Renombrar y dar un valor predeterminado (solo se usa si el dato es undefined).
const { numero: numeroDuplicado, descuento = 0 } = duplicado;
console.log(numeroDuplicado, descuento); // F-2026-0002 0

// Calcular los totales de una factura y devolverlos agrupados en un objeto.
function calcularTotales(unaFactura) {
  return {
    base: unaFactura.calcularBase(),
    iva: unaFactura.calcularIva(),
    total: unaFactura.calcularTotal()
  };
}

// Desestructurar parámetros: la función recibe objetos y extrae lo que necesita.
// - Del cliente (anidado) tomamos nombre, nif y direccion; telefono tiene valor predeterminado.
// - Del segundo objeto tomamos base, iva y total.
function pintarResumen(selector, {
  numero,
  fecha,
  concepto,
  unidades,
  cliente: { nombre, nif, direccion, telefono = "Sin indicar" }
}, { base, iva, total }) {
  // Desestructurar un array: se selecciona por posición.
  // split("-") divide el texto en un array (lo veremos en 4.3): ["2026", "12", "02"]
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


// -----------------------------------------------------------------------------
// 1.6 · Recorrer un objeto: claves, valores y entradas
// Reto: rellenar automáticamente la tabla #detalles con todos los datos de la
// factura, sin escribir cada fila a mano.
// -----------------------------------------------------------------------------

console.log(Object.keys(factura));   // ["numero", "fecha", "cliente", ...]
console.log(Object.values(factura)); // ["F-2026-0001", "2026-12-02", {...}, ...]

// Convierte un objeto en filas [dato, valor] para la tabla.
// - Los métodos se omiten: no son datos.
// - Los objetos anidados se recorren y sus claves se escriben con prefijo (cliente.nif).
function filasDeObjeto(objeto, prefijo = "") {
  const filas = [];

  for (const [clave, valor] of Object.entries(objeto)) {
    if (typeof valor === "function") {
      continue;
    }

    if (typeof valor === "object" && valor !== null) {
      // Llamada a la propia función: el prefijo acumula la ruta (cliente.direccion.ciudad).
      filas.push(...filasDeObjeto(valor, `${prefijo}${clave}.`));
    } else {
      filas.push([`${prefijo}${clave}`, valor]);
    }
  }

  return filas;
}

// for...in también recorre las heredadas: filtramos las propias con Object.hasOwn().
let metodos = 0;
for (const clave in factura) {
  if (Object.hasOwn(factura, clave) && typeof factura[clave] === "function") {
    metodos += 1;
  }
}

function pintarFacturas() {
  pintarResumen("#ficha-principal", factura, calcularTotales(factura));
  pintarResumen("#oferta", duplicado, calcularTotales(duplicado));
  pintarTabla("#detalles", filasDeObjeto(factura));
}

pintarFacturas();
mostrarEstado(`La factura tiene ${Object.keys(factura).length} propiedades, de las cuales ${metodos} son métodos.`);


// -----------------------------------------------------------------------------
// 1.7 · Repaso: reto integrador
// Reto: crear una función duplicarFactura(original, nuevoNumero) que devuelva
// una factura independiente, pendiente de pago y con sus métodos.
// -----------------------------------------------------------------------------

function duplicarFactura(original, nuevoNumero) {
  // structuredClone() no admite funciones: separamos los métodos de los datos.
  // ...datos recoge el resto de propiedades, igual que ...resto en un array.
  const { calcularBase, calcularIva, calcularTotal, ...datos } = original;

  const copia = structuredClone(datos);
  copia.numero = nuevoNumero;
  copia.pagada = false;

  // Volvemos a asignar los métodos: this será la copia cuando se llamen desde ella.
  copia.calcularBase = calcularBase;
  copia.calcularIva = calcularIva;
  copia.calcularTotal = calcularTotal;

  return copia;
}

const tercera = duplicarFactura(duplicado, "F-2026-0003");
tercera.cliente.direccion.ciudad = "Sevilla";
tercera.unidades = 4;

console.log(duplicado.cliente.direccion.ciudad); // Málaga: el original no cambia
console.log(tercera.calcularTotal());            // 169.4: this es tercera (4 × 35 + IVA)

mostrarEstado(`Creada ${tercera.numero} para ${tercera.cliente.nombre} · envío a ${tercera.cliente.direccion?.ciudad ?? "Sin indicar"} · total ${tercera.calcularTotal()} ${configuracion.moneda}`);
