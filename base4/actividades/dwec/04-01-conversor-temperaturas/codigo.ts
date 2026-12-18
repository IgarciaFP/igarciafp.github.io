// 1. Declara aquí la función celsiusAFahrenheit(c: number): number

// 2. Declara aquí la función formatearTemperatura(valor: number, unidad: "C" | "F" = "C"): string

// --- Pruebas (no modifiques este bloque) ---
const casos: readonly [string, boolean][] = [
  ['celsiusAFahrenheit(0) === 32', celsiusAFahrenheit(0) === 32],
  ['celsiusAFahrenheit(100) === 212', celsiusAFahrenheit(100) === 212],
  ['formatearTemperatura(21.54) === "21.5 °C"', formatearTemperatura(21.54) === "21.5 °C"],
  ['formatearTemperatura(70, "F") === "70.0 °F"', formatearTemperatura(70, "F") === "70.0 °F"]
];

const lista = document.querySelector("#pruebas");
if (lista) {
  lista.textContent = "";
  for (const [nombre, ok] of casos) {
    const li = document.createElement("li");
    li.className = ok ? "ok" : "fail";
    li.textContent = `${ok ? "✓" : "✗"} ${nombre}`;
    lista.append(li);
  }
}
