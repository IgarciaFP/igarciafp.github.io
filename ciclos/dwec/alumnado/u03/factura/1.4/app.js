// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 1.4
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

// Pintar las dos fichas. Lo agrupamos en una función para repetirlo al pulsar el botón.
function pintarFacturas() {
  pintarFicha("#ficha-principal", `Factura ${factura.numero}`, {
    Fecha: factura.fecha,
    Cliente: factura.cliente.nombre,
    NIF: factura.cliente.nif,
    "Envío a": factura.cliente.direccion?.ciudad ?? "Sin indicar",
    Teléfono: factura.cliente.telefono ?? "Sin indicar",
    Proveedor: factura.proveedor.nombre,
    Concepto: factura.concepto,
    Unidades: factura.unidades,
    "Precio unitario": `${factura.precioUnitario} ${configuracion.moneda}`,
    Base: `${factura.calcularBase()} ${configuracion.moneda}`,
    IVA: `${factura.calcularIva()} ${configuracion.moneda}`,
    Total: `${factura.calcularTotal()} ${configuracion.moneda}`
  });

  pintarFicha("#oferta", `Factura ${duplicado.numero}`, {
    Cliente: duplicado.cliente.nombre,
    Email: duplicado.cliente.email,
    "Envío a": duplicado.cliente.direccion?.ciudad ?? "Sin indicar",
    Concepto: duplicado.concepto,
    Unidades: duplicado.unidades,
    Total: `${duplicado.calcularTotal()} ${configuracion.moneda}`
  });
}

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

pintarFacturas();
