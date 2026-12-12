"use strict";

function ultimoElemento(lista) {
  // Escribe aquí tu solución.
}

function numerarConceptos(lista) {
  // Escribe aquí tu solución.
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

comprobar("ultimoElemento devuelve el último valor de un array", () => {
  return ultimoElemento(["Teclado", "Ratón", "Monitor"]) === "Monitor";
});

comprobar("ultimoElemento devuelve null si está vacío o no es un array", () => {
  return ultimoElemento([]) === null && ultimoElemento("hola") === null && ultimoElemento(null) === null;
});

comprobar("numerarConceptos numera empezando por 1", () => {
  const res = numerarConceptos(["Teclado", "Ratón"]);
  return Array.isArray(res) && res.length === 2 && res[0] === "1. Teclado" && res[1] === "2. Ratón";
});

comprobar("numerarConceptos funciona con un array vacío y no modifica el original", () => {
  const orig = ["Monitor"];
  const res = numerarConceptos(orig);
  return numerarConceptos([]).length === 0 && orig[0] === "Monitor" && res[0] === "1. Monitor";
});
