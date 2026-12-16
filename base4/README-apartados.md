# Actividades, apartados y herramientas

Cada actividad del laboratorio admite de 1 a 20 apartados. Comparten identificación, reloj e intento y se entregan juntos. Cada apartado conserva sus respuestas.

| Tipo | Actividad | Archivos junto a `enunciado.html` |
|---|---|---|
| `webcode` | Programar y probar el resultado | `codigo.html`, `codigo.css` y `codigo.js` según se necesiten |
| `qa` | Responder por escrito o completar huecos | `preguntas.json` con las preguntas |
| `test` | Elegir una alternativa | `preguntas.json` con cuatro opciones distintas por pregunta |
| [`emparejar`](#emparejar) | Asociar etiquetas a tarjetas | `preguntas.json` con 2 a 50 parejas e imágenes locales opcionales |
| [`clasificar`](#clasificar) | Agrupar tarjetas | `preguntas.json` con una categoría por tarjeta |
| [`ordenar`](#ordenar) | Reconstruir una secuencia | `preguntas.json` con los pasos en el orden correcto |

Para un solo apartado, indica `tipo` en la raíz de `config.json` y coloca sus archivos junto a él. Para combinar o repetir tipos, define `apartados` y crea una carpeta por identificador. El formulario de [entrega de documentos](README.md#entrega-de-documentos-con-entregahtml) se configura por separado.

La configuración y los contenidos se guardan dentro de `actividades/MODULO/ACTIVIDAD/`. No hay que modificar el motor para añadir actividades.

## Una actividad existente sigue funcionando

Si `config.json` no contiene `apartados` ni `tipo`, se interpreta como un único apartado `webcode`. Se siguen leyendo `enunciado.html` y los archivos `codigo.html`, `codigo.css` y `codigo.js` de la carpeta principal. Se mantiene el formato anterior de las entregas.

`webcode` conserva los tres paneles actuales: instrucciones, editor y resultado. Las pestañas de código y las notas TXT son independientes para cada apartado.

En `webcode`, **Restaurar** abre un panel flotante. La chincheta lo devuelve a su posición original y **Minimizar** lo lleva a la barra inferior. La consola permanece dentro de Resultado.

## Cifrado opcional por actividad

El cifrado está **desactivado por defecto**. Omitir `cifrado` o escribir `"cifrado": false` conserva la carga y el acceso habituales. No es una opción global ni cambia otras actividades.

Para preparar una actividad cifrada, añade `"cifrado": true` al `config.json` de su copia local de autor y ejecuta:

```powershell
node base4/scripts/cifrar-actividad.mjs "ruta/copia-local" "ruta/paquete-publicable"
```

El destino debe ser una carpeta nueva, separada del origen. El script usa el dominio de `base4/contenido/config.json`; también admite indicarlo como tercer argumento, y debe coincidir con el configurado en el sitio donde se publique. Publica solo el contenido de la carpeta resultante dentro de `base4/actividades/MODULO/ACTIVIDAD/`. Mantén la copia de autor fuera del repositorio público. Activar la opción exige generar y publicar el paquete; cambiar solo el JSON no cifra los archivos que ya estén publicados.

El paquete contiene un `config.json` público con el descriptor generado:

```json
"cifrado": {
  "archivo": "contenido.cifrado.json",
  "modo": "email-domain",
  "dominio": "g.educaand.es"
}
```

Los enunciados, preguntas, traducciones y JavaScript de partida quedan en el paquete AES-GCM. Las rúbricas y los archivos proporcionados `codigo.html` y `codigo.css` permanecen públicos; por ello, **en los exámenes no se debe incluir nunca `rubrica.json` ni `rubrica-en.json`** (y debe dejarse `"rubrica": false` en `herramientas`). La lista opcional `usuariosPermitidos` limita los correos admitidos; si se omite, se acepta cualquier correo del dominio configurado.

El alumno escribe el correo una sola vez en el acceso original de base4. El contenido se prepara en segundo plano y el botón habitual Empezar se habilita al terminar; el intento y el reloj comienzan al pulsarlo. No se añade otra pantalla ni se autentica la cuenta. El dominio es público: este mecanismo oculta los enunciados del repositorio, pero no constituye una clave secreta ni acredita la titularidad del correo.

## Combinar varios apartados

La lista `apartados` determina el orden. Cada `id` coincide con el nombre de una subcarpeta y debe ser único: minúsculas, números y guiones, sin espacios. Si se omite `tipo`, se utiliza `webcode`.

```json
{
  "title": "01-01-Tarjeta de presentación",
  "version": "2",
  "duracion": 20,
  "entregas": 1,
  "unidad": 1,
  "apartados": [
    {"id": "tarjeta", "titulo": "Diseña tu tarjeta", "tipo": "webcode", "archivos": ["html", "css", "js"]},
    {"id": "explicacion", "titulo": "Explica tus decisiones", "tipo": "qa"},
    {"id": "comprobacion", "titulo": "Comprueba tus conocimientos", "tipo": "test"},
    {"id": "componentes", "titulo": "Identifica los componentes", "tipo": "emparejar"}
  ]
}
```

```text
01-01-tarjeta-de-presentacion/
├── config.json
└── apartados/
    ├── tarjeta/
    │   ├── enunciado.html
    │   ├── codigo.html
    │   ├── codigo.css
    │   └── codigo.js
    ├── explicacion/
    │   ├── enunciado.html
    │   └── preguntas.json
    ├── comprobacion/
    │   ├── enunciado.html
    │   └── preguntas.json
    └── componentes/
        ├── enunciado.html
        └── preguntas.json
```

Con `apartados` definido, el motor lee el contenido de esas subcarpetas. Los archivos antiguos que permanezcan en la raíz no se utilizan para mostrar los apartados. Conviene declarar `archivos` en los apartados `webcode`: así el navegador no solicita ficheros inexistentes. Si falta HTML de partida, se utiliza `contenido/esqueleto.html`.

Para una actividad sencilla de preguntas o parejas, puedes escribir `"tipo": "qa"`, `"tipo": "test"`, `"tipo": "emparejar"`, `"tipo": "clasificar"` u `"tipo": "ordenar"` directamente en `config.json`, sin `apartados`. En ese caso, `enunciado.html` y `preguntas.json` van en la carpeta principal.

## QA: respuestas abiertas

El nombre visible es **QA** y su identificador es `qa`. `preguntas.json` contiene una lista. Cada pregunta tiene un `id` estable y un `enunciado` en texto plano; el alumno responde en un área de texto.

```json
[
  {"id": "legibilidad", "enunciado": "¿Qué decisión de tu diseño facilita la lectura y qué efecto produce?"},
  {"id": "movil", "enunciado": "¿Qué comprobarías en una pantalla estrecha?"}
]
```

Los identificadores permiten recuperar la respuesta de cada pregunta aunque se cambie de apartado. No los reutilices para preguntas diferentes en una actividad que ya está en uso: crea una nueva versión de la actividad.

## Test: cuatro alternativas

Para crear un cuestionario con opciones de respuesta, usa el tipo `test`. Base4 baraja las preguntas de cada apartado y las cuatro opciones de cada pregunta al iniciar cada intento, también cuando el alumno repite. La presentación se mantiene al navegar, cambiar de idioma o reanudar el intento. Asigna un ID estable a cada pregunta y conserva la correspondencia de las opciones entre idiomas. Redacta las alternativas de forma independiente de su posición (evita, por ejemplo, «a y c son correctas»).

Cada pregunta tiene exactamente cuatro alternativas distintas y admite una única selección. Se puede cambiar de opción o usar el control de borrado para dejarla sin responder.

```json
[
  {
    "id": "espacio",
    "enunciado": "¿Qué propiedad CSS controla el espacio interior entre el contenido y el borde?",
    "opciones": ["margin", "padding", "color", "font-family"]
  }
]
```

En QA y Test, escribe las instrucciones generales en `enunciado.html`. La entrega registra las respuestas para revisión docente. Mantén las soluciones fuera del JSON del alumno.

## Emparejar

El alumno relaciona cada tarjeta con una etiqueta. Puede arrastrarla al hueco o pulsar primero la etiqueta y luego el hueco. Al pulsar una respuesta colocada, la devuelve al banco de etiquetas. Al arrastrarla a un hueco ocupado, intercambia las respuestas. Base4 baraja las etiquetas en cada intento.

### Ejemplo de un solo apartado

Crea estos tres archivos dentro de la carpeta de la actividad.

**`config.json`**

```json
{
  "title": "Componentes de una interfaz web",
  "version": "1",
  "unidad": 3,
  "duracion": 30,
  "entregas": 2,
  "guardar": true,
  "tipo": "emparejar"
}
```

**`enunciado.html`**

```html
<p>Asocia cada descripción con el componente correspondiente. Arrastra la etiqueta
o pulsa la etiqueta y después el hueco. Pulsa Comprobar para revisar tus respuestas.</p>
```

**`preguntas.json`**

```json
[
  {"id": "ruta", "enunciado": "Muestra la ruta desde el inicio hasta la página actual.", "pareja": "Breadcrumbs", "comprobar": true},
  {"id": "buscar", "enunciado": "Permite introducir términos para localizar contenido.", "pareja": "Search bar", "comprobar": true},
  {"id": "paginas", "enunciado": "Permite pasar de una página de resultados a otra.", "pareja": "Pagination", "comprobar": true}
]
```

### Reglas de cada apartado

- Incluye entre 2 y 50 parejas. Usa un `id` estable y único de 1 a 40 caracteres. Se admiten letras minúsculas sin acentos, números y guiones. Empieza por una letra o un número.
- Escribe la descripción en `enunciado` (hasta 2.000 caracteres) y la etiqueta correcta en `pareja` (hasta 200). Cada etiqueta debe ser única dentro del apartado.
- Para ilustrar una tarjeta, añade por ejemplo `"imagen": "ui-1.svg"` y guarda la imagen junto a `preguntas.json`. Se admiten SVG, PNG, JPG, JPEG y WebP. Usa un nombre de archivo sin ruta, con letras sin acentos, números, guiones o guiones bajos.
- **Comprobar** aparece solo si todas las parejas incluyen `"comprobar": true`. El botón muestra el recuento de aciertos y colorea las respuestas. El alumno puede seguir modificándolas hasta entregar.
- Al entregar se guarda la etiqueta elegida para cada `id`. La solución viaja al navegador en `pareja`, incluso si ocultas **Comprobar**. Usa este formato para practicar cuando el alumnado pueda conocer las soluciones.

### Ejemplo con varios apartados

[Componentes de una interfaz web · DIW, unidad 3](https://igarciafp.github.io/base4/?a=diw/03-02-emparejar-componentes) combina cuatro apartados de emparejamiento en 30 minutos. Consulta su [configuración](actividades/diw/03-02-emparejar-componentes/config.json) y las [tarjetas con imágenes del primer apartado](actividades/diw/03-02-emparejar-componentes/apartados/buscar/preguntas.json). Cada apartado tiene su propio banco de etiquetas.

## Clasificar

Usa `"tipo": "clasificar"`. Cada tarjeta se guarda por su ID con la categoría elegida. Repite el nombre exacto de la categoría en las tarjetas del mismo grupo. Define al menos dos categorías de hasta 100 caracteres cada una.

```json
[
  {"id":"editor","enunciado":"Editor de fotos","categoria":"Aplicación","comprobar":true},
  {"id":"driver","enunciado":"Controlador de audio","categoria":"Sistema","comprobar":true},
  {"id":"navegador","enunciado":"Navegador web","categoria":"Aplicación","comprobar":true}
]
```

Arrastra una tarjeta al grupo o selecciona la tarjeta y pulsa el nombre del grupo. Para cambiarla, arrástrala a otro grupo o púlsala para devolverla al banco.

## Ordenar

Usa `"tipo": "ordenar"`. Escribe los pasos de `preguntas.json` en la secuencia correcta. Cada ID identifica una posición y su respuesta es el texto que el alumno coloca en ella. Elige procesos que tengan un orden inequívoco.

```json
[
  {"id":"inicio","enunciado":"El usuario solicita abrir el archivo.","comprobar":true},
  {"id":"lectura","enunciado":"El sistema lee los datos solicitados.","comprobar":true},
  {"id":"fin","enunciado":"El editor muestra el contenido leído.","comprobar":true}
]
```

El alumno arrastra las tarjetas barajadas a los pasos numerados. También puede pulsar una tarjeta y luego el hueco, intercambiar dos tarjetas arrastrando una sobre otra o pulsar una colocada para devolverla.

### Reglas comunes de Clasificar y Ordenar

- Incluye `enunciado.html` y de 2 a 50 tarjetas en `preguntas.json`. Usa ID estables y textos distintos de hasta 300 caracteres.
- El orden inicial de las tarjetas depende del intento. Con teclado, usa Tab para recorrer los botones y Espacio o Intro para activarlos.
- Activa `"comprobar": true` en todas las tarjetas del apartado para mostrar **Comprobar**. La solución está en el navegador aunque ocultes el botón.
- [Ejemplo de SSII](actividades/ssii/03-01-sistemas-operativos/config.json) con cuatro retos sobre los apartados 3.1 y 3.2.

## Herramientas por actividad

### Rúbrica opcional

> **IMPORTANTE — Exámenes:** en los **exámenes** no se debe incluir **nunca** la rúbrica (`rubrica.json` ni `rubrica-en.json`) y se debe mantener `"herramientas": { "rubrica": false }`. Los archivos de rúbrica permanecen públicos y visibles durante la prueba (también en actividades cifradas), por lo que incluirla en un examen puede exponer soluciones, criterios detallados o pistas al alumnado.

Si la carpeta de la actividad (prácticas o ejercicios, nunca exámenes) contiene `rubrica.json`, aparece el icono «Rúbrica de la actividad» en la barra de herramientas. Se consulta dentro del laboratorio y no modifica las respuestas. Si el archivo no existe, el icono no aparece. Para ocultarlo expresamente, usa `"herramientas": {"rubrica": false}`.

El JSON contiene `titulo` y una lista `criterios`. Cada criterio tiene `titulo`, `puntos` (máximo) y `niveles`, con pares `puntos` y `descripcion`. Los niveles deben incluir cero y la puntuación máxima, sin puntuaciones repetidas ni superiores al máximo. La puntuación total se calcula sumando los máximos de los criterios. La rúbrica sirve para consulta y valoración del profesor; no realiza autocorrección. Hay un ejemplo completo en `actividades/dwec/02-02-mover-cuadrado-con-teclado/rubrica.json`.

Todas las herramientas están activadas por defecto. Solo hay que declarar las que se quieren desactivar:

```json
{
  "herramientas": {
    "colorPicker": true,
    "calculadora": true,
    "binarioDecimal": true,
    "hexadecimalDecimal": true,
    "traductor": false,
    "apuntes": true,
    "atajosTeclado": true
  },
  "unidad": 1
}
```

`herramientas` es una propiedad del mismo `config.json`; no sustituye el título, la versión ni los apartados. Cada valor debe ser `true` o `false`.

`atajosTeclado` permite los atajos de selección y Ctrl/Cmd+A, C, V y X, también dentro de la vista previa. Está activo si se omite; usa `false` para bloquearlos durante la práctica. Es una opción del profesor, sin botón para que el alumno cambie la restricción.

Los paneles se abren dentro del laboratorio. El selector de color utiliza deslizadores RGB y un campo HEX para evitar ventanas del sistema que puedan sacar al alumno de pantalla completa. La calculadora admite paréntesis, las cuatro operaciones y `%` como resto. Los conversores aceptan enteros no negativos y conservan la precisión con números grandes.

El traductor ofrece español e inglés mediante MyMemory. Solo envía el texto escrito en su panel cuando se pulsa Traducir, con un máximo de 500 bytes UTF-8 por consulta. Depende de conexión y de los límites del servicio; los fallos se muestran en el panel y no afectan a las respuestas. Referencia técnica: https://mymemory.translated.net/doc/spec.php.

Los apuntes se leen de `/ciclos/MODULO/uNN_es.html`. Si no se indica `unidad`, se toman las dos primeras cifras de la carpeta de actividad (`02-01-ejemplo` corresponde a la unidad 2). Si el nombre no identifica una unidad, hay que declararla. Se muestran como contenido de lectura dentro del panel, sin ejecutar los scripts de la página original.

## Red autorizada a nivel de aplicación

La lista de IP está en `contenido/redes.json`, no en cada actividad. Se comparan los dos primeros octetos: `88.26`, `45.86` y `185.197`. Se han retirado `redes` y `restringirIPs` de las actividades. No hay modo permisivo ni excepción por clave del profesor. Si la IP no está autorizada o no se puede verificar, no se carga la actividad. Consulta `servidor/README.md` para la activación del controlador en el servidor compartido.

## Guardado, entrega y revisión

### Pérdida de foco: comportamiento predeterminado

Cada pérdida de foco, visibilidad o pantalla completa abre un margen de 3 segundos para regresar. Al agotarse, el mismo aviso muestra un campo de contraseña. El profesor introduce la clave diaria y pulsa Desbloquear para reanudar el intento en pantalla completa. El reloj de la actividad sigue en marcha durante el bloqueo y al finalizar su duración se entrega el trabajo.

El margen se renueva en cada incidencia. Esta política se aplica también a las actividades cifradas y a las que conservan ajustes antiguos de penalización.

### Comprobación de JavaScript al ejecutar

El botón Ejecutar analiza el JavaScript con ESLint antes de enviarlo a la vista previa. Comprueba la sintaxis y las reglas `no-constant-condition` y `no-unmodified-loop-condition`, restringidas a bucles sin una salida identificable; añade la comprobación de `for (;;)` sin salida. Admite salidas válidas mediante `break`, `return` y excepciones no capturadas dentro del bucle. No corrige ni modifica las respuestas, y no aplica reglas de formato ni de estilo.

También comprueba los scripts y manejadores escritos en HTML. El análisis ocurre en un Worker con un límite de tiempo; nunca ejecuta el código del alumno. Los avisos aparecen en la consola de base4, en español o inglés, sin ventanas nativas. Si no se puede completar la comprobación, el código no se ejecuta. ESLint 10.16.0 está alojado con los archivos del sitio y no envía respuestas a servicios externos. El análisis estático no garantiza detectar todos los bucles infinitos.

### Continuidad y entrega

Cambiar de apartado conserva el código, las respuestas abiertas, las alternativas seleccionadas y las etiquetas colocadas. El guardado y la entrega incluyen todos los apartados, también las preguntas sin responder. El tiempo es común y no se reinicia al navegar. Las actividades con apartados usan un espacio de guardado propio de `base4` para no interpretar los borradores antiguos como respuestas nuevas.

El botón de la barra muestra Siguiente mientras quedan apartados y avanza conservando las respuestas. En el último apartado muestra Entregar. Una actividad de un solo apartado muestra Entregar directamente.

Al pulsar Entregar, la confirmación muestra un aviso rojo si hay preguntas QA vacías, preguntas Test sin selección, tarjetas pendientes en Emparejar, Clasificar u Ordenar o apartados webcode sin cambios en HTML, CSS o JavaScript. Las notas TXT no cuentan como cambios de código. Este aviso detecta trabajo pendiente, no comprueba si la solución es correcta; permite cancelar y revisar o entregar igualmente.

Para revisar estos archivos utiliza **`base4/profesor.html`**. El visor muestra una navegación por apartados: código y resultado para `webcode`, respuestas escritas para QA y alternativa elegida para Test. Para los tableros, consulta los [criterios de revisión](correccion/formatos-revision.md#tableros).

Al corregir se genera y verifica una solución de referencia antes de evaluar al alumnado. Se publica como `solucion.json` dentro de la actividad, con copias por revisión y versión. Es JSON sin contraseña, también en actividades cifradas. Los dos prompts de corrección indican el procedimiento y [los formatos de revisión](correccion/formatos-revision.md) definen sus campos.

`profesor.html` y `revisor.html` muestran esa solución junto a la respuesta del alumno cuando corresponde a la misma actividad y versión. Las correcciones nuevas guardan el desglose por pregunta o criterio en la columna privada **Análisis de la nota**. El enlace individual lleva una copia de ese análisis junto a la entrega, sin modificar el informe original ni añadir columnas públicas. Las entregas antiguas siguen abriéndose sin análisis. Las notas manuales del profesor conservan su prioridad y no se recalifican entregas anteriores.

Cuando `guardar` es `true`, Pausar descarga `entrega.txt` y conserva el borrador local. En el login aparece Recuperar solo si no hay borrador correspondiente al correo introducido. La recuperación desde archivo conserva respuestas, tiempo consumido, intento y margen de regreso. Una entrega finalizada no permite continuar el editor.

El transporte mantiene el protocolo del receptor actual: el estado se serializa en fragmentos `apartados-01`, `apartados-02`, etc., de hasta 9000 caracteres. El visor los recompone antes de mostrar las respuestas. Se admiten hasta 20 apartados, 50 preguntas por apartado, 10 000 caracteres por respuesta o archivo de código y 90 000 caracteres serializados para el conjunto del estado. Si se supera el límite, se conserva el último estado válido y se avisa; no se recorta la respuesta silenciosamente.

El control de red de base4 utiliza la ruta propia `/base4/` del Worker compartido y comprueba la IP únicamente al iniciar la actividad. La entrega conserva un sello firmado y registra la IP sin volver a restringirla. El receptor de Apps Script se despliega por separado; el enlace de revisión apunta a `base4/profesor.html`, que también puede abrir el TXT descargado.

## Menú contextual y portapapeles

Dentro del laboratorio, el botón derecho abre un menú propio con Copiar y Pegar. Copiar utiliza la selección; Pegar inserta el contenido en el campo editable, respetando su longitud máxima y el estado de la práctica. El resultado webcode comunica estas acciones con la página mediante el token de su vista previa.

Al pulsar Empezar y al pasar de una práctica activa a su finalización se solicita escribir una cadena vacía en el portapapeles. También se intenta al abandonar la página. La API del navegador requiere un contexto seguro y puede denegar permisos; las operaciones asíncronas al cerrar una pestaña pueden cancelarse. Por eso no se garantiza el borrado del portapapeles del sistema: un fallo mientras la página sigue abierta muestra un aviso y no borra las respuestas guardadas.

## Publicar una revisión

Antes de publicar cambios, ejecuta desde la raíz del repositorio:

```sh
node base4/scripts/revision.mjs
```

El script actualiza la fecha real del pie en `Europe/Madrid` y la versión de las URL de estilos y scripts. Así el pie identifica la publicación, no la hora en que el alumno abrió la página, y el navegador vuelve a solicitar los recursos modificados.

Las pruebas puras se ejecutan con Node. Las pruebas del DOM y del arranque completo requieren `jsdom@26`; puede instalarse aparte y localizarse mediante `NODE_PATH`. No es una dependencia del sitio publicado.
