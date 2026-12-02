// =============================================================================
// ui.js · Utilidades de pintado de la UD03
// -----------------------------------------------------------------------------
// Este archivo se entrega hecho: no hace falta modificarlo.
// Así podemos centrarnos en los objetos y ver el resultado en la página.
// En la sección 9 (DOM dinámico) escribirás tú funciones como estas.
// =============================================================================

/**
 * Sustituye el contenido de una ficha por un título y una lista de datos.
 * @param {string} selector  Selector CSS de la ficha, por ejemplo "#ficha-principal".
 * @param {string} titulo    Texto del encabezado.
 * @param {object} datos     Objeto { etiqueta: valor }. Cada propiedad será una fila.
 */
export function pintarFicha(selector, titulo, datos) {
  const ficha = document.querySelector(selector);
  const encabezado = document.createElement("h2");
  encabezado.textContent = titulo;

  const lista = document.createElement("dl");
  for (const [etiqueta, valor] of Object.entries(datos)) {
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = etiqueta;
    dd.textContent = valor;
    lista.append(dt, dd);
  }

  ficha.replaceChildren(encabezado, lista);
}

/**
 * Rellena el <tbody> de una tabla. Cada fila es un array con el valor de cada celda.
 * Admite cualquier número de columnas: [dato, valor] o [codigo, concepto, unidades, ...].
 * @param {string} selector  Selector CSS de la tabla, por ejemplo "#detalles".
 * @param {Array<Array<any>>} filas  Un array por fila.
 */
export function pintarTabla(selector, filas) {
  const cuerpo = document.querySelector(`${selector} tbody`);
  const nuevasFilas = [];

  for (const fila of filas) {
    const tr = document.createElement("tr");
    for (const valor of fila) {
      const td = document.createElement("td");
      td.textContent = valor;
      tr.append(td);
    }
    nuevasFilas.push(tr);
  }

  cuerpo.replaceChildren(...nuevasFilas);
}

/**
 * Muestra un mensaje breve en la zona de estado (#estado).
 * @param {string} texto
 */
export function mostrarEstado(texto) {
  document.querySelector("#estado").textContent = texto;
}
