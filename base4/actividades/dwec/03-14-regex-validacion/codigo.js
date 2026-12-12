"use strict";

function esMatriculaValida(texto) {
  // Escribe aquí tu solución.
}

function leerPedidoRapido(texto) {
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

comprobar("esMatriculaValida acepta formatos válidos con o sin espacio", () => {
  return esMatriculaValida("1234BCD") === true && esMatriculaValida("1234 BCD") === true;
});

comprobar("esMatriculaValida rechaza vocales, Ñ, Q o longitudes incorrectas", () => {
  return esMatriculaValida("1234AEI") === false &&
    esMatriculaValida("1234ÑBC") === false &&
    esMatriculaValida("123BCD") === false &&
    esMatriculaValida("1234BCD5") === false;
});

comprobar("leerPedidoRapido extrae códigos y unidades como números", () => {
  const res = leerPedidoRapido("101x2, 104 x 3, 200X1");
  return res.length === 3 &&
    res[0].codigo === 101 && res[0].unidades === 2 &&
    res[1].codigo === 104 && res[1].unidades === 3 &&
    res[2].codigo === 200 && res[2].unidades === 1;
});

comprobar("leerPedidoRapido devuelve array vacío si no hay coincidencias", () => {
  return leerPedidoRapido("sin pedidos").length === 0;
});
