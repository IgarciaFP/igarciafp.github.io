"use strict";

function esFechaValida(anio, mes, dia) {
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

comprobar("Acepta fechas válidas normales", () => {
  return esFechaValida(2026, 11, 30) === true && esFechaValida(2026, 12, 2) === true;
});

comprobar("Rechaza el 29 de febrero de un año no bisiesto", () => {
  return esFechaValida(2026, 2, 29) === false;
});

comprobar("Acepta el 29 de febrero de un año bisiesto", () => {
  return esFechaValida(2028, 2, 29) === true;
});

comprobar("Rechaza meses fuera de rango (0 o 13) y días inexistentes", () => {
  return esFechaValida(2026, 13, 1) === false && esFechaValida(2026, 4, 31) === false && esFechaValida(2026, 0, 10) === false;
});
