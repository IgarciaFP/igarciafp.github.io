// =============================================================================
// modelo.js · Modelo y utilidades del Bloque 3 (Secciones 8–9)
// =============================================================================

export const MONEDA = "€";
const MS_POR_DIA = 86_400_000;

export function aCentimos(euros) {
  return Math.round(euros * 100);
}

export function formatearImporte(euros) {
  return `${euros.toFixed(2).replace(".", ",")} ${MONEDA}`;
}

export function normalizar(texto) {
  return texto.trim().toLowerCase();
}

export function ocultarNif(nif) {
  return nif.slice(-4).padStart(nif.length, "*");
}

export function sumarDias(fecha, dias) {
  const copia = new Date(fecha);
  copia.setDate(copia.getDate() + dias);
  return copia;
}

export function formatearFecha(fecha) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Madrid"
  }).format(fecha);
}

export function estadoCobro(unaFactura, ahora = new Date()) {
  if (unaFactura.pagada) return "Pagada";
  const diferencia = unaFactura.vencimiento - ahora;
  const dias = Math.ceil(diferencia / MS_POR_DIA);
  if (dias > 0) return `Vence en ${dias} días`;
  if (dias === 0) return "Vence hoy";
  return `Vencida hace ${Math.abs(dias)} días`;
}

export class LineaFactura {
  #unidades;

  constructor(codigo, concepto, categoria, unidades, precioUnitario) {
    this.codigo = codigo;
    this.concepto = concepto;
    this.categoria = categoria;
    this.#unidades = 1;
    this.unidades = unidades;
    this.precioUnitario = precioUnitario;
  }

  get unidades() {
    return this.#unidades;
  }

  set unidades(valor) {
    if (Number.isInteger(valor) && valor > 0) {
      this.#unidades = valor;
    }
  }

  get importe() {
    return (this.#unidades * aCentimos(this.precioUnitario)) / 100;
  }

  clonar() {
    return new LineaFactura(
      this.codigo,
      this.concepto,
      this.categoria,
      this.#unidades,
      this.precioUnitario
    );
  }

  static desdeProducto(producto, unidades = 1) {
    return new LineaFactura(
      producto.codigo,
      producto.nombre,
      producto.categoria,
      unidades,
      producto.precio
    );
  }
}

export class Factura {
  static IVA = 0.21;
  static PLAZO_DIAS = 30;

  #lineas = [];

  constructor({ numero, fecha = new Date(), cliente, proveedor, lineas = [], pagada = false }) {
    this.numero = numero;
    this.fecha = fecha instanceof Date ? new Date(fecha) : new Date(fecha);
    this.cliente = structuredClone(cliente);
    this.proveedor = structuredClone(proveedor);
    this.pagada = pagada;
    for (const linea of lineas) {
      this.agregarLinea(linea);
    }
  }

  [Symbol.iterator]() {
    return this.lineas.values();
  }

  get lineas() {
    return this.#lineas.map((linea) => linea.clonar());
  }

  get vencimiento() {
    return sumarDias(this.fecha, Factura.PLAZO_DIAS);
  }

  get base() {
    const centimos = this.#lineas.reduce(
      (suma, linea) => suma + linea.unidades * aCentimos(linea.precioUnitario),
      0
    );
    return centimos / 100;
  }

  get iva() {
    return Math.round(aCentimos(this.base) * Factura.IVA) / 100;
  }

  get total() {
    return (aCentimos(this.base) + aCentimos(this.iva)) / 100;
  }

  agregarLinea(nuevaLinea) {
    const existente = this.#lineas.find((l) => l.codigo === nuevaLinea.codigo);
    if (existente) {
      existente.unidades += nuevaLinea.unidades;
    } else {
      this.#lineas.push(nuevaLinea.clonar());
    }
  }

  insertarLinea(linea, indice) {
    const posicion = Math.max(0, Math.min(indice, this.#lineas.length));
    this.#lineas.splice(posicion, 0, linea.clonar());
  }

  cambiarUnidades(codigo, cambio) {
    const indice = this.#lineas.findIndex((l) => l.codigo === codigo);
    if (indice === -1) return null;
    const nuevaCantidad = this.#lineas[indice].unidades + cambio;
    if (nuevaCantidad <= 0) {
      return { quitada: this.#lineas.splice(indice, 1)[0], indice };
    }
    this.#lineas[indice].unidades = nuevaCantidad;
    return { linea: this.#lineas[indice].clonar(), indice };
  }

  quitarLinea(codigo) {
    const indice = this.#lineas.findIndex((l) => l.codigo === codigo);
    if (indice === -1) return null;
    return { linea: this.#lineas.splice(indice, 1)[0], indice };
  }

  quitarUltima() {
    if (this.#lineas.length === 0) return null;
    const indice = this.#lineas.length - 1;
    return { linea: this.#lineas.pop(), indice };
  }

  reemplazarLineas(nuevasLineas) {
    this.#lineas = nuevasLineas.map((l) => l.clonar());
  }

  describir() {
    return `Factura ${this.numero}`;
  }

  duplicar(nuevoNumero) {
    return new Factura({
      numero: nuevoNumero,
      fecha: this.fecha,
      cliente: this.cliente,
      proveedor: this.proveedor,
      lineas: this.#lineas,
      pagada: false
    });
  }
}

export class Catalogo {
  #productos = new Map();

  constructor(productos = []) {
    for (const p of productos) {
      this.agregar(p);
    }
  }

  agregar(producto) {
    if (this.#productos.has(producto.codigo)) return false;
    this.#productos.set(producto.codigo, { ...producto });
    return true;
  }

  buscar(codigo) {
    return this.#productos.get(codigo);
  }

  filtrar(texto) {
    const consulta = normalizar(texto);
    if (!consulta) return this.productos;
    return this.productos.filter(
      (p) => normalizar(p.nombre).includes(consulta) || normalizar(p.categoria).includes(consulta)
    );
  }

  get productos() {
    return [...this.#productos.values()].map((p) => ({ ...p }));
  }

  get cantidad() {
    return this.#productos.size;
  }
}
