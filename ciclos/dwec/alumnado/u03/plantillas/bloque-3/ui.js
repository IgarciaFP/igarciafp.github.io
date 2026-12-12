// =============================================================================
// ui.js · Utilidades de pintado temporales (en 9.3 las sustituirás por las tuyas)
// =============================================================================

export function pintarFicha(selector, titulo, datos) {
  const ficha = document.querySelector(selector);
  if (!ficha) return;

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

export function pintarTabla(selector, filas) {
  const cuerpo = document.querySelector(`${selector} tbody`);
  if (!cuerpo) return;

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

export function mostrarEstado(texto) {
  const estado = document.querySelector("#estado");
  if (estado) estado.textContent = texto;
}
