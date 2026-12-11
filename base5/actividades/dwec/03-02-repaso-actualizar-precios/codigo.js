"use strict";

function actualizarPrecios(precios, porcentaje) {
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

comprobar("Incrementa un 10 %: { teclado: 35, raton: 20 } → { teclado: 38.5, raton: 22 }", () => {
  const resultado = actualizarPrecios({ teclado: 35, raton: 20 }, 10);
  return resultado.teclado === 38.5 && resultado.raton === 22;
});

comprobar("Redondea a dos decimales: 9.99 con un 15 % → 11.49", () => {
  return actualizarPrecios({ cable: 9.99 }, 15).cable === 11.49;
});

comprobar("Aplica descuentos: 180 con un -50 % → 90", () => {
  return actualizarPrecios({ monitor: 180 }, -50).monitor === 90;
});

comprobar("Conserva las claves y su orden", () => {
  const claves = Object.keys(actualizarPrecios({ teclado: 35, raton: 20, monitor: 180 }, 5));
  return claves.join(",") === "teclado,raton,monitor";
});

comprobar("Devuelve un objeto nuevo", () => {
  const precios = { teclado: 35 };
  const resultado = actualizarPrecios(precios, 10);
  return typeof resultado === "object" && resultado !== null && resultado !== precios;
});

comprobar("No modifica el objeto original", () => {
  const precios = { teclado: 35, raton: 20 };
  const resultado = actualizarPrecios(precios, 10);
  return resultado?.teclado === 38.5 && precios.teclado === 35 && precios.raton === 20;
});

comprobar("Un objeto vacío produce otro objeto vacío", () => {
  const resultado = actualizarPrecios({}, 10);
  return typeof resultado === "object" && resultado !== null && Object.keys(resultado).length === 0;
});
