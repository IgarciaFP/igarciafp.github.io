"use strict";

function codigoIdioma(etiqueta) {
  // Escribe aquí tu solución.
}

function avisoConexion(enLinea) {
  // Escribe aquí tu solución.
}

function anchoTicket(esEstrecha) {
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

comprobar("codigoIdioma extrae el idioma base en minúsculas", () => {
  return codigoIdioma("es-ES") === "es" && codigoIdioma("EN-us") === "en" && codigoIdioma("fr") === "fr";
});

comprobar("avisoConexion muestra aviso solo cuando no hay conexión", () => {
  return avisoConexion(true) === "" && avisoConexion(false) === "Sin conexión";
});

comprobar("anchoTicket elige 32 en pantallas estrechas y 42 en el resto", () => {
  return anchoTicket(true) === 32 && anchoTicket(false) === 42;
});
