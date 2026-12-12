"use strict";

function Alumno(nombre, notas) {
  // Guarda nombre y notas en this.
}

// Añade media() a Alumno.prototype.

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

comprobar("new Alumno crea instancias con nombre y notas", () => {
  const a = new Alumno("Ana", [6, 8, 10]);
  return a.nombre === "Ana" && a.notas.length === 3 && a instanceof Alumno;
});

comprobar("media() calcula la nota media correctamente", () => {
  const a = new Alumno("Ana", [6, 8, 10]);
  const b = new Alumno("Luis", []);
  return a.media() === 8 && b.media() === 0;
});

comprobar("media() se comparte mediante el prototipo y no es propiedad propia", () => {
  const a = new Alumno("Ana", [7]);
  const b = new Alumno("Eva", [9]);
  return a.media === b.media && Object.hasOwn(a, "media") === false && "media" in a;
});
