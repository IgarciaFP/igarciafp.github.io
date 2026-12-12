"use strict";

function crearAplazador(accion, esperaMs) {
  // Devuelve una función que cancela el temporizador previo y programa accion().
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

comprobar("crearAplazador devuelve una función", () => {
  return typeof crearAplazador(() => {}, 50) === "function";
});

let llamadas = 0;
let ultimoValor = null;
const disparar = crearAplazador((v) => { llamadas++; ultimoValor = v; }, 30);

comprobar("No ejecuta la acción de forma síncrona", () => {
  disparar("primero");
  disparar("segundo");
  disparar("tercero");
  return llamadas === 0;
});

setTimeout(() => {
  comprobar("Tras varias llamadas seguidas, solo ejecuta la última una vez", () => {
    return llamadas === 1 && ultimoValor === "tercero";
  });
}, 80);
