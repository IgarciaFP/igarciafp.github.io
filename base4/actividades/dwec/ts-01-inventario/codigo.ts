// Define aquí la interfaz Producto.

// Implementa valorInventario antes de utilizarla.

const productos: Producto[] = [
  { nombre: "Teclado", precio: 24.50, stock: 2 },
  { nombre: "Ratón", precio: 12.50, stock: 3 }
];

const salida = document.querySelector("#total");
if (salida) {
  salida.textContent = valorInventario(productos).toFixed(2) + " €";
}
