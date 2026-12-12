"use strict";

function generarNumero(serie, anio, contador) {
  // Escribe aquí tu solución.
}

function ocultarNif(nif) {
  // Escribe aquí tu solución.
}

function normalizarNombre(texto) {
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

comprobar("generarNumero rellena con ceros hasta 4 dígitos", () => {
  return generarNumero("F", 2026, 7) === "F-2026-0007" && generarNumero("R", 2026, 123) === "R-2026-0123";
});

comprobar("ocultarNif deja visibles solo los 4 últimos caracteres", () => {
  return ocultarNif("12345678Z") === "*****678Z";
});

comprobar("normalizarNombre limpia espacios y capitaliza cada palabra", () => {
  return normalizarNombre("  aNA   maría ") === "Ana María" && normalizarNombre("JOSÉ") === "José";
});

comprobar("normalizarNombre devuelve cadena vacía si solo hay espacios", () => {
  return normalizarNombre("   ") === "";
});
