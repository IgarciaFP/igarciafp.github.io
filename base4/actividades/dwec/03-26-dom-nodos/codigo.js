"use strict";

function crearFilaProducto(producto) {
  // Crea y devuelve un <tr> con data-codigo, dos <td> de datos y un <td> con botón «+1».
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

comprobar("Devuelve un <tr> con data-codigo y tres celdas", () => {
  const fila = crearFilaProducto({ codigo: 101, nombre: "Teclado" });
  return fila && fila.tagName === "TR" && fila.dataset.codigo === "101" && fila.children.length === 3;
});

comprobar("Inserta el nombre como texto seguro (sin interpretar HTML)", () => {
  const fila = crearFilaProducto({ codigo: 102, nombre: "<b>pan</b>" });
  return fila.children[1].textContent === "<b>pan</b>" && fila.children[1].querySelector("b") === null;
});

comprobar("La tercera celda contiene un botón '+1' con data-accion='sumar'", () => {
  const fila = crearFilaProducto({ codigo: 103, nombre: "Monitor" });
  const btn = fila.children[2].querySelector("button");
  return btn !== null && btn.textContent.trim() === "+1" && btn.dataset.accion === "sumar";
});
