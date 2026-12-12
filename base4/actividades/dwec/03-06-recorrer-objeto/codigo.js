const factura = {
  numero: "F-2026-0001",
  unidades: 2,
  calcular() { return this.unidades * 35; }
};

// Recorre factura con Object.entries() y muestra solo los datos (sin funciones).
