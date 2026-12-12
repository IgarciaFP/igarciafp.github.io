"use strict";

function conectarDemo(registro) {
  const fila = document.querySelector("#fila-demo");
  const boton = document.querySelector("#btn-accion");
  const pista = document.querySelector("#btn-pista");

  // Registra los tres manejadores siguiendo el enunciado.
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

const registro = [];
conectarDemo(registro);

comprobar("Pulsar #fila-demo registra 'fila'", () => {
  registro.length = 0;
  document.querySelector("#fila-demo").click();
  return registro.join(",") === "fila";
});

comprobar("Pulsar #btn-accion registra solo 'boton' (sin burbujear a la fila)", () => {
  registro.length = 0;
  document.querySelector("#btn-accion").click();
  return registro.join(",") === "boton";
});

comprobar("Pulsar #btn-pista varias veces solo registra 'pista' una vez", () => {
  registro.length = 0;
  const p = document.querySelector("#btn-pista");
  p.click();
  p.click();
  return registro.join(",") === "pista";
});
