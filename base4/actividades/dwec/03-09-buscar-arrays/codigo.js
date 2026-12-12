"use strict";

function buscarPorCodigo(catalogo, codigo) {
  // Usa find().
}

function hayAgotados(catalogo) {
  // Usa some().
}

function todosConPrecioPositivo(catalogo) {
  // Usa every().
}

// ------------------------------------------------------------------
// Pruebas automáticas: no modifiques el código a partir de aquí.
// ------------------------------------------------------------------
const resultados = document.querySelector("#resultados");
const resumen = document.querySelector("#resumen");
let superadas = 0;
let total = 0;

function comprobar(descripcion, prueba) {
  let correcta = false;
  let detalle = "";

  try {
    correcta = prueba() === true;
  } catch (error) {
    detalle = ` (error: ${error.message})`;
  }

  total++;
  if (correcta) {
    superadas++;
  }

  const elemento = document.createElement("li");
  elemento.className = correcta ? "ok" : "fallo";
  elemento.textContent = `${correcta ? "✔" : "✘"} ${descripcion}${detalle}`;
  resultados.append(elemento);
  resumen.textContent = `${superadas} de ${total} pruebas superadas.`;
}

const productos = [
  { codigo: 101, nombre: "Teclado", precio: 35, stock: 5 },
  { codigo: 102, nombre: "Ratón", precio: 20, stock: 0 },
  { codigo: 103, nombre: "Monitor", precio: 180, stock: 2 }
];

comprobar("buscarPorCodigo encuentra un producto existente", () => {
  return buscarPorCodigo(productos, 102)?.nombre === "Ratón";
});

comprobar("buscarPorCodigo devuelve undefined si no existe", () => {
  return buscarPorCodigo(productos, 101)?.codigo === 101 && buscarPorCodigo(productos, 999) === undefined;
});

comprobar("hayAgotados detecta si alguno tiene stock 0", () => {
  return hayAgotados(productos) === true && hayAgotados([productos[0], productos[2]]) === false;
});

comprobar("todosConPrecioPositivo valida todos los precios", () => {
  const invalido = [...productos, { codigo: 104, nombre: "Gratis", precio: 0, stock: 1 }];
  return todosConPrecioPositivo(productos) === true && todosConPrecioPositivo(invalido) === false;
});
