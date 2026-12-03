// =============================================================================
// app.js · UD03 · Proyecto de facturación
// Ámbito: Tienda online (solución de ejemplo del profesor)
// Estado: solución acumulada hasta el apartado 9.5
// -----------------------------------------------------------------------------
// La sección 9 parte del código de 8.4 sin cambios en app.js.
// Los comentarios (1.x)…(9.x) indican en qué apartado se añadió o se reescribió
// cada parte.
// =============================================================================

// (9.1) Ya no importamos ui.js: las funciones de pintado están escritas más abajo.

console.log("app.js cargado correctamente");


// -----------------------------------------------------------------------------
// 8.1 · Temporizadores
// -----------------------------------------------------------------------------
// Mensajes de estado temporales: cada mensaje nuevo cancela el borrado pendiente
// del anterior (clearTimeout) y programa el suyo (setTimeout).
let temporizadorEstado = null;

function mostrarEstado(texto, duracionMs = 6000) {
  clearTimeout(temporizadorEstado);
  escribirEstado(texto);
  temporizadorEstado = setTimeout(() => escribirEstado(""), duracionMs);
}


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

// (5.1) Una fecha no válida sigue siendo un Date: hay que comprobar su marca temporal.
function esFechaValida(fecha) {
  return fecha instanceof Date && !Number.isNaN(fecha.getTime());
}

// (5.2) Milisegundos de un periodo de 24 horas.
const MS_DIA = 1000 * 60 * 60 * 24;

// (5.2) Nueva fecha con n días de calendario más. Se copia ANTES de modificar:
// setDate() cambia el objeto, y no queremos alterar la fecha recibida.
function sumarDias(fecha, dias) {
  const copia = new Date(fecha.getTime());
  copia.setDate(copia.getDate() + dias);
  return copia;
}

// (5.2) Días que faltan desde «desde» hasta «hasta», redondeados hacia arriba.
// Negativo si «hasta» ya ha pasado.
function diasEntre(desde, hasta) {
  return Math.ceil((hasta.getTime() - desde.getTime()) / MS_DIA);
}

// (5.3) Formateadores reutilizables: convenciones españolas y hora de Madrid,
// sea cual sea la zona horaria del dispositivo que abra la página.
const FORMATO_FECHA = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeZone: "Europe/Madrid"
});

const FORMATO_FECHA_HORA = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Madrid"
});

function formatearFecha(fecha) {
  return FORMATO_FECHA.format(fecha);
}


// -----------------------------------------------------------------------------
// Catálogo (2.1 y 3.4)
// -----------------------------------------------------------------------------
class Catalogo {
  #productos = new Map(); // (6.2) Clave: código del producto. Valor: el producto.

  constructor(productos) {
    for (const producto of productos) {
      this.agregar(producto);
    }
  }

  agregar(producto) {
    // (6.2) has() comprueba la clave; set() añade la entrada.
    if (this.#productos.has(producto.id)) {
      return false;
    }
    this.#productos.set(producto.id, producto);
    return true;
  }

  buscar(codigo) {
    return this.#productos.get(codigo); // (6.2) Acceso directo por clave, sin recorrer.
  }

  // (4.3) Productos cuyo nombre o categoría contienen el texto buscado.
  filtrar(texto) {
    const busqueda = normalizar(texto);
    return this.productos.filter(producto =>
      normalizar(producto.nombre).includes(busqueda) || normalizar(producto.categoria).includes(busqueda)
    );
  }

  get productos() {
    return [...this.#productos.values()]; // (6.2) Los valores del Map, convertidos en array.
  }

  get disponibles() {
    return this.productos.filter(producto => producto.stock > 0);
  }

  get cantidad() {
    return this.#productos.size; // (6.2) En un Map se usa size, no length.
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

  // (7.3) Datos que se guardan en JSON. Incluye #unidades, que es privado y no se serializaría.
  toJSON() {
    return {
      codigo: this.codigo,
      concepto: this.concepto,
      categoria: this.categoria,
      unidades: this.#unidades,
      precioUnitario: this.precioUnitario
    };
  }
}


// -----------------------------------------------------------------------------
// Facturas (3.3)
// -----------------------------------------------------------------------------
class Factura {
  static IVA = 0.21;
  static FORMAS_PAGO = ["Tarjeta", "Transferencia", "Efectivo"];
  static DIAS_PAGO = 30; // (5.2) Plazo de pago en días de calendario.

  #lineas = [];
  #formaPago = "Tarjeta";

  constructor(numero, fecha, cliente, proveedor) {
    this.id = crypto.randomUUID(); // (4.2) Identificador interno único, distinto del número.
    this.numero = numero;
    // (5.1) La fecha de emisión es un Date. Si no es válida, se usa el instante actual.
    this.fecha = esFechaValida(fecha) ? fecha : new Date();
    this.cliente = cliente;
    this.proveedor = proveedor;
    this.pagada = false; // (4.1) Booleano primitivo; nunca new Boolean(false).
  }

  get lineas() {
    return [...this.#lineas];
  }

  // (5.2) Vencimiento: un Date nuevo, 30 días después de la emisión.
  get vencimiento() {
    return sumarDias(this.fecha, Factura.DIAS_PAGO);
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

  // (9.5) Vuelve a colocar una línea quitada en su posición. Si mientras tanto se ha
  // añadido otra con el mismo código, se suman las unidades.
  restaurarLinea(linea, indice) {
    const existente = this.#lineas.find(otra => otra.codigo === linea.codigo);
    if (existente !== undefined) {
      existente.unidades += linea.unidades;
      return;
    }
    this.#lineas.splice(Math.min(indice, this.#lineas.length), 0, linea);
  }

  // (6.1) La factura es iterable: devuelve el iterador de su array privado de líneas.
  // Así funcionan for (const linea of factura), [...factura] y Array.from(factura).
  [Symbol.iterator]() {
    return this.#lineas[Symbol.iterator]();
  }

  copiarLineasDe(otra) {
    for (const linea of otra) {
      this.#lineas.push(linea.clonar());
    }
  }

  esValida() {
    return this.#lineas.length > 0 && this.#lineas.every(linea => linea.unidades > 0);
  }

  // (7.2) Sustituye todas las líneas por copias de las recibidas (por ejemplo, al importar).
  reemplazarLineas(lineas) {
    this.#lineas = lineas.map(linea => linea.clonar());
  }

  // (7.3) Representación JSON: datos, sin métodos. Las líneas usan su propio toJSON().
  // proveedor e id no se guardan: el emisor es siempre el mismo y el id es interno.
  toJSON() {
    return {
      numero: this.numero,
      fecha: this.fecha,          // Date → texto ISO (Date también tiene toJSON).
      cliente: this.cliente,
      pagada: this.pagada,
      formaPago: this.#formaPago,
      lineas: this.#lineas
    };
  }

  duplicar(nuevoNumero) {
    // (5.2) Copia de la fecha: si compartieran el mismo Date, cambiar una cambiaría la otra.
    const copia = new Factura(nuevoNumero, new Date(this.fecha.getTime()), structuredClone(this.cliente), this.proveedor);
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
// (5.1) Instante de emisión con zona explícita: el mismo para cualquier usuario.
const factura = new Factura(siguienteNumero("F"), new Date("2026-12-02T10:15:00+01:00"), {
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

// (5.2) La rectificativa se emite un día después del duplicado.
const rectificativa = new FacturaRectificativa(siguienteNumero("R"), sumarDias(duplicado.fecha, 1), duplicado, "Devolución del pedido");

// (6.2) Otra factura, de otro cliente, para poder agrupar por cliente.
const otraFactura = new Factura(siguienteNumero("F"), new Date("2026-12-04T17:40:00+01:00"), {
  nombre: "Marcos Ruiz",
  nif: "87654321X",
  email: "marcos@example.com"
}, proveedor);
otraFactura.agregarLinea(catalogo.buscar(101), 1);
otraFactura.agregarLinea(catalogo.buscar(104), 3);

const facturas = [factura, duplicado, rectificativa, otraFactura];

// (7.2) ¿Es un objeto «normal»? (no null, no array).
function esObjeto(valor) {
  return valor !== null && typeof valor === "object" && !Array.isArray(valor);
}

// (7.2) Valida un array de líneas recibido como datos y devuelve instancias de LineaFactura.
// Si algo no es válido, lanza un error que explica el problema.
function validarLineas(lineas) {
  if (!Array.isArray(lineas)) {
    throw new TypeError("Se esperaba un array «lineas».");
  }
  if (lineas.length === 0) {
    throw new RangeError("La factura no tiene líneas.");
  }

  return lineas.map((linea, indice) => {
    if (!esObjeto(linea) || typeof linea.concepto !== "string" || linea.concepto.trim() === "") {
      throw new TypeError(`Línea ${indice + 1}: falta el concepto.`);
    }
    if (!Number.isInteger(linea.unidades) || linea.unidades < 1) {
      throw new RangeError(`Línea ${indice + 1}: las unidades deben ser un entero positivo.`);
    }
    if (!Number.isFinite(linea.precioUnitario) || linea.precioUnitario < 0) {
      throw new RangeError(`Línea ${indice + 1}: el precio no es válido.`);
    }
    return new LineaFactura(linea.codigo, linea.concepto.trim(), linea.categoria ?? "sin categoría", linea.unidades, linea.precioUnitario);
  });
}

// (7.2) Lee las líneas de un texto JSON. JSON.parse() lanza SyntaxError si está mal formado.
function leerLineas(texto) {
  const datos = JSON.parse(texto);
  if (!esObjeto(datos)) {
    throw new TypeError("Se esperaba un objeto con los datos de una factura.");
  }
  return validarLineas(datos.lineas);
}

// (7.3) reviver: al recuperar, la propiedad «fecha» vuelve a ser un Date.
// No lanza errores: si el texto no es una fecha, devuelve un Invalid Date y la
// validación se hace después. Un error aquí haría fallar el JSON.parse() completo.
function reviverFechas(clave, valor) {
  if (clave === "fecha") {
    return new Date(valor);
  }
  return valor; // Imprescindible: si devolviera undefined, la propiedad desaparecería.
}

// (7.5) Reconstruye una Factura a partir de datos recuperados, validándolos.
function facturaDesdeDatos(datos) {
  if (!esObjeto(datos) || typeof datos.numero !== "string" || !esObjeto(datos.cliente)) {
    throw new TypeError("Factura sin número o sin cliente.");
  }
  if (!esFechaValida(datos.fecha)) {
    throw new RangeError(`${datos.numero}: la fecha no es válida.`);
  }

  const nueva = new Factura(datos.numero, datos.fecha, datos.cliente, proveedor);
  nueva.pagada = datos.pagada === true;
  nueva.formaPago = datos.formaPago;
  nueva.reemplazarLineas(validarLineas(datos.lineas));
  return nueva;
}


// -----------------------------------------------------------------------------
// Estado de cobro (5.4)
// -----------------------------------------------------------------------------
// «ahora» es un parámetro: así la función puede probarse con fechas fijas.
function estadoCobro(unaFactura, ahora = new Date()) {
  if (unaFactura.pagada) {
    return "Pagada";
  }

  const dias = diasEntre(ahora, unaFactura.vencimiento);

  if (dias > 0) {
    return dias === 1 ? "Pendiente: falta 1 día" : `Pendiente: faltan ${dias} días`;
  }
  if (dias === 0) {
    return "Pendiente: vence hoy";
  }
  return dias === -1 ? "Vencida hace 1 día" : `Vencida hace ${-dias} días`;
}

// (6.4) WeakMap: guarda el último total pintado de cada factura SIN añadirle una propiedad.
// Si una factura deja de usarse, el WeakMap no impide que se libere su memoria.
const totalesAnteriores = new WeakMap();

// -----------------------------------------------------------------------------
// 9.1 · Crear y eliminar nodos: funciones de pintado propias (sustituyen a ui.js)
// -----------------------------------------------------------------------------
// Crea un elemento con su texto. textContent muestra el texto literalmente:
// si contiene etiquetas como <b>, no se interpretan como HTML.
function crearElemento(etiqueta, texto = "") {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  return elemento;
}

// Botón de una fila. data-accion indica qué hace; aria-label lo describe completo
// para quien usa un lector de pantalla («Quitar Ratón inalámbrico», no solo «Quitar»).
function crearBoton(texto, accion, descripcion) {
  const boton = crearElemento("button", texto);
  boton.type = "button";
  boton.dataset.accion = accion;
  boton.setAttribute("aria-label", descripcion);
  return boton;
}

function escribirEstado(texto) {
  document.querySelector("#estado").textContent = texto;
}

// Título + lista de definiciones. El objeto se crea completo y se inserta al final
// de una vez con replaceChildren(), que además retira el contenido anterior.
function pintarFicha(selector, titulo, datos) {
  const lista = document.createElement("dl");

  for (const [etiqueta, valor] of Object.entries(datos)) {
    lista.append(crearElemento("dt", etiqueta), crearElemento("dd", valor));
  }

  document.querySelector(selector).replaceChildren(crearElemento("h2", titulo), lista);
}

// Sustituye las filas del <tbody>. Si no hay filas, muestra un aviso en una
// única celda que ocupa todas las columnas de la cabecera.
function rellenarCuerpo(selector, filas, aviso = "Sin datos.") {
  const tabla = document.querySelector(selector);

  if (filas.length === 0) {
    const celda = crearElemento("td", aviso);
    celda.colSpan = tabla.tHead.rows[0].cells.length;
    celda.classList.add("vacio");
    const fila = document.createElement("tr");
    fila.append(celda);
    tabla.tBodies[0].replaceChildren(fila);
    return;
  }

  tabla.tBodies[0].replaceChildren(...filas);
}

// Filas sencillas: un array de valores por fila, una celda por valor.
function pintarTabla(selector, filas, aviso) {
  const filasTr = filas.map(valores => {
    const fila = document.createElement("tr");
    fila.append(...valores.map(valor => crearElemento("td", valor)));
    return fila;
  });
  rellenarCuerpo(selector, filasTr, aviso);
}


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

  const datos = {
    Fecha: formatearFecha(fecha), // (5.1 y 5.3)
    Vence: formatearFecha(unaFactura.vencimiento),
    Cliente: `${nombre} (${ocultarNif(nif)})`,
    NIF: esNifValido(nif) ? "Válido" : "No válido: revisa la letra",
    "Envío a": direccion?.ciudad ?? "Sin indicar",
    Teléfono: telefono,
    Conceptos: lineas.map(linea => linea.concepto).join(", "),
    // (6.3) Un Set elimina las categorías repetidas.
    Categorías: [...new Set(lineas.map(linea => linea.categoria))].join(", "),
    Base: `${formatearImporte(base)}`,
    IVA: `${formatearImporte(iva)}`,
    Total: `${formatearImporte(total)}`,
    Estado: estadoCobro(unaFactura, ahoraActual()) // (8.4) Admite un instante simulado.
  };

  if (unaFactura instanceof FacturaRectificativa) {
    datos.Motivo = unaFactura.motivo;
  }

  // (6.4) Si el total ha cambiado desde el último pintado, mostramos la diferencia.
  const anterior = totalesAnteriores.get(unaFactura);
  if (anterior !== undefined && anterior !== total) {
    const signo = total > anterior ? "+" : "";
    datos.Cambio = `${signo}${formatearImporte(total - anterior)}`;
  }
  totalesAnteriores.set(unaFactura, total);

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

    // (5.3) En esta tabla técnica mostramos el instante en formato ISO (UTC).
    if (valor instanceof Date) {
      filas.push([`${prefijo}${clave}`, valor.toISOString()]);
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

// (9.2) Cada fila del catálogo lleva el código en data-codigo y un botón «+1».
let codigoSeleccionado = null;

function crearFilaProducto(producto) {
  const fila = document.createElement("tr");
  fila.dataset.codigo = String(producto.id);
  fila.classList.toggle("seleccionada", producto.id === codigoSeleccionado);

  for (const valor of [producto.id, producto.nombre, producto.categoria, formatearImporte(producto.precio), producto.stock]) {
    fila.append(crearElemento("td", valor));
  }

  const acciones = document.createElement("td");
  const sumar = crearBoton("+1", "sumar", `Añadir una unidad de ${producto.nombre}`);
  acciones.append(sumar);
  fila.append(acciones);
  return fila;
}

function pintarCatalogo(productos = catalogo.productos) {
  rellenarCuerpo("#catalogo", productos.map(crearFilaProducto), "Ningún producto coincide con la búsqueda.");
}

// (9.1) Cada línea se construye nodo a nodo: celdas de texto y una celda de acciones.
function crearFilaLinea(linea, indice) {
  const fila = document.createElement("tr");
  fila.dataset.codigo = String(linea.codigo); // dataset guarda siempre cadenas.

  const valores = [indice + 1, linea.codigo, linea.concepto, linea.unidades,
    formatearImporte(linea.precioUnitario), formatearImporte(linea.importe)];
  for (const valor of valores) {
    fila.append(crearElemento("td", valor));
  }

  const acciones = document.createElement("td");
  // (9.3) Tres botones por fila. Ninguno tiene manejador propio: los atiende la tabla.
  acciones.append(
    crearBoton("−", "restar", `Quitar una unidad de ${linea.concepto}`),
    crearBoton("+", "sumar", `Añadir una unidad de ${linea.concepto}`),
    crearBoton("Quitar", "quitar", `Quitar la línea ${linea.concepto}`)
  );
  fila.append(acciones);
  return fila;
}

function pintarLineas(lineas = [...factura]) { // (6.1) Expansión de un iterable.
  rellenarCuerpo("#lineas", lineas.map(crearFilaLinea), "La factura no tiene líneas.");
}

function pintarCategorias() {
  // (6.2) Map como acumulador: categoría → céntimos. get() ?? 0 da el valor inicial.
  const importes = new Map();

  for (const linea of factura) {
    const acumulado = importes.get(linea.categoria) ?? 0;
    importes.set(linea.categoria, acumulado + linea.importeCentimos);
  }

  pintarTabla("#categorias", [...importes].map(([categoria, centimos]) =>
    [categoria, formatearImporte(centimos / 100)]
  ));
}


// -----------------------------------------------------------------------------
// 4.5 · Repaso: ticket en texto plano
// -----------------------------------------------------------------------------
// (8.3) El ancho del ticket depende del área de visualización, consultada con matchMedia().
const pantallaEstrecha = window.matchMedia("(max-width: 600px)");

function anchoTicket() {
  return pantallaEstrecha.matches ? 34 : 46;
}

// Una fila del ticket: el texto se completa con puntos por la derecha y el
// importe, con espacios por la izquierda, para que los importes queden alineados.
function filaTicket(texto, importe) {
  const columnaImporte = formatearImporte(importe).padStart(12);
  const anchoTexto = anchoTicket() - 12;
  // slice() recorta los conceptos largos para que no descuadren las columnas.
  return `${texto.slice(0, anchoTexto - 1).padEnd(anchoTexto, ".")}${columnaImporte}`;
}

function generarTicket(unaFactura) {
  const separador = "".padEnd(anchoTicket(), "-");
  // (6.1) Array.from() convierte el iterable en array y transforma cada elemento.
  const filas = Array.from(unaFactura, linea =>
    filaTicket(`${linea.concepto} × ${linea.unidades} `, linea.importe)
  );

  return [
    unaFactura.describir().toUpperCase(),
    `Cliente: ${unaFactura.cliente.nombre} (${ocultarNif(unaFactura.cliente.nif)})`,
    `Emitida: ${FORMATO_FECHA_HORA.format(unaFactura.fecha)} · Vence: ${formatearFecha(unaFactura.vencimiento)}`, // (5.3)
    `Estado: ${estadoCobro(unaFactura)}`, // (5.4)
    separador,
    ...filas,
    separador,
    filaTicket("Base imponible ", unaFactura.base),
    filaTicket(`IVA ${Factura.IVA * 100} % `, unaFactura.iva),
    filaTicket("TOTAL ", unaFactura.total)
  ].join("\n");
}

// -----------------------------------------------------------------------------
// 7.4 · Almacenamiento local
// -----------------------------------------------------------------------------
// Claves con prefijo para no chocar con otras páginas del mismo origen.
const CLAVE_BORRADOR = "dwec:ud03:factura:borrador";
const CLAVE_BUSQUEDA = "dwec:ud03:factura:busqueda";

// Guarda la factura principal. setItem() puede fallar (sin espacio, navegación privada…).
function guardarBorrador() {
  try {
    localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(factura));
    return true;
  } catch (error) {
    console.error("No se pudo guardar el borrador:", error);
    return false;
  }
}

// Recupera las líneas guardadas. Devuelve true si había un borrador válido.
// - Sin borrador (null): situación normal, primera visita.
// - Borrador dañado o con datos no válidos: se informa y se usan los datos iniciales.
function cargarBorrador() {
  try {
    const texto = localStorage.getItem(CLAVE_BORRADOR);
    if (texto === null) {
      return false;
    }
    factura.reemplazarLineas(leerLineas(texto));
    return true;
  } catch (error) {
    console.error("El borrador no es válido; se usan los datos iniciales:", error);
    return false;
  }
}

// -----------------------------------------------------------------------------
// 7.5 · Repaso: guardar y recuperar todas las facturas
// -----------------------------------------------------------------------------
const CLAVE_FACTURAS = "dwec:ud03:facturas";

// Se guardan las facturas ordinarias. Las rectificativas necesitarían guardar también
// su tipo y su factura original para reconstruirse (mejora propuesta).
function guardarFacturas(lista) {
  try {
    const ordinarias = lista.filter(unaFactura => !(unaFactura instanceof FacturaRectificativa));
    localStorage.setItem(CLAVE_FACTURAS, JSON.stringify(ordinarias));
  } catch (error) {
    console.error("No se pudieron guardar las facturas:", error);
  }
}

// Devuelve { facturas, descartadas }. Cada factura se valida por separado:
// una factura dañada se descarta sin perder las demás.
function cargarFacturas() {
  const resultado = { facturas: [], descartadas: 0 };

  try {
    const texto = localStorage.getItem(CLAVE_FACTURAS);
    if (texto === null) {
      return resultado;
    }

    const datos = JSON.parse(texto, reviverFechas);
    if (!Array.isArray(datos)) {
      throw new TypeError("Se esperaba un array de facturas.");
    }

    for (const elemento of datos) {
      try {
        resultado.facturas.push(facturaDesdeDatos(elemento));
      } catch (error) {
        console.warn("Factura descartada:", error.message);
        resultado.descartadas += 1;
      }
    }
  } catch (error) {
    console.error("No se pudieron recuperar las facturas:", error);
  }

  return resultado;
}

// -----------------------------------------------------------------------------
// 6.5 · Repaso: resumen por cliente
// -----------------------------------------------------------------------------
// Una fila por cliente: número de facturas, productos distintos y total facturado.
// Map.groupBy() agrupa, un Set cuenta productos sin repetir y la iteración de
// cada factura recorre sus líneas. Las rectificativas restan (su total es negativo).
function resumenClientes(listaFacturas) {
  const porCliente = Map.groupBy(listaFacturas, unaFactura => normalizar(unaFactura.cliente.nombre));
  const filas = [];

  for (const lista of porCliente.values()) {
    const productos = new Set();
    let totalCentimos = 0;

    for (const unaFactura of lista) {
      for (const linea of unaFactura) {
        productos.add(linea.codigo);
      }
      totalCentimos += unaFactura.baseCentimos + unaFactura.ivaCentimos;
    }

    filas.push([lista[0].cliente.nombre, lista.length, productos.size, formatearImporte(totalCentimos / 100)]);
  }

  return filas;
}

function pintarFacturas() {
  pintarResumen("#ficha-principal", factura);
  pintarResumen("#oferta", duplicado);
  pintarResumen("#especial", rectificativa);
  pintarTabla("#detalles", filasDeObjeto(factura));
  pintarLineas();
  pintarCategorias();
  document.querySelector("#ticket").textContent = generarTicket(factura);
  pintarTabla("#clientes", resumenClientes(facturas));
  programarGuardado(); // (8.1) Se guarda un segundo después del ÚLTIMO cambio.
}

// (8.1) Guardado diferido: si llegan varios cambios seguidos, solo se guarda una vez.
// Cada llamada cancela el guardado pendiente y programa uno nuevo.
let temporizadorGuardado = null;

function programarGuardado() {
  clearTimeout(temporizadorGuardado);
  document.querySelector("#guardado").textContent = "Cambios sin guardar…";

  temporizadorGuardado = setTimeout(() => {
    const correcto = guardarBorrador();
    guardarFacturas(facturas);
    document.querySelector("#guardado").textContent = correcto ? "Borrador guardado" : "No se pudo guardar";
  }, 1000);
}

// (8.1) Reloj del pie de página: setInterval() actualiza la hora cada segundo.
const FORMATO_HORA = new Intl.DateTimeFormat("es-ES", {
  timeStyle: "medium",
  timeZone: "Europe/Madrid"
});

function actualizarReloj() {
  // (8.4) El reloj muestra el instante actual o el simulado desde la URL.
  const marca = desfaseMs === 0 ? "" : " (simulado)";
  document.querySelector("#reloj").textContent = `${FORMATO_HORA.format(ahoraActual())}${marca}`;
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
  anunciarCambio(formLinea, `Añadido «${producto.nombre}» ×${unidades}`);
  mostrarEstado(`Añadido «${producto.nombre}». ${estadoValidez()}`);
});

// (9.1) Quitar una línea se hace desde el botón del formulario y desde cada fila:
// el código común pasa a una función.
// (9.4) origen: el elemento desde el que se pide. Antes de quitar se emite un evento
// cancelable; si algún manejador llama a preventDefault(), no se quita nada.
function quitarLineaDeFactura(codigo, origen) {
  const permitido = origen.dispatchEvent(new CustomEvent("factura:antes-de-quitar", {
    detail: { codigo, lineas: factura.lineas.length },
    bubbles: true,
    cancelable: true
  }));

  if (!permitido) {
    return;
  }

  const indice = factura.lineas.findIndex(linea => linea.codigo === codigo); // (9.5) Para deshacer.
  const quitada = factura.quitarLinea(codigo);

  if (quitada === undefined) {
    mostrarEstado(`La factura no tiene ninguna línea con el código ${codigo}.`);
    return;
  }

  anunciarCambio(origen, `Quitada «${quitada.concepto}»`);
  mostrarEstado(`Quitada la línea «${quitada.concepto}». ${estadoValidez()}`, 10000);
  ofrecerDeshacer(quitada, indice);
}

document.querySelector("#quitar").addEventListener("click", evento => {
  quitarLineaDeFactura(leerEnteroPositivo(campoCodigo.value), evento.currentTarget);
});

document.querySelector("#ordenar").addEventListener("click", () => {
  pintarLineas(factura.lineas.toSorted((a, b) => b.importe - a.importe));
  mostrarEstado("Vista ordenada por importe (de mayor a menor). La factura no ha cambiado.");
});

document.querySelector("#recalcular").addEventListener("click", evento => {
  const primera = factura.lineas[0];
  if (primera !== undefined) {
    primera.unidades += 1;
  }
  anunciarCambio(evento.currentTarget, "Recalculado");
  mostrarEstado(`Total recalculado: ${formatearImporte(factura.total)}`);
});

// (4.3) Buscador del catálogo: se filtra en cada pulsación (evento input).
document.querySelector("#buscar").addEventListener("input", evento => {
  // (7.4) sessionStorage: la búsqueda se recuerda solo en esta pestaña.
  try {
    sessionStorage.setItem(CLAVE_BUSQUEDA, evento.target.value);
  } catch (error) {
    console.error("No se pudo recordar la búsqueda:", error);
  }
  actualizarUrlBusqueda(evento.target.value); // (8.2)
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
  const desconocidos = new Set(); // (6.3) Cada código desconocido aparece una sola vez.
  let anadidas = 0;

  for (const coincidencia of texto.matchAll(PATRON_PEDIDO)) {
    const { codigo, unidades } = coincidencia.groups;
    const producto = catalogo.buscar(Number(codigo));

    if (producto === undefined) {
      desconocidos.add(codigo);
    } else {
      factura.agregarLinea(producto, Number(unidades));
      anadidas += 1;
    }
  }

  anunciarCambio(evento.currentTarget, `Pedido rápido: ${anadidas} líneas`);
  const aviso = desconocidos.size > 0 ? ` Códigos desconocidos: ${[...desconocidos].join(", ")}.` : "";
  mostrarEstado(`Pedido rápido: ${anadidas} líneas añadidas.${aviso}`);
});


// (7.1) Exportar: la factura principal, como texto JSON legible (sangría de 2 espacios).
const campoJson = document.querySelector("#json");

document.querySelector("#exportar").addEventListener("click", () => {
  campoJson.value = JSON.stringify(factura, null, 2); // (7.3) Usa toJSON().
  mostrarEstado("Factura exportada a JSON. Puedes copiar el texto o modificarlo e importarlo.");
});

// (7.2) Importar: try para la operación que puede fallar, catch para informar
// y finally para volver a habilitar el botón en cualquier caso.
const botonImportar = document.querySelector("#importar");

botonImportar.addEventListener("click", () => {
  botonImportar.disabled = true;
  try {
    const lineas = leerLineas(campoJson.value);
    factura.reemplazarLineas(lineas);
    anunciarCambio(botonImportar, `Importadas ${lineas.length} líneas`);
    mostrarEstado(`Importadas ${lineas.length} líneas.`);
  } catch (error) {
    mostrarEstado(`No se pudo importar (${error.name}): ${error.message}`);
    console.error(error);
  } finally {
    botonImportar.disabled = false;
  }
});

// (7.4) Borrar solo nuestra clave (nunca clear(): borraría datos de otras páginas).
document.querySelector("#borrar-borrador").addEventListener("click", () => {
  try {
    localStorage.removeItem(CLAVE_BORRADOR);
    mostrarEstado("Borrador eliminado. Recarga la página sin hacer cambios para ver la factura inicial.");
  } catch (error) {
    console.error("No se pudo borrar el borrador:", error);
  }
});


// -----------------------------------------------------------------------------
// 9.2 · Seleccionar un producto del catálogo y añadir unidades
// -----------------------------------------------------------------------------
function seleccionarProducto(codigo) {
  const producto = catalogo.buscar(codigo);
  codigoSeleccionado = codigo;
  campoCodigo.value = codigo;

  for (const fila of document.querySelectorAll("#catalogo tbody tr")) {
    fila.classList.toggle("seleccionada", fila.dataset.codigo === String(codigo));
  }

  campoUnidades.focus();
  mostrarEstado(`Seleccionado «${producto.nombre}»: indica las unidades y pulsa «Añadir línea».`);
}

function anadirUnidad(codigo, origen) {
  const producto = catalogo.buscar(codigo);
  factura.agregarLinea(producto, 1);
  anunciarCambio(origen, `Añadido «${producto.nombre}» ×1`);
  mostrarEstado(`Añadida una unidad de «${producto.nombre}». ${estadoValidez()}`);
}

// (9.2) { once: true }: la pista desaparece con el primer clic en el catálogo
// y el manejador se retira solo.
document.querySelector("#catalogo").addEventListener("click", () => {
  document.querySelector("#pista-catalogo").remove();
}, { once: true });


// -----------------------------------------------------------------------------
// 9.3 · Delegación de eventos
// -----------------------------------------------------------------------------
// Las filas se vuelven a crear en cada pintado, pero las tablas permanecen:
// registramos UN manejador en cada tabla y decidimos con closest() qué se ha pulsado.
function cambiarUnidades(codigo, cambio, origen) {
  const linea = factura.lineas.find(linea => linea.codigo === codigo);
  const nuevas = linea.unidades + cambio;

  if (nuevas < 1) {
    quitarLineaDeFactura(codigo, origen); // Restar la última unidad equivale a quitar la línea.
    return;
  }

  linea.unidades = nuevas;
  anunciarCambio(origen, `«${linea.concepto}»: ${nuevas} unidades`);
  mostrarEstado(`«${linea.concepto}»: ${nuevas} unidades. ${estadoValidez()}`);
}

const tablaLineas = document.querySelector("#lineas");

tablaLineas.addEventListener("click", evento => {
  if (!(evento.target instanceof Element)) {
    return;
  }

  // closest() también encuentra el botón si se pulsa un elemento que contenga.
  const boton = evento.target.closest("button[data-accion]");
  if (boton === null || !tablaLineas.contains(boton)) {
    return;
  }

  const fila = boton.closest("tr[data-codigo]");
  const codigo = Number(fila.dataset.codigo); // dataset devuelve cadenas.

  if (boton.dataset.accion === "sumar") {
    cambiarUnidades(codigo, 1, boton);
  } else if (boton.dataset.accion === "restar") {
    cambiarUnidades(codigo, -1, boton);
  } else if (boton.dataset.accion === "quitar") {
    quitarLineaDeFactura(codigo, boton);
  }
});

const tablaCatalogo = document.querySelector("#catalogo");

// Sin stopPropagation(): primero miramos si el clic viene del botón y, si es así,
// terminamos con return. Si no, el clic es en otra parte de la fila.
tablaCatalogo.addEventListener("click", evento => {
  if (!(evento.target instanceof Element)) {
    return;
  }

  const fila = evento.target.closest("tr[data-codigo]");
  if (fila === null || !tablaCatalogo.contains(fila)) {
    return; // Clic en la cabecera o en el aviso de «ningún producto».
  }

  const codigo = Number(fila.dataset.codigo);

  if (evento.target.closest('button[data-accion="sumar"]') !== null) {
    anadirUnidad(codigo, evento.target);
    return;
  }

  seleccionarProducto(codigo);
});


// -----------------------------------------------------------------------------
// 9.4 · Eventos personalizados
// -----------------------------------------------------------------------------
// Quien cambia la factura solo ANUNCIA el cambio. Quien necesite enterarse
// registra su manejador, sin tocar el código que emite el evento.
function anunciarCambio(origen, motivo) {
  origen.dispatchEvent(new CustomEvent("factura:cambiada", {
    detail: { motivo, lineas: factura.lineas.length, total: factura.total },
    bubbles: true
  }));
}

// Los cambios pueden originarse en cualquier parte de la página (también en el pie):
// escuchamos en document, el antecesor común de todos.
document.addEventListener("factura:cambiada", () => {
  pintarFacturas();
});

// Segundo manejador del mismo evento: historial con los cinco últimos cambios.
const historial = document.querySelector("#historial");

document.addEventListener("factura:cambiada", evento => {
  const { motivo, lineas, total } = evento.detail;
  const textoLineas = lineas === 1 ? "1 línea" : `${lineas} líneas`;
  const entrada = crearElemento("li", `${FORMATO_HORA.format(ahoraActual())} · ${motivo} · ${textoLineas} · ${formatearImporte(total)}`);
  historial.prepend(entrada); // El más reciente, arriba.

  while (historial.children.length > 5) {
    historial.lastElementChild.remove();
  }
});

// (Ampliación) Regla de negocio que puede cancelar la acción: una factura
// necesita al menos una línea.
document.addEventListener("factura:antes-de-quitar", evento => {
  if (evento.detail.lineas === 1) {
    evento.preventDefault();
    mostrarEstado("Una factura debe tener al menos una línea: añade otra antes de quitar esta.");
  }
});


// -----------------------------------------------------------------------------
// 9.5 · Repaso: deshacer la última línea quitada
// -----------------------------------------------------------------------------
// El botón se crea al quitar una línea y se inserta junto al mensaje de estado.
// Desaparece con el mensaje (mostrarEstado() sustituye todo el contenido de #estado).
function ofrecerDeshacer(linea, indice) {
  const boton = crearBoton("Deshacer", "deshacer", `Deshacer: volver a añadir ${linea.concepto}`);

  boton.addEventListener("click", () => {
    factura.restaurarLinea(linea, indice);
    anunciarCambio(boton, `Restaurada «${linea.concepto}»`);
    mostrarEstado(`Restaurada la línea «${linea.concepto}». ${estadoValidez()}`);
  }, { once: true }); // Un doble clic no puede restaurarla dos veces.

  document.querySelector("#estado").append(" ", boton);
}


// -----------------------------------------------------------------------------
// 8.2 · location e history
// -----------------------------------------------------------------------------
// En el servidor de desarrollo, la cabecera lo indica.
if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
  document.querySelector("#negocio").textContent += " (desarrollo)";
}

// La búsqueda se refleja en la URL (?buscar=...) para poder compartir el enlace.
// replaceState() cambia la dirección sin recargar y sin crear entradas en el historial.
function actualizarUrlBusqueda(texto) {
  const url = new URL(location.href);
  if (texto.trim() === "") {
    url.searchParams.delete("buscar");
  } else {
    url.searchParams.set("buscar", texto);
  }
  history.replaceState(null, "", url);
}


// -----------------------------------------------------------------------------
// 8.3 · navigator y screen
// -----------------------------------------------------------------------------
// Aviso de conexión: el estado inicial y sus cambios usan la misma función.
function mostrarConexion() {
  document.querySelector("#conexion").textContent = navigator.onLine
    ? ""
    : "Sin conexión: los cambios solo se guardan en este navegador.";
}

window.addEventListener("online", mostrarConexion);
window.addEventListener("offline", mostrarConexion);

// Al cruzar el límite de 600 px, el ticket se vuelve a generar con el nuevo ancho.
pantallaEstrecha.addEventListener("change", () => {
  document.querySelector("#ticket").textContent = generarTicket(factura);
});

// La factura se emite siempre en español, sea cual sea el idioma del navegador.
if (!navigator.language.startsWith("es")) {
  console.info(`Navegador en ${navigator.language}: las facturas se muestran en español.`);
}


// -----------------------------------------------------------------------------
// 8.4 · Repaso: cuenta atrás hasta el vencimiento
// -----------------------------------------------------------------------------
// Para probar sin esperar días, la URL puede simular otro instante:
//   index.html?ahora=2027-01-01T10:14:50%2B01:00
// (%2B es el signo + codificado en una URL).
function leerAhoraSimulado(textoBusqueda) {
  const texto = new URLSearchParams(textoBusqueda).get("ahora");
  if (texto === null) {
    return null;
  }
  const fecha = new Date(texto);
  return esFechaValida(fecha) ? fecha : null;
}

// Guardamos la diferencia con el reloj real: el instante simulado también avanza.
const ahoraSimulado = leerAhoraSimulado(location.search);
const desfaseMs = ahoraSimulado === null ? 0 : ahoraSimulado.getTime() - Date.now();

function ahoraActual() {
  return new Date(Date.now() + desfaseMs);
}

// 93 784 000 ms → "1 d 02 h 03 min 04 s"
function formatearDuracion(ms) {
  const totalSegundos = Math.floor(ms / 1000);
  const dias = Math.floor(totalSegundos / 86_400);
  const horas = Math.floor((totalSegundos % 86_400) / 3_600);
  const minutos = Math.floor((totalSegundos % 3_600) / 60);
  const segundos = totalSegundos % 60;
  const dos = numero => String(numero).padStart(2, "0");
  return `${dias} d ${dos(horas)} h ${dos(minutos)} min ${dos(segundos)} s`;
}

// Un solo intervalo activo: se guarda su identificador y se cancela al vencer.
let intervaloCuenta = null;

function actualizarCuentaAtras() {
  const elemento = document.querySelector("#cuenta-atras");
  const restanteMs = factura.vencimiento.getTime() - ahoraActual().getTime();

  if (factura.pagada || restanteMs <= 0) {
    elemento.textContent = factura.pagada ? "Factura pagada" : "La factura principal ha vencido";
    detenerCuentaAtras();
    return;
  }

  elemento.textContent = `Vence en ${formatearDuracion(restanteMs)}`;
}

function iniciarCuentaAtras() {
  if (intervaloCuenta !== null) {
    return;
  }
  actualizarCuentaAtras(); // Sin esperar al primer intervalo.
  if (!factura.pagada) {
    intervaloCuenta = setInterval(actualizarCuentaAtras, 1000);
  }
}

function detenerCuentaAtras() {
  if (intervaloCuenta === null) {
    return;
  }
  clearInterval(intervaloCuenta);
  intervaloCuenta = null;
}


// -----------------------------------------------------------------------------
// Pintado inicial
// -----------------------------------------------------------------------------
const borradorRecuperado = cargarBorrador(); // (7.4) Antes de pintar.

let busquedaGuardada = "";
try {
  busquedaGuardada = sessionStorage.getItem(CLAVE_BUSQUEDA) ?? "";
} catch (error) {
  console.error("No se pudo leer la búsqueda:", error);
}
// (8.2) Un parámetro ?buscar=... en la URL tiene prioridad sobre la búsqueda recordada.
const busquedaUrl = new URLSearchParams(location.search).get("buscar");
if (busquedaUrl !== null) {
  busquedaGuardada = busquedaUrl;
}
document.querySelector("#buscar").value = busquedaGuardada;
pintarCatalogo(catalogo.filtrar(busquedaGuardada));
const recuperadas = cargarFacturas(); // (7.5) Antes de pintar, que vuelve a guardar.
pintarFacturas();

const resumen = resumenFactura(factura);
mostrarEstado(`${borradorRecuperado ? "Borrador recuperado. " : ""}${resumen.lineas} líneas · facturas guardadas recuperadas: ${recuperadas.facturas.length} (descartadas: ${recuperadas.descartadas}).`);

actualizarReloj(); // Sin esperar al primer segundo.
setInterval(actualizarReloj, 1000);
mostrarConexion();
iniciarCuentaAtras();
