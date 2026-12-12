"use strict";

function esTextoPrimitivo(valor) {
  // Escribe aquí tu solución.
}

function convertirAEnteroPositivo(texto) {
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

comprobar("esTextoPrimitivo acepta cadenas primitivas", () => {
  return esTextoPrimitivo("hola") === true && esTextoPrimitivo("") === true;
});

comprobar("esTextoPrimitivo rechaza objetos String y otros tipos", () => {
  return esTextoPrimitivo(new String("hola")) === false && esTextoPrimitivo(123) === false;
});

comprobar("convertirAEnteroPositivo convierte enteros positivos", () => {
  return convertirAEnteroPositivo("5") === 5 && convertirAEnteroPositivo(" 12 ") === 12;
});

comprobar("convertirAEnteroPositivo rechaza vacíos, negativos, decimales y texto", () => {
  return convertirAEnteroPositivo("") === null &&
    convertirAEnteroPositivo("0") === null &&
    convertirAEnteroPositivo("-3") === null &&
    convertirAEnteroPositivo("2.5") === null &&
    convertirAEnteroPositivo("abc") === null;
});
