# TypeScript en Base4

Ejemplo en `?a=dwec/ts-01-inventario`. Sirve el repositorio completo por HTTP. El acceso sigue sujeto al control de red y correo de Base4.

En un ejercicio webcode crea `codigo.ts` y declara `"archivos": ["ts"]` o `"archivos": ["html", "css", "ts"]`. Cada archivo declarado debe existir. No combines js y ts en el mismo apartado. En exámenes con varios apartados se pueden alternar ambos lenguajes. Incrementa version si cambias el lenguaje de una actividad existente.

```json
{
  "title": "TS-02-Precios",
  "version": "1",
  "duracion": 30,
  "guardar": true,
  "archivos": ["ts"],
  "typescript": {
    "modo": "aprendizaje",
    "strict": true,
    "target": "ES2022",
    "noEmitOnError": true
  }
}
```

- aprendizaje activa el JavaScript generado y las sugerencias con Ctrl + Espacio. Mantén el puntero sobre un símbolo para consultar el tipo en la consola.
- practica desactiva las sugerencias y el JavaScript generado por defecto. Se pueden ajustar mostrarJS, autocompletar, informacionTipos y diagnosticoEnVivo. Los errores aparecen tras 650 ms de inactividad o al ejecutar.
- examen desactiva las cuatro ayudas y la autoevaluación. Ejecutar sigue mostrando los errores.
- El bloque typescript de un apartado prevalece sobre los valores generales. El destino admite ES2018 a ES2024. Se recomienda mantener strict y noEmitOnError activados.

## Archivos virtuales

La primera parte de la pestaña es codigo.ts. Se admiten hasta nueve módulos adicionales de la misma carpeta mediante separadores al inicio de línea. Usa rutas relativas sin extensión. Sin npm, carpetas ni importaciones remotas.

```ts
import { iva } from "./precios";
console.log(iva(100));
// @filename: precios.ts
export function iva(base: number): number { return base * 0.21; }
```

Se conserva el límite de 10 000 caracteres para toda la pestaña. Las líneas de diagnóstico se cuentan desde el inicio del editor. Los errores del navegador se refieren al JavaScript generado.

## Evaluación

Consulta el bloque comprobacion del ejemplo. En un programa sin módulos comprueba compilación, interfaz, campos obligatorios, firma explícita de una declaración function y ausencia de any explícito y comentarios de supresión habituales. Cada caso añade un punto. Los tipos se comparan por escritura exacta, por lo que firmas equivalentes pueden requerir revisión. Los casos se ejecutan en el iframe después del programa. Los resultados son públicos y orientativos. No se envían como calificación oficial.

En la entrega simple la respuesta modificada se identifica como ts. Los borradores y los apartados empaquetados mantienen la clave interna js con el original TypeScript. La definición de apartado lleva language igual a ts. Al corregir, consulta archivos del config y recupera el original. Nunca se entrega el JavaScript generado. Si no hay cambios se conserva el comportamiento habitual de Base4.

## Dependencias y prueba

El worker carga bajo demanda TypeScript 5.9.3, las declaraciones estándar y la traducción española desde cdn.jsdelivr.net. La red del centro debe permitir ese dominio. El código fuente no se incorpora a esas solicitudes. La primera ejecución requiere descargar el compilador. Si la carga falla, revisa la conectividad y vuelve a ejecutar.

Con Node 20 o posterior, desde la raíz, ejecuta `node base4/scripts/probar-typescript.mjs`. Esta prueba usa ejemplos sintéticos. Para la comprobación manual abre la actividad, corrige el código, prueba una pausa y recuperación, y verifica el justificante en un entorno de ensayo. Comprueba también un ejercicio JavaScript existente.
