"use strict";

function ordenarArchivos(lista, criterio) {
  // Ordena los objetos según el criterio "nombre" o "tamano".
  return lista;
}

// La tabla, las cabeceras y las pruebas ya están preparadas.
const archivos = [
  { nombre: "video.mp4", tamano: 100 },
  { nombre: "Foto.png", tamano: 8 },
  { nombre: "apuntes.pdf", tamano: 25 }
];
const cuerpo = document.querySelector("#filas");

function pintarTabla(lista) {
  cuerpo.replaceChildren();
  for (const archivo of lista) {
    const fila = cuerpo.insertRow();
    fila.insertCell().textContent = archivo.nombre;
    fila.insertCell().textContent = archivo.tamano;
  }
}

function mostrarPor(criterio) {
  pintarTabla(ordenarArchivos([...archivos], criterio));
}

document.querySelector("#por-nombre").addEventListener("click", () => mostrarPor("nombre"));
document.querySelector("#por-tamano").addEventListener("click", () => mostrarPor("tamano"));
pintarTabla(archivos);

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

function datosDePrueba() {
  return [
    { nombre: "plano.svg", tamano: 25 },
    { nombre: "Zorro.jpg", tamano: 8 },
    { nombre: "audio.ogg", tamano: 100 }
  ];
}

function coincide(lista, esperados) {
  return Array.isArray(lista) && lista.length === esperados.length &&
    lista.every((archivo, i) => archivo.nombre === esperados[i][0] && archivo.tamano === esperados[i][1]);
}

comprobar("Nombre: orden alfabético que ignora las mayúsculas", () =>
  coincide(ordenarArchivos(datosDePrueba(), "nombre"),
    [["audio.ogg", 100], ["plano.svg", 25], ["Zorro.jpg", 8]])
);
comprobar("Tamaño: 8, 25 y 100, cada uno con su archivo", () =>
  coincide(ordenarArchivos(datosDePrueba(), "tamano"),
    [["Zorro.jpg", 8], ["plano.svg", 25], ["audio.ogg", 100]])
);
comprobar("Los archivos de igual tamaño se conservan", () => {
  const datos = datosDePrueba();
  datos.push({ nombre: "notas.txt", tamano: 8 });
  const orden = ordenarArchivos(datos, "tamano");
  return Array.isArray(orden) && orden.length === 4 &&
    orden[0].tamano === 8 && orden[1].tamano === 8 &&
    orden.slice(0, 2).some(a => a.nombre === "Zorro.jpg") &&
    orden.slice(0, 2).some(a => a.nombre === "notas.txt") &&
    coincide(orden.slice(2), [["plano.svg", 25], ["audio.ogg", 100]]);
});
comprobar("Una carpeta vacía devuelve una lista vacía", () =>
  coincide(ordenarArchivos([], "nombre"), [])
);
