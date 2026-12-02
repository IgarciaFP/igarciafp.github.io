// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 1.2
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

// Mostrar la ficha en la página (#ficha-principal).
const importe = factura.unidades * factura.precioUnitario;

pintarFicha("#ficha-principal", `Factura ${factura.numero}`, {
  Fecha: factura.fecha,
  Cliente: factura.cliente.nombre,
  NIF: factura.cliente.nif,
  Proveedor: factura.proveedor.nombre,
  Concepto: factura.concepto,
  Unidades: factura.unidades,
  "Precio unitario": `${factura.precioUnitario} ${configuracion.moneda}`, // Clave con espacio: va entre comillas
  Importe: `${importe} ${configuracion.moneda}`
});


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

// Mostrar el duplicado en la página (#oferta).
pintarFicha("#oferta", `Factura ${duplicado.numero}`, {
  Cliente: duplicado.cliente.nombre,
  Email: duplicado.cliente.email,
  Concepto: duplicado.concepto,
  Unidades: duplicado.unidades,
  Importe: `${duplicado.unidades * duplicado.precioUnitario} ${configuracion.moneda}`
});
