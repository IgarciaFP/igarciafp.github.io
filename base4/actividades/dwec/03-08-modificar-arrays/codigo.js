"use strict";

function ordenarPorPrecio(productos) {
  // Devuelve una copia ordenada de mayor a menor precio.
}

function quitarEn(lista, indice) {
  // Devuelve una copia sin el elemento del índice indicado.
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

const catalogo = [
  { nombre: "Alfombrilla", precio: 8 },
  { nombre: "Monitor", precio: 180 },
  { nombre: "Teclado", precio: 35 }
];

comprobar("ordenarPorPrecio ordena de mayor a menor precio", () => {
  const ord = ordenarPorPrecio(catalogo);
  return ord[0].precio === 180 && ord[1].precio === 35 && ord[2].precio === 8;
});

comprobar("ordenarPorPrecio no modifica el array original", () => {
  const copia = catalogo.map(p => ({ ...p }));
  const ord = ordenarPorPrecio(copia);
  return Array.isArray(ord) && ord !== copia && copia[0].nombre === "Alfombrilla";
});

comprobar("quitarEn elimina el elemento de la posición indicada sin mutar", () => {
  const orig = ["a", "b", "c"];
  const res = quitarEn(orig, 1);
  return res.join(",") === "a,c" && orig.join(",") === "a,b,c";
});

comprobar("quitarEn devuelve una copia intacta si el índice está fuera de rango", () => {
  const orig = ["a", "b"];
  const res = quitarEn(orig, 5);
  return res !== orig && res.join(",") === "a,b";
});
