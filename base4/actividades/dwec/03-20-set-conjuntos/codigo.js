"use strict";

function sinRepetidos(lista) {
  // Escribe aquí tu solución.
}

function analizarTalleres(primero, segundo) {
  // Devuelve { ambos, soloPrimero, todos } como arrays.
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

comprobar("sinRepetidos elimina duplicados conservando el orden", () => {
  const res = sinRepetidos(["Ana", "Luis", "Ana", "Eva", "Luis"]);
  return res.join(",") === "Ana,Luis,Eva";
});

comprobar("analizarTalleres calcula ambos, soloPrimero y todos", () => {
  const res = analizarTalleres(["Ana", "Luis", "Ana"], ["Luis", "Eva"]);
  return res.ambos.join(",") === "Luis" &&
    res.soloPrimero.join(",") === "Ana" &&
    res.todos.join(",") === "Ana,Luis,Eva";
});
