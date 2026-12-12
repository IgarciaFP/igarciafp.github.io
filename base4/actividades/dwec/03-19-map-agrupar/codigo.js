"use strict";

function contarFrecuencias(lista) {
  // Devuelve un Map elemento → número de apariciones.
}

function indexarPorCodigo(productos) {
  // Devuelve un Map codigo → producto.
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

comprobar("contarFrecuencias devuelve un Map con las apariciones", () => {
  const f = contarFrecuencias(["periféricos", "pantallas", "periféricos"]);
  return f instanceof Map && f.get("periféricos") === 2 && f.get("pantallas") === 1 && f.size === 2;
});

comprobar("indexarPorCodigo devuelve un Map con claves numéricas", () => {
  const m = indexarPorCodigo([{ codigo: 101, nombre: "Teclado" }, { codigo: 102, nombre: "Ratón" }]);
  return m instanceof Map && m.get(101)?.nombre === "Teclado" && m.get("101") === undefined;
});

comprobar("Ambas funciones soportan arrays vacíos", () => {
  return contarFrecuencias([]).size === 0 && indexarPorCodigo([]).size === 0;
});
