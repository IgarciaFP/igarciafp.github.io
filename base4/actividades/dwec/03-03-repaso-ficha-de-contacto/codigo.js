"use strict";

function describirContacto(usuario) {
  // Escribe aquí tu solución. Desestructura el parámetro.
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

comprobar("Con email: «Lucía (lucia@example.com)»", () => {
  return describirContacto({
    nombre: "Lucía",
    contacto: { email: "lucia@example.com" }
  }) === "Lucía (lucia@example.com)";
});

comprobar("Sin email dentro de contacto: «Marcos (sin email)»", () => {
  return describirContacto({ nombre: "Marcos", contacto: {} }) === "Marcos (sin email)";
});

comprobar("Sin objeto contacto: «Marcos (sin email)»", () => {
  return describirContacto({ nombre: "Marcos" }) === "Marcos (sin email)";
});

comprobar("Ignora otros datos del usuario", () => {
  return describirContacto({
    nombre: "Eva",
    edad: 30,
    contacto: { email: "eva@example.com", telefono: "600000000" }
  }) === "Eva (eva@example.com)";
});

comprobar("Ampliación · Con contacto: null: «Ana (sin email)»", () => {
  return describirContacto({ nombre: "Ana", contacto: null }) === "Ana (sin email)";
});
