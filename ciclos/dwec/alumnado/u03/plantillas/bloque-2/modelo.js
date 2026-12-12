// =============================================================================
// modelo.js · Clases limpias de partida para el Bloque 2 (Secciones 4–7)
// =============================================================================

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
    return this.#unidades * this.precioUnitario;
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
  static FORMAS_PAGO = Object.freeze(["Tarjeta", "Transferencia", "Efectivo"]);

  #lineas = [];
  #formaPago = "Tarjeta";

  constructor({ numero, fecha, cliente, proveedor, lineas = [], pagada = false }) {
    this.numero = numero;
    this.fecha = fecha;
    this.cliente = structuredClone(cliente);
    this.proveedor = structuredClone(proveedor);
    this.pagada = pagada;
    for (const linea of lineas) {
      this.agregarLinea(linea);
    }
  }

  get lineas() {
    return this.#lineas.map((linea) => linea.clonar());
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
    return this.#lineas.reduce((suma, linea) => suma + linea.importe, 0);
  }

  get iva() {
    return this.base * Factura.IVA;
  }

  get total() {
    return this.base + this.iva;
  }

  agregarLinea(nuevaLinea) {
    const existente = this.#lineas.find((linea) => linea.codigo === nuevaLinea.codigo);
    if (existente) {
      existente.unidades += nuevaLinea.unidades;
    } else {
      this.#lineas.push(nuevaLinea.clonar());
    }
  }

  quitarLinea(codigo) {
    const indice = this.#lineas.findIndex((linea) => linea.codigo === codigo);
    if (indice === -1) return null;
    return this.#lineas.splice(indice, 1)[0];
  }

  quitarUltima() {
    return this.#lineas.pop() ?? null;
  }

  reemplazarLineas(nuevasLineas) {
    this.#lineas = nuevasLineas.map((linea) => linea.clonar());
  }

  esValida() {
    return this.#lineas.length > 0 && this.#lineas.every((linea) => linea.unidades > 0);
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

export class FacturaRectificativa extends Factura {
  constructor(datos, motivo = "Devolución") {
    super(datos);
    this.motivo = motivo;
  }

  get base() {
    return -super.base;
  }

  describir() {
    return `Rectificativa ${this.numero}`;
  }
}

export class Catalogo {
  #productos = [];

  constructor(productos = []) {
    for (const producto of productos) {
      this.agregar(producto);
    }
  }

  agregar(producto) {
    if (this.buscar(producto.codigo)) return false;
    this.#productos.push({ ...producto });
    return true;
  }

  buscar(codigo) {
    return this.#productos.find((producto) => producto.codigo === codigo);
  }

  get productos() {
    return this.#productos.map((producto) => ({ ...producto }));
  }

  get disponibles() {
    return this.#productos.filter((producto) => producto.stock > 0);
  }

  get cantidad() {
    return this.#productos.length;
  }
}
