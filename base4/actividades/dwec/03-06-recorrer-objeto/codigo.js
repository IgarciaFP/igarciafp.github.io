"use strict";

function filasDeDatos(objeto) {
  // Devuelve un array de parejas [clave, valor] sin funciones.
}

function contarMetodos(objeto) {
  // Devuelve cuántos métodos propios tiene el objeto.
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

const ejemplo = {
  numero: "F-1",
  unidades: 2,
  cliente: { nombre: "Ana" },
  nota: null,
  calcular() { return 10; },
  describir() { return "F-1"; }
};

comprobar("filasDeDatos omite las funciones", () => {
  const filas = filasDeDatos(ejemplo);
  return Array.isArray(filas) && !filas.some(([k]) => k === "calcular" || k === "describir");
});

comprobar("filasDeDatos conserva los datos simples y null", () => {
  const filas = filasDeDatos(ejemplo);
  return filas.some(([k, v]) => k === "numero" && v === "F-1") &&
    filas.some(([k, v]) => k === "unidades" && v === 2) &&
    filas.some(([k, v]) => k === "nota" && v === null);
});

comprobar("filasDeDatos marca los objetos anidados como '(datos anidados)'", () => {
  const filas = filasDeDatos(ejemplo);
  return filas.some(([k, v]) => k === "cliente" && v === "(datos anidados)");
});

comprobar("contarMetodos cuenta solo los métodos propios", () => {
  const proto = { heredado() {} };
  const obj = Object.create(proto);
  obj.a = 1;
  obj.propio = function () {};
  return contarMetodos(ejemplo) === 2 && contarMetodos(obj) === 1;
});
