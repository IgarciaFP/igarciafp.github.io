"use strict";

// Puedes utilizar este pedido para hacer tus propias pruebas.
const pedido = {
  id: 7,
  cliente: { nombre: "Lucía" },
  lineas: [{ producto: "Ratón", unidades: 1 }]
};

function duplicarPedido(pedido, nuevoId) {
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

const crearPedido = () => ({
  id: 7,
  cliente: { nombre: "Lucía" },
  lineas: [{ producto: "Ratón", unidades: 1 }]
});

comprobar("Devuelve un objeto distinto del original", () => {
  const original = crearPedido();
  const copia = duplicarPedido(original, 8);
  return typeof copia === "object" && copia !== null && copia !== original;
});

comprobar("La copia tiene el nuevo identificador", () => {
  return duplicarPedido(crearPedido(), 8).id === 8;
});

comprobar("La copia conserva el cliente y las líneas", () => {
  const copia = duplicarPedido(crearPedido(), 8);
  return copia.cliente.nombre === "Lucía" &&
    copia.lineas.length === 1 &&
    copia.lineas[0].producto === "Ratón" &&
    copia.lineas[0].unidades === 1;
});

comprobar("El original conserva su identificador", () => {
  const original = crearPedido();
  const copia = duplicarPedido(original, 8);
  return copia?.id === 8 && original.id === 7;
});

comprobar("Cambiar el cliente de la copia no afecta al original", () => {
  const original = crearPedido();
  const copia = duplicarPedido(original, 8);
  copia.cliente.nombre = "Eva";
  return original.cliente.nombre === "Lucía";
});

comprobar("Cambiar las unidades de la copia no afecta al original", () => {
  const original = crearPedido();
  const copia = duplicarPedido(original, 8);
  copia.lineas[0].unidades = 5;
  return original.lineas[0].unidades === 1;
});

comprobar("Añadir una línea a la copia no afecta al original", () => {
  const original = crearPedido();
  const copia = duplicarPedido(original, 8);
  copia.lineas.push({ producto: "Teclado", unidades: 1 });
  return original.lineas.length === 1;
});
