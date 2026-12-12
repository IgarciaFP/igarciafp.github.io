"use strict";

function anunciarCambio(destino, origen, motivo) {
  // Crea y despacha el CustomEvent sobre destino.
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

comprobar("El evento 'factura:cambiada' llega al destino con detail.origen y detail.motivo", () => {
  const caja = document.createElement("div");
  let recibido = null;
  caja.addEventListener("factura:cambiada", (e) => { recibido = e.detail; });
  anunciarCambio(caja, "formulario", "Añadida línea");
  return recibido !== null && recibido.origen === "formulario" && recibido.motivo === "Añadida línea";
});

comprobar("El evento burbujea hasta un contenedor padre (bubbles: true)", () => {
  const padre = document.createElement("section");
  const hijo = document.createElement("div");
  padre.append(hijo);
  let burbujeo = false;
  padre.addEventListener("factura:cambiada", () => { burbujeo = true; });
  anunciarCambio(hijo, "catalogo", "+1 unidad");
  return burbujeo === true;
});
