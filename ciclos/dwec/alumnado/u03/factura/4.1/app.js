// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 4.1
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

  get importe() {
    return this.#unidades * this.precioUnitario;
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

  get base() {
    return this.#lineas.reduce((acumulado, linea) => acumulado + linea.importe, 0);
  }

  get iva() {
    return this.base * Factura.IVA;
  }

  get total() {
    return this.base + this.iva;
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

const duplicado = factura.duplicar("F-2026-0002");
duplicado.cliente.email = "lucia.martin@example.com";
duplicado.cliente.direccion = { calle: "Gran Vía 10", ciudad: "Málaga" };
duplicado.lineas[0].unidades = 1;

const rectificativa = new FacturaRectificativa("R-2026-0001", "2026-12-03", duplicado, "Devolución del pedido");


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
    Cliente: `${nombre} (${nif})`,
    "Envío a": direccion?.ciudad ?? "Sin indicar",
    Teléfono: telefono,
    Conceptos: lineas.map(linea => linea.concepto).join(", "),
    Base: `${base} ${configuracion.moneda}`,
    IVA: `${iva} ${configuracion.moneda}`,
    Total: `${total} ${configuracion.moneda}`,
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
    producto.id, producto.nombre, producto.categoria, `${producto.precio} ${configuracion.moneda}`, producto.stock
  ]));
}

function pintarLineas(lineas = factura.lineas) {
  pintarTabla("#lineas", lineas.map((linea, indice) => [
    indice + 1, linea.codigo, linea.concepto, linea.unidades,
    `${linea.precioUnitario} ${configuracion.moneda}`, `${linea.importe} ${configuracion.moneda}`
  ]));
}

function pintarCategorias() {
  const porCategoria = Object.groupBy(factura.lineas, linea => linea.categoria);

  const filas = Object.entries(porCategoria).map(([categoria, lineas]) => [
    categoria,
    `${lineas.reduce((acumulado, linea) => acumulado + linea.importe, 0)} ${configuracion.moneda}`
  ]);

  pintarTabla("#categorias", filas);
}

function pintarFacturas() {
  pintarResumen("#ficha-principal", factura);
  pintarResumen("#oferta", duplicado);
  pintarResumen("#especial", rectificativa);
  pintarTabla("#detalles", filasDeObjeto(factura));
  pintarLineas();
  pintarCategorias();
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
  const codigo = Number(campoCodigo.value);
  const unidades = Number(campoUnidades.value);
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
  const codigo = Number(campoCodigo.value);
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
  mostrarEstado(`Total recalculado: ${factura.total} ${configuracion.moneda}`);
});


// -----------------------------------------------------------------------------
// Pintado inicial
// -----------------------------------------------------------------------------
pintarCatalogo();
pintarFacturas();

const resumen = resumenFactura(factura);
mostrarEstado(`${resumen.lineas} líneas · ${resumen.unidades} unidades · mayor importe: ${resumen.masCara} · ${catalogo.disponibles.length} de ${catalogo.cantidad} productos disponibles.`);
