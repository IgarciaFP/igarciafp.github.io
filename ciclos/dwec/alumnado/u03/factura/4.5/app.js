// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 4.5
// -----------------------------------------------------------------------------
// Al empezar la sección 4 hemos quitado las pruebas de consola de la sección 3.
// Los comentarios (1.x)…(4.x) indican en qué apartado se añadió o se reescribió
// cada parte.
// =============================================================================

// Funciones de pintado que se dan hechas (ver ui.js).
import { pintarFicha, pintarTabla, mostrarEstado } from "./ui.js";

console.log("app.js cargado correctamente");


// -----------------------------------------------------------------------------
// Configuración, emisor y utilidades
// -----------------------------------------------------------------------------
const configuracion = Object.freeze({ moneda: "€" });

const nombre = "TecnoShop S.L.";
const cif = "B00000000";
const ciudad = "Granada";
const proveedor = { nombre, cif, ciudad };

// (4.2) Convierte euros en céntimos enteros. Math.round() corrige restos como 19.949999…
function aCentimos(euros) {
  return Math.round(euros * 100);
}

// (4.2) Lee un entero positivo escrito en un campo. Devuelve null si no es válido.
// Separamos tres casos: campo vacío, texto que no es un número y número fuera de rango.
function leerEnteroPositivo(texto) {
  const limpio = texto.trim();
  if (limpio === "") {
    return null;
  }
  const numero = Number(limpio);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

// (4.3) Importe con dos decimales y coma decimal: "51.45" → "51,45 €".
function formatearImporte(euros) {
  return `${euros.toFixed(2).replace(".", ",")} ${configuracion.moneda}`;
}

// (4.3) Texto preparado para comparar: sin espacios en los extremos y en minúsculas.
// (4.4) Además, reduce los espacios interiores repetidos a uno con una expresión regular.
function normalizar(texto) {
  return texto.trim().replace(/\s+/g, " ").toLowerCase();
}

// (4.3) Oculta el NIF salvo los cuatro últimos caracteres: "12345678Z" → "*****678Z".
function ocultarNif(nif) {
  return nif.slice(-4).padStart(nif.length, "*");
}

// (4.3) Numeración de facturas por serie: F-2026-0001, F-2026-0002, R-2026-0001…
const contadores = { F: 0, R: 0 };

function siguienteNumero(serie, anio = "2026") {
  contadores[serie] += 1;
  return `${serie}-${anio}-${String(contadores[serie]).padStart(4, "0")}`;
}

// (4.4) NIF: ocho cifras y una letra. Los grupos con nombre separan ambas partes.
const PATRON_NIF = /^(?<numero>\d{8})(?<letra>[A-Z])$/;
const LETRAS_NIF = "TRWAGMYFPDXBNJZSQVHLCKE";

// Comprueba el formato y, además, que la letra corresponde al número (resto de dividir entre 23).
function esNifValido(nif) {
  const resultado = PATRON_NIF.exec(nif.trim().toUpperCase());
  if (resultado === null) {
    return false;
  }
  const { numero, letra } = resultado.groups;
  return LETRAS_NIF[Number(numero) % 23] === letra;
}

console.log(esNifValido("12345678Z")); // true
console.log(esNifValido("12345678A")); // false: la letra no corresponde
console.log(esNifValido("1234567Z"));  // false: solo siete cifras

// (4.4) Número de factura: serie F o R, año y contador de cuatro cifras.
const PATRON_NUMERO = /^[FR]-\d{4}-\d{4}$/;
console.log(PATRON_NUMERO.test("F-2026-0001"));  // true
console.log(PATRON_NUMERO.test("F-26-0001"));    // false


// -----------------------------------------------------------------------------
// Catálogo (2.1 y 3.4)
// -----------------------------------------------------------------------------
class Catalogo {
  #productos = [];

  constructor(productos) {
    for (const producto of productos) {
      this.agregar(producto);
    }
  }

  agregar(producto) {
    if (this.buscar(producto.id) !== undefined) {
      return false;
    }
    this.#productos.push(producto);
    return true;
  }

  buscar(codigo) {
    return this.#productos.find(producto => producto.id === codigo);
  }

  // (4.3) Productos cuyo nombre o categoría contienen el texto buscado.
  filtrar(texto) {
    const busqueda = normalizar(texto);
    return this.#productos.filter(producto =>
      normalizar(producto.nombre).includes(busqueda) || normalizar(producto.categoria).includes(busqueda)
    );
  }

  get productos() {
    return [...this.#productos];
  }

  get disponibles() {
    return this.#productos.filter(producto => producto.stock > 0);
  }

  get cantidad() {
    return this.#productos.length;
  }
}

const catalogo = new Catalogo([
  { id: 101, nombre: "Teclado mecánico", categoria: "periféricos", precio: 35, stock: 8 },
  { id: 102, nombre: "Ratón inalámbrico", categoria: "periféricos", precio: 20, stock: 0 },
  { id: 103, nombre: "Monitor 27 pulgadas", categoria: "pantallas", precio: 180, stock: 3 },
  { id: 104, nombre: "Alfombrilla", categoria: "accesorios", precio: 8, stock: 15 }
]);


// -----------------------------------------------------------------------------
// Líneas de factura (3.3)
// -----------------------------------------------------------------------------
class LineaFactura {
  #unidades = 0;

  constructor(codigo, concepto, categoria, unidades, precioUnitario) {
    this.codigo = codigo;
    this.concepto = concepto;
    this.categoria = categoria;
    this.precioUnitario = precioUnitario;
    this.unidades = unidades;
  }

  get unidades() {
    return this.#unidades;
  }

  // (4.2) Number.isInteger(): solo enteros (rechaza 2.5, NaN o "3").
  set unidades(valor) {
    if (Number.isInteger(valor) && valor > 0) {
      this.#unidades = valor;
    }
  }

  // (4.2) Los cálculos se hacen en céntimos enteros, que no tienen errores de redondeo.
  get importeCentimos() {
    return aCentimos(this.precioUnitario) * this.#unidades;
  }

  get importe() {
    return this.importeCentimos / 100;
  }

  static desdeProducto(producto, unidades) {
    return new LineaFactura(producto.id, producto.nombre, producto.categoria, unidades, producto.precio);
  }

  clonar() {
    return new LineaFactura(this.codigo, this.concepto, this.categoria, this.#unidades, this.precioUnitario);
  }
}


// -----------------------------------------------------------------------------
// Facturas (3.3)
// -----------------------------------------------------------------------------
class Factura {
  static IVA = 0.21;
  static FORMAS_PAGO = ["Tarjeta", "Transferencia", "Efectivo"];

  #lineas = [];
  #formaPago = "Tarjeta";

  constructor(numero, fecha, cliente, proveedor) {
    this.id = crypto.randomUUID(); // (4.2) Identificador interno único, distinto del número.
    this.numero = numero;
    this.fecha = fecha;
    this.cliente = cliente;
    this.proveedor = proveedor;
    this.pagada = false; // (4.1) Booleano primitivo; nunca new Boolean(false).
  }

  get lineas() {
    return [...this.#lineas];
  }

  get formaPago() {
    return this.#formaPago;
  }

  set formaPago(valor) {
    if (Factura.FORMAS_PAGO.includes(valor)) {
      this.#formaPago = valor;
    }
  }

  // (4.2) Importes en céntimos: se suman enteros y el IVA se redondea al céntimo.
  get baseCentimos() {
    return this.#lineas.reduce((acumulado, linea) => acumulado + linea.importeCentimos, 0);
  }

  get ivaCentimos() {
    return Math.round(this.baseCentimos * Factura.IVA);
  }

  // Los getters en euros dividen entre 100 al final, una sola vez.
  get base() {
    return this.baseCentimos / 100;
  }

  get iva() {
    return this.ivaCentimos / 100;
  }

  get total() {
    return (this.baseCentimos + this.ivaCentimos) / 100;
  }

  agregarLinea(producto, unidades) {
    const existente = this.#lineas.find(linea => linea.codigo === producto.id);
    if (existente !== undefined) {
      existente.unidades += unidades;
    } else {
      this.#lineas.push(LineaFactura.desdeProducto(producto, unidades));
    }
  }

  quitarLinea(codigo) {
    const indice = this.#lineas.findIndex(linea => linea.codigo === codigo);
    if (indice === -1) {
      return undefined;
    }
    const [quitada] = this.#lineas.splice(indice, 1);
    return quitada;
  }

  copiarLineasDe(otra) {
    for (const linea of otra.lineas) {
      this.#lineas.push(linea.clonar());
    }
  }

  esValida() {
    return this.#lineas.length > 0 && this.#lineas.every(linea => linea.unidades > 0);
  }

  duplicar(nuevoNumero) {
    const copia = new Factura(nuevoNumero, this.fecha, structuredClone(this.cliente), this.proveedor);
    copia.formaPago = this.formaPago;
    copia.copiarLineasDe(this);
    return copia;
  }

  describir() {
    return `Factura ${this.numero}`;
  }
}

class FacturaRectificativa extends Factura {
  constructor(numero, fecha, original, motivo) {
    super(numero, fecha, structuredClone(original.cliente), original.proveedor);
    this.facturaOriginal = original.numero;
    this.motivo = motivo;
    this.copiarLineasDe(original);
  }

  // (4.2) Ahora se redefine la base en céntimos: el resto de importes se calcula a partir de ella.
  get baseCentimos() {
    return -super.baseCentimos;
  }

  describir() {
    return `${super.describir()} · rectifica ${this.facturaOriginal}`;
  }
}

// (4.3) Los números se generan con siguienteNumero(): ya no se escriben a mano.
const factura = new Factura(siguienteNumero("F"), "2026-12-02", {
  nombre: "Lucía Martín",
  nif: "12345678Z",
  email: "lucia@example.com"
}, proveedor);

factura.agregarLinea(catalogo.buscar(101), 2);
factura.agregarLinea(catalogo.buscar(103), 1);

const duplicado = factura.duplicar(siguienteNumero("F"));
duplicado.cliente.email = "lucia.martin@example.com";
duplicado.cliente.direccion = { calle: "Gran Vía 10", ciudad: "Málaga" };
duplicado.cliente.nif = "12345678A"; // (4.4) Error al teclear: la ficha lo marcará como no válido.
duplicado.lineas[0].unidades = 1;

const rectificativa = new FacturaRectificativa(siguienteNumero("R"), "2026-12-03", duplicado, "Devolución del pedido");


// -----------------------------------------------------------------------------
// 4.1 · Objetos envoltorio
// -----------------------------------------------------------------------------
// Un primitivo puede usar métodos: JavaScript lo envuelve un momento en su objeto.
console.log(typeof factura.numero);     // string: primitivo
console.log(factura.numero.length);     // 11: propiedad de String.prototype
console.log(typeof factura.pagada);     // boolean

// ❌ Un objeto envoltorio siempre es verdadero, aunque envuelva false:
// const pagada = new Boolean(false);
// if (pagada) { ... }  // Se ejecutaría: la factura aparecería como pagada.

// (4.2) Comparación de cálculos: antes y ahora.
console.log(245 * 0.21);                       // 51.449999999999996: error de coma flotante
console.log(Math.round(24500 * 0.21) / 100);   // 51.45: calculado en céntimos
console.log(factura.id);                       // Por ejemplo: "3b241101-e2bb-4255-8caf-4136c566a962"


// -----------------------------------------------------------------------------
// Presentación
// -----------------------------------------------------------------------------
function pintarResumen(selector, unaFactura) {
  const {
    fecha,
    lineas,
    cliente: { nombre, nif, direccion, telefono = "Sin indicar" },
    base,
    iva,
    total,
    pagada
  } = unaFactura;
  const [anio, mes, dia] = fecha.split("-");

  const datos = {
    Fecha: `${dia}/${mes}/${anio}`,
    Cliente: `${nombre} (${ocultarNif(nif)})`,
    NIF: esNifValido(nif) ? "Válido" : "No válido: revisa la letra",
    "Envío a": direccion?.ciudad ?? "Sin indicar",
    Teléfono: telefono,
    Conceptos: lineas.map(linea => linea.concepto).join(", "),
    Base: `${formatearImporte(base)}`,
    IVA: `${formatearImporte(iva)}`,
    Total: `${formatearImporte(total)}`,
    // (4.1) pagada es un booleano primitivo: el operador ?: funciona como esperamos.
    Estado: pagada ? "Pagada" : "Pendiente de pago"
  };

  if (unaFactura instanceof FacturaRectificativa) {
    datos.Motivo = unaFactura.motivo;
  }

  pintarFicha(selector, unaFactura.describir(), datos);
}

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

function pintarCatalogo(productos = catalogo.productos) {
  pintarTabla("#catalogo", productos.map(producto => [
    producto.id, producto.nombre, producto.categoria, `${formatearImporte(producto.precio)}`, producto.stock
  ]));
}

function pintarLineas(lineas = factura.lineas) {
  pintarTabla("#lineas", lineas.map((linea, indice) => [
    indice + 1, linea.codigo, linea.concepto, linea.unidades,
    `${formatearImporte(linea.precioUnitario)}`, `${formatearImporte(linea.importe)}`
  ]));
}

function pintarCategorias() {
  const porCategoria = Object.groupBy(factura.lineas, linea => linea.categoria);

  const filas = Object.entries(porCategoria).map(([categoria, lineas]) => [
    categoria,
    `${formatearImporte(lineas.reduce((acumulado, linea) => acumulado + linea.importe, 0))}`
  ]);

  pintarTabla("#categorias", filas);
}


// -----------------------------------------------------------------------------
// 4.5 · Repaso: ticket en texto plano
// -----------------------------------------------------------------------------
const ANCHO_TICKET = 46;

// Una fila del ticket: el texto se completa con puntos por la derecha y el
// importe, con espacios por la izquierda, para que los importes queden alineados.
function filaTicket(texto, importe) {
  const columnaImporte = formatearImporte(importe).padStart(12);
  return `${texto.padEnd(ANCHO_TICKET - 12, ".")}${columnaImporte}`;
}

function generarTicket(unaFactura) {
  const separador = "".padEnd(ANCHO_TICKET, "-");
  const filas = unaFactura.lineas.map(linea =>
    filaTicket(`${linea.concepto} × ${linea.unidades} `, linea.importe)
  );

  return [
    unaFactura.describir().toUpperCase(),
    `Cliente: ${unaFactura.cliente.nombre} (${ocultarNif(unaFactura.cliente.nif)})`,
    separador,
    ...filas,
    separador,
    filaTicket("Base imponible ", unaFactura.base),
    filaTicket(`IVA ${Factura.IVA * 100} % `, unaFactura.iva),
    filaTicket("TOTAL ", unaFactura.total)
  ].join("\n");
}

function pintarFacturas() {
  pintarResumen("#ficha-principal", factura);
  pintarResumen("#oferta", duplicado);
  pintarResumen("#especial", rectificativa);
  pintarTabla("#detalles", filasDeObjeto(factura));
  pintarLineas();
  pintarCategorias();
  document.querySelector("#ticket").textContent = generarTicket(factura);
}

function resumenFactura({ lineas }) {
  if (lineas.length === 0) {
    return null;
  }

  const unidades = lineas.reduce((acumulado, linea) => acumulado + linea.unidades, 0);
  const [masCara] = lineas.toSorted((a, b) => b.importe - a.importe);

  return { lineas: lineas.length, unidades, masCara: masCara.concepto };
}

function estadoValidez() {
  const sinStock = factura.lineas.some(linea => catalogo.buscar(linea.codigo)?.stock === 0);
  const validez = factura.esValida() ? "Factura válida." : "Factura no válida: no tiene líneas.";
  return sinStock ? `${validez} Atención: hay productos sin stock.` : validez;
}


// -----------------------------------------------------------------------------
// Eventos
// -----------------------------------------------------------------------------
const formLinea = document.querySelector("#form-linea");
const campoCodigo = document.querySelector("#codigo");
const campoUnidades = document.querySelector("#unidades");

formLinea.addEventListener("submit", evento => {
  evento.preventDefault();
  // (4.2) Los campos de un formulario siempre llegan como texto: hay que convertir y validar.
  const codigo = leerEnteroPositivo(campoCodigo.value);
  const unidades = leerEnteroPositivo(campoUnidades.value);

  if (codigo === null || unidades === null) {
    mostrarEstado("El código y las unidades deben ser números enteros positivos.");
    return;
  }

  const producto = catalogo.buscar(codigo);

  if (producto === undefined) {
    mostrarEstado(`No existe ningún producto con el código ${codigo}.`);
    return;
  }

  factura.agregarLinea(producto, unidades);
  pintarFacturas();
  mostrarEstado(`Añadido «${producto.nombre}». ${estadoValidez()}`);
});

document.querySelector("#quitar").addEventListener("click", () => {
  const codigo = leerEnteroPositivo(campoCodigo.value);
  const quitada = factura.quitarLinea(codigo);

  if (quitada === undefined) {
    mostrarEstado(`La factura no tiene ninguna línea con el código ${codigo}.`);
    return;
  }

  pintarFacturas();
  mostrarEstado(`Quitada la línea «${quitada.concepto}». ${estadoValidez()}`);
});

document.querySelector("#ordenar").addEventListener("click", () => {
  pintarLineas(factura.lineas.toSorted((a, b) => b.importe - a.importe));
  mostrarEstado("Vista ordenada por importe (de mayor a menor). La factura no ha cambiado.");
});

document.querySelector("#recalcular").addEventListener("click", () => {
  const primera = factura.lineas[0];
  if (primera !== undefined) {
    primera.unidades += 1;
  }
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${formatearImporte(factura.total)}`);
});

// (4.3) Buscador del catálogo: se filtra en cada pulsación (evento input).
document.querySelector("#buscar").addEventListener("input", evento => {
  const resultado = catalogo.filtrar(evento.target.value);
  pintarCatalogo(resultado);
  mostrarEstado(`${resultado.length} productos coinciden con la búsqueda.`);
});

// (4.4) Pedido rápido: "101x2, 104 x 3" añade varias líneas de una vez.
// matchAll() recorre todas las coincidencias; los grupos con nombre separan código y unidades.
const PATRON_PEDIDO = /(?<codigo>\d+)\s*x\s*(?<unidades>\d+)/gi;

document.querySelector("#form-rapido").addEventListener("submit", evento => {
  evento.preventDefault();
  const texto = document.querySelector("#pedido-rapido").value;
  const desconocidos = [];
  let anadidas = 0;

  for (const coincidencia of texto.matchAll(PATRON_PEDIDO)) {
    const { codigo, unidades } = coincidencia.groups;
    const producto = catalogo.buscar(Number(codigo));

    if (producto === undefined) {
      desconocidos.push(codigo);
    } else {
      factura.agregarLinea(producto, Number(unidades));
      anadidas += 1;
    }
  }

  pintarFacturas();
  const aviso = desconocidos.length > 0 ? ` Códigos desconocidos: ${desconocidos.join(", ")}.` : "";
  mostrarEstado(`Pedido rápido: ${anadidas} líneas añadidas.${aviso}`);
});


// -----------------------------------------------------------------------------
// Pintado inicial
// -----------------------------------------------------------------------------
pintarCatalogo();
pintarFacturas();

const resumen = resumenFactura(factura);
mostrarEstado(`${resumen.lineas} líneas · ${resumen.unidades} unidades · mayor importe: ${resumen.masCara} · ${catalogo.disponibles.length} de ${catalogo.cantidad} productos disponibles.`);
