"use strict";

function leerTarea(texto) {
  // Escribe aquí tu solución.
}

function leerTareaSegura(texto) {
  // Usa try...catch llamando a leerTarea(texto).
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

comprobar("leerTarea devuelve { titulo, hecha } cuando el JSON es válido", () => {
  const t = leerTarea('{"titulo":"Repasar","hecha":false,"extra":1}');
  return t.titulo === "Repasar" && t.hecha === false && Object.keys(t).length === 2;
});

comprobar("leerTarea lanza TypeError con datos incorrectos o arrays", () => {
  const casos = ['{"titulo":"","hecha":false}', '{"titulo":"A","hecha":"si"}', '[1,2]', 'null'];
  return casos.every((c) => {
    try { leerTarea(c); return false; } catch (e) { return e instanceof TypeError; }
  });
});

comprobar("leerTarea deja pasar SyntaxError si el JSON está roto", () => {
  try { leerTarea("{roto"); return false; } catch (e) { return e instanceof SyntaxError || e.name === "SyntaxError"; }
});

comprobar("leerTareaSegura captura errores sin detener el programa", () => {
  const bien = leerTareaSegura('{"titulo":"OK","hecha":true}');
  const mal = leerTareaSegura("{roto");
  return bien.ok === true && bien.tarea.titulo === "OK" && mal.ok === false && typeof mal.error === "string";
});
