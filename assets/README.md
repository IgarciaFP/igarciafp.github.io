# Base común de los apuntes

Todas las unidades comparten tres archivos:

```html
<link rel="stylesheet" href="/assets/apuntes.css">
<script>try { if (localStorage.getItem('apuntes-tema') === 'dark') document.documentElement.dataset.theme = 'dark'; } catch (error) {}</script>
<script src="/assets/prism.min.js" defer></script>
<script src="/assets/apuntes.js" defer></script>
```

El aspecto se cambia en las variables de `:root` (tema claro) y de `html[data-theme="dark"]` (tema oscuro «gold») al principio de `apuntes.css`.

## Tarjetas

```html
<div class="card" data-kind="TIPO" data-label="ETIQUETA">
  <p class="card-title">Título</p>
  …
</div>
```

| `data-kind`  | Uso                          |
|--------------|------------------------------|
| `key`        | Nota clave o aviso de estudio |
| `practice`   | Predice la salida            |
| `activity`   | Actividad (añade `data-optional` si es voluntaria) |
| `project`    | Proyecto o hito              |
| `lab`        | Laboratorio                  |
| `checkpoint` | Checkpoint                   |
| `expansion`  | Ampliación                   |
| `curiosity`  | Curiosidad                   |
| `check`      | Autoevaluación y repaso      |
| `table`      | Tabla en ventana             |

Atributos opcionales:

- `data-launch`: la tarjeta se recoge en un botón con el color e icono de su tipo y se abre en una ventana.
- `data-meta="Texto"`: texto breve a la derecha del botón (por ejemplo, «Voluntaria»).
- `data-nivel="consulta"`: botón gris de material de consulta.
- `data-collapsible`: el título despliega el resto de la tarjeta.

## Botones

- `.btn` o `.resource-link-btn`: botón de cristal con resplandor.
- `.resource-links`: fila de botones.
- Los bloques `pre > code.language-js|html|css|json` se colorean y reciben el botón de ampliar con copia.
