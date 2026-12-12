"use strict";

function leerBusqueda(urlTexto) {
  // Escribe aquí tu solución.
}

function actualizarBusqueda(urlTexto, texto) {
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

comprobar("leerBusqueda obtiene el parámetro buscar o cadena vacía", () => {
  return leerBusqueda("https://tienda.test/?buscar=teclado&orden=precio") === "teclado" &&
    leerBusqueda("https://tienda.test/") === "";
});

comprobar("actualizarBusqueda añade o sustituye el parámetro manteniendo el resto", () => {
  const nueva = actualizarBusqueda("https://tienda.test/?orden=precio", "raton");
  const u = new URL(nueva);
  return u.searchParams.get("buscar") === "raton" && u.searchParams.get("orden") === "precio";
});

comprobar("actualizarBusqueda elimina el parámetro si el texto está vacío", () => {
  const nueva = actualizarBusqueda("https://tienda.test/?buscar=teclado&orden=precio", "   ");
  const u = new URL(nueva);
  return !u.searchParams.has("buscar") && u.searchParams.get("orden") === "precio";
});
