"use strict";

function formatearFechaMadrid(textoISO) {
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

comprobar("Formatea una fecha ISO en español", () => {
  return formatearFechaMadrid("2026-12-02T12:00:00Z") === "2 de diciembre de 2026";
});

comprobar("Aplica la zona horaria Europe/Madrid cerca de medianoche UTC", () => {
  return formatearFechaMadrid("2026-12-02T23:30:00Z") === "3 de diciembre de 2026";
});

comprobar("Devuelve 'Fecha no válida' ante textos incorrectos", () => {
  return formatearFechaMadrid("no-es-fecha") === "Fecha no válida";
});
