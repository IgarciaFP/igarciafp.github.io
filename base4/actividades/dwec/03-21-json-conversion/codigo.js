"use strict";

function exportarResumen(objeto) {
  // Escribe aquí tu solución.
}

function resumenDesdeJson(texto) {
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

comprobar("exportarResumen produce JSON legible con sangría de 2 espacios", () => {
  const txt = exportarResumen({ numero: "F-1", total: 100, ignorar() {} });
  return typeof txt === "string" && txt.includes("\n  \"numero\"") && !txt.includes("ignorar");
});

comprobar("resumenDesdeJson recupera numero y total ignorando propiedades extra", () => {
  const obj = resumenDesdeJson('{"numero":"F-2","total":50,"extra":true}');
  return obj.numero === "F-2" && obj.total === 50 && Object.keys(obj).length === 2;
});
