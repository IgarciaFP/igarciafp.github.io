"use strict";

class Cesta {
  #items;

  constructor(items = []) {
    this.#items = [...items];
  }

  // Añade aquí [Symbol.iterator]().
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

comprobar("Se puede recorrer una Cesta con for...of", () => {
  const c = new Cesta(["Pan", "Leche", "Café"]);
  const leidos = [];
  for (const item of c) leidos.push(item);
  return leidos.join(",") === "Pan,Leche,Café";
});

comprobar("Se puede convertir en array con el operador ...", () => {
  const c = new Cesta([10, 20]);
  const arr = [...c];
  return Array.isArray(arr) && arr.length === 2 && arr[1] === 20;
});

comprobar("Funciona con una cesta vacía y se puede recorrer dos veces", () => {
  const vacia = new Cesta();
  const c = new Cesta(["A"]);
  return [...vacia].length === 0 && [...c].length === 1 && [...c].length === 1;
});
