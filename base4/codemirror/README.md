# Editor de Base4

El navegador carga CodeMirror 6 desde el propio sitio. Para regenerarlo desde esta carpeta, ejecuta `npm ci` y `npm run build`. Las licencias se incluyen en `../motor/vendor/CODEMIRROR-NOTICES.txt`.

HTML, CSS y JavaScript mantienen historiales separados. TXT conserva su campo original. La barra ofrece rehacer, buscar y reemplazar, ir a línea, comentar, ajustar sangría, plegar, desplegar, ajustar líneas y cambiar tema. Tab indenta y Mayús + Tab reduce la sangría. Pulsa Esc y después Tab para salir del editor.

Los campos originales siguen alimentando la vista previa, los borradores y las entregas. El adaptador consulta el permiso de edición y el límite de caracteres antes de aceptar cambios. Al recuperar, reiniciar o cambiar de apartado se reconstruye el historial. No se activa el autocompletado. Si el navegador no carga el paquete, se mantiene el editor nativo con coloreado de respaldo.
