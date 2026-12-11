"use strict";

function convertirPropiedad(nombre) {
  // Convierte una propiedad CSS a camelCase.
  return nombre;
}

function convertirLista(texto) {
  // Devuelve un array con las propiedades convertidas.
  return [];
}

// El formulario y las pruebas ya están preparados.
const formulario = document.querySelector("#conversor");
const entrada = document.querySelector("#propiedades");
const salida = document.querySelector("#salida");

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  salida.textContent = convertirLista(entrada.value).join("\n");
});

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

comprobar("Una propiedad simple conserva su nombre", () => convertirPropiedad("color") === "color");
comprobar("font-size pasa a fontSize", () => convertirPropiedad("font-size") === "fontSize");
comprobar("padding-inline-start pasa a paddingInlineStart", () =>
  convertirPropiedad("padding-inline-start") === "paddingInlineStart"
);
comprobar("Convierte toda la lista, conserva el orden y las repeticiones", () => {
  const salida = convertirLista(" margin-left, color, margin-left ");
  return Array.isArray(salida) && JSON.stringify(salida) === '["marginLeft","color","marginLeft"]';
});
comprobar("Omite los huecos entre comas", () => {
  const salida = convertirLista(" , gap, , border-top-width,,");
  return Array.isArray(salida) && JSON.stringify(salida) === '["gap","borderTopWidth"]';
});
comprobar("Una entrada vacía produce un array vacío", () => {
  const salida = convertirLista("   ");
  return Array.isArray(salida) && salida.length === 0;
});
