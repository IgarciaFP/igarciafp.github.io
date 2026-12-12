"use strict";

function sumarDias(fecha, dias) {
  // Copia la fecha antes de modificarla.
}

function diasEntre(desde, hasta) {
  // Devuelve los días entre las dos fechas.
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

comprobar("sumarDias devuelve una nueva fecha con los días sumados", () => {
  const base = new Date(2026, 11, 2);
  const venc = sumarDias(base, 30);
  return venc.getFullYear() === 2027 && venc.getMonth() === 0 && venc.getDate() === 1;
});

comprobar("sumarDias no modifica la fecha original", () => {
  const base = new Date(2026, 11, 2);
  const originalMs = base.getTime();
  const venc = sumarDias(base, 15);
  return venc instanceof Date && venc !== base && base.getTime() === originalMs;
});

comprobar("diasEntre calcula días positivos y negativos", () => {
  const a = new Date(2026, 5, 1);
  const b = new Date(2026, 5, 11);
  return diasEntre(a, b) === 10 && diasEntre(b, a) === -10;
});
