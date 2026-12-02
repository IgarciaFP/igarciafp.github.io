// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 3.4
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
  moneda: "€"
});
// (3.3) El IVA pasa a ser un miembro estático de la clase Factura: Factura.IVA.

const nombre = "TecnoShop S.L.";
const cif = "B00000000";
const ciudad = "Granada";
const proveedor = { nombre, cif, ciudad };


// -----------------------------------------------------------------------------
// Catálogo (2.1)
// -----------------------------------------------------------------------------

// (3.4) Clase Catalogo: los productos quedan protegidos en un campo privado
// y solo se accede a ellos mediante los métodos y getters de la clase.
class Catalogo {
  #productos = [];

  constructor(productos) {
    for (const producto of productos) {
      this.agregar(producto);
    }
  }

  // Añade un producto si su código no está repetido. Devuelve true si lo añade.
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

  // Devuelven copias: desde fuera no se puede alterar el array interno.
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

console.log(catalogo.cantidad);                                         // 4
console.log(catalogo.agregar({ id: 101, nombre: "Repetido", precio: 1 })); // false: código repetido
console.log(catalogo.productos.length);                                 // 4


// -----------------------------------------------------------------------------
// Líneas de factura
// -----------------------------------------------------------------------------
// (3.3) Clase LineaFactura: sustituye a la función constructora y al prototipo.
class LineaFactura {
  #unidades = 0; // Privado: solo cambia mediante el setter, que lo valida.

  constructor(codigo, concepto, categoria, unidades, precioUnitario) {
    this.codigo = codigo;
    this.concepto = concepto;
    this.categoria = categoria;
    this.precioUnitario = precioUnitario;
    this.unidades = unidades; // Utiliza el setter.
  }

  get unidades() {
    return this.#unidades;
  }

  // Solo acepta enteros positivos (Number.isInteger() se estudia en 4.2).
  set unidades(valor) {
    if (Number.isInteger(valor) && valor > 0) {
      this.#unidades = valor;
    }
  }

  // Getter calculado: se usa como una propiedad, linea.importe, sin paréntesis.
  get importe() {
    return this.#unidades * this.precioUnitario;
  }

  // Estático: crea una línea a partir de un producto. Sustituye a crearLinea().
  static desdeProducto(producto, unidades) {
    return new LineaFactura(producto.id, producto.nombre, producto.categoria, unidades, producto.precio);
  }

  // Copia independiente de la línea.
  clonar() {
    return new LineaFactura(this.codigo, this.concepto, this.categoria, this.#unidades, this.precioUnitario);
  }
}


// -----------------------------------------------------------------------------
// Facturas
// -----------------------------------------------------------------------------
// (3.3) Clase Factura: reúne los datos, las líneas y todas las operaciones.
class Factura {
  static IVA = 0.21;
  static FORMAS_PAGO = ["Tarjeta", "Transferencia", "Efectivo"];

  #lineas = [];             // Privado: solo se modifica con agregarLinea() y quitarLinea().
  #formaPago = "Tarjeta";   // Privado: el setter solo admite formas de pago conocidas.

  constructor(numero, fecha, cliente, proveedor) {
    this.numero = numero;
    this.fecha = fecha;
    this.cliente = cliente;
    this.proveedor = proveedor;
    this.pagada = false;
  }

  // Getter: devuelve una copia del array. Las líneas son las mismas, pero un
  // push() desde fuera no afecta a la factura.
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

  // Getters calculados: sustituyen a calcularBase(), calcularIva() y calcularTotal().
  get base() {
    return this.#lineas.reduce((acumulado, linea) => acumulado + linea.importe, 0);
  }

  get iva() {
    return this.base * Factura.IVA;
  }

  get total() {
    return this.base + this.iva;
  }

  // (2.3) Si el producto ya está, suma unidades; si no, añade una línea.
  agregarLinea(producto, unidades) {
    const existente = this.#lineas.find(linea => linea.codigo === producto.id);
    if (existente !== undefined) {
      existente.unidades += unidades;
    } else {
      this.#lineas.push(LineaFactura.desdeProducto(producto, unidades));
    }
  }

  // Devuelve la línea quitada, o undefined si no existe.
  quitarLinea(codigo) {
    const indice = this.#lineas.findIndex(linea => linea.codigo === codigo);
    if (indice === -1) {
      return undefined;
    }
    const [quitada] = this.#lineas.splice(indice, 1);
    return quitada;
  }

  // Copia las líneas de otra factura como líneas nuevas e independientes.
  copiarLineasDe(otra) {
    for (const linea of otra.lineas) {
      this.#lineas.push(linea.clonar());
    }
  }

  esValida() {
    return this.#lineas.length > 0 && this.#lineas.every(linea => linea.unidades > 0);
  }

  // Sustituye a duplicarFactura(): ya no hay que separar métodos ni reconstruir prototipos.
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

// (3.3) Herencia: una factura rectificativa ES una factura que anula otra anterior.
class FacturaRectificativa extends Factura {
  constructor(numero, fecha, original, motivo) {
    super(numero, fecha, structuredClone(original.cliente), original.proveedor); // Antes de usar this.
    this.facturaOriginal = original.numero;
    this.motivo = motivo;
    this.copiarLineasDe(original);
  }

  // Redefine el getter: la base es negativa (se devuelve el importe).
  // iva y total se calculan a partir de this.base, así que también salen negativos.
  get base() {
    return -super.base;
  }

  describir() {
    return `${super.describir()} · rectifica ${this.facturaOriginal}`;
  }
}

const factura = new Factura("F-2026-0001", "2026-12-02", {
  nombre: "Lucía Martín",
  nif: "12345678Z",
  email: "lucia@example.com"
}, proveedor);

factura.agregarLinea(catalogo.buscar(101), 2);
factura.agregarLinea(catalogo.buscar(103), 1);
factura.formaPago = "Bizum"; // Se ignora: no es una forma de pago admitida.

const duplicado = factura.duplicar("F-2026-0002");
duplicado.cliente.email = "lucia.martin@example.com";
duplicado.cliente.direccion = { calle: "Gran Vía 10", ciudad: "Málaga" };
duplicado.lineas[0].unidades = 1; // El getter devuelve las líneas reales: el setter las valida.

const rectificativa = new FacturaRectificativa("R-2026-0001", "2026-12-03", duplicado, "Devolución del pedido");

console.log(factura.formaPago);       // Tarjeta
console.log(factura.lineas.length);   // 2
factura.lineas.push("intruso");       // Solo cambia la copia que devuelve el getter.
console.log(factura.lineas.length);   // 2
console.log(Object.keys(factura));    // ["numero", "fecha", "cliente", "proveedor", "pagada"]
console.log(Factura.IVA);             // 0.21

console.log(rectificativa instanceof FacturaRectificativa); // true
console.log(rectificativa instanceof Factura);              // true: hereda de Factura
console.log(factura instanceof FacturaRectificativa);       // false
console.log(rectificativa.total);                           // -260.15


// -----------------------------------------------------------------------------
// Presentación
// -----------------------------------------------------------------------------
// (3.3) La desestructuración también lee los getters: lineas, base, iva y total.
// instanceof permite añadir los datos propios de una rectificativa.
function pintarResumen(selector, unaFactura) {
  const {
    fecha,
    lineas,
    cliente: { nombre, nif, direccion, telefono = "Sin indicar" },
    base,
    iva,
    total
  } = unaFactura;
  const [anio, mes, dia] = fecha.split("-");
  const { moneda } = configuracion;

  const datos = {
    Fecha: `${dia}/${mes}/${anio}`,
    Cliente: `${nombre} (${nif})`,
    "Envío a": direccion?.ciudad ?? "Sin indicar",
    Teléfono: telefono,
    Conceptos: lineas.map(linea => linea.concepto).join(", "),
    Base: `${base} ${moneda}`,
    IVA: `${iva} ${moneda}`,
    Total: `${total} ${moneda}`
  };

  if (unaFactura instanceof FacturaRectificativa) {
    datos.Motivo = unaFactura.motivo;
  }

  pintarFicha(selector, unaFactura.describir(), datos);
}

// (1.6 y 2.1) Filas [dato, valor] de un objeto, sin métodos y con prefijo en los anidados.
// (3.3) En una instancia, Object.entries() no incluye los campos privados ni los getters.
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
  pintarTabla("#catalogo", catalogo.productos.map(producto => [
    producto.id, producto.nombre, producto.categoria, `${producto.precio} €`, producto.stock
  ]));
}

function pintarLineas(lineas = factura.lineas) {
  pintarTabla("#lineas", lineas.map((linea, indice) => [
    indice + 1, linea.codigo, linea.concepto, linea.unidades,
    `${linea.precioUnitario} €`, `${linea.importe} €`
  ]));
}

function pintarCategorias() {
  const porCategoria = Object.groupBy(factura.lineas, linea => linea.categoria);

  const filas = Object.entries(porCategoria).map(([categoria, lineas]) => [
    categoria,
    `${lineas.reduce((acumulado, linea) => acumulado + linea.importe, 0)} €`
  ]);

  pintarTabla("#categorias", filas);
}

// Pinta todo lo que depende de las facturas. Se llama tras cada cambio.
function pintarFacturas() {
  pintarResumen("#ficha-principal", factura);
  pintarResumen("#oferta", duplicado);
  pintarResumen("#especial", rectificativa);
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

// (2.2 y 2.3) Añadir una línea, o sumar unidades si el producto ya está.
formLinea.addEventListener("submit", evento => {
  evento.preventDefault();
  const codigo = Number(campoCodigo.value);
  const unidades = Number(campoUnidades.value);
  const producto = catalogo.buscar(codigo);

  if (producto === undefined) {
    mostrarEstado(`No existe ningún producto con el código ${codigo}.`);
    return;
  }

  factura.agregarLinea(producto, unidades); // (3.3) La lógica está ahora dentro de la clase.

  pintarFacturas();
  mostrarEstado(`Añadido «${producto.nombre}». ${estadoValidez()}`);
});

// (2.3) Quitar la línea del código indicado.
document.querySelector("#quitar").addEventListener("click", () => {
  const codigo = Number(campoCodigo.value);
  const quitada = factura.quitarLinea(codigo);

  if (quitada === undefined) {
    mostrarEstado(`La factura no tiene ninguna línea con el código ${codigo}.`);
    return;
  }

  pintarFacturas();
  mostrarEstado(`Quitada la línea «${quitada.concepto}». ${estadoValidez()}`);
});

// (2.2) Vista ordenada por importe; la factura conserva su orden.
document.querySelector("#ordenar").addEventListener("click", () => {
  pintarLineas(factura.lineas.toSorted((a, b) => b.importe - a.importe));
  mostrarEstado("Vista ordenada por importe (de mayor a menor). La factura no ha cambiado.");
});

// (1.3) Recalcular: suma una unidad a la primera línea.
document.querySelector("#recalcular").addEventListener("click", () => {
  const primera = factura.lineas[0];
  if (primera !== undefined) {
    primera.unidades += 1;
  }
  pintarFacturas();
  mostrarEstado(`Total recalculado: ${factura.total} ${configuracion.moneda}`);
});


// -----------------------------------------------------------------------------
// Pintado inicial
// -----------------------------------------------------------------------------
pintarCatalogo();
pintarFacturas();

const resumen = resumenFactura(factura);
mostrarEstado(`${resumen.lineas} líneas · ${resumen.unidades} unidades · mayor importe: ${resumen.masCara} · ${catalogo.disponibles.length} de ${catalogo.cantidad} productos disponibles.`);
