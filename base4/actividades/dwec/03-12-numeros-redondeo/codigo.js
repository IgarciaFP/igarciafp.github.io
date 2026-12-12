"use strict";

function aCentimos(euros) {
  // Escribe aquí tu solución.
}

function calcularIva(baseEuros, tipoIva) {
  // Escribe aquí tu solución.
}

function formatearEuros(cantidad) {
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

comprobar("aCentimos evita errores binarios como 19.99 * 100", () => {
  return aCentimos(19.99) === 1999 && aCentimos(0.1 + 0.2) === 30;
});

comprobar("calcularIva(245, 0.21) devuelve exactamente 51.45", () => {
  return calcularIva(245, 0.21) === 51.45;
});

comprobar("calcularIva funciona con otros importes y tipos de IVA", () => {
  return calcularIva(100, 0.1) === 10 && calcularIva(33.33, 0.21) === 7;
});

comprobar("formatearEuros muestra dos decimales con coma", () => {
  return formatearEuros(51.45) === "51,45 €" && formatearEuros(7) === "7,00 €";
});
