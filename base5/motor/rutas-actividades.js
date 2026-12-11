/* Las actividades trasladadas conservan el identificador de entregas.
   El config.json de la ruta anterior se conserva para el receptor de Apps Script;
   sus valores de entregas y restringirHorario deben coincidir con la ruta actual. */
(() => {
  'use strict';
  const moved = new Map([
    ['diw/02-05a-checkpoint-tarjeta-producto', 'diw/02-05-checkpoint-tarjeta-producto'],
    ['diw/02-05b-checkpoint-tarjeta-editorial', 'diw/02-06-checkpoint-tarjeta-editorial'],
    ['diw/02-05c-checkpoint-cabecera-indice-anclas', 'diw/02-07-checkpoint-cabecera-indice-anclas'],
    ['diw/02-05d-checkpoint-misterio-z-index', 'diw/02-08-checkpoint-misterio-z-index'],
    ['diw/02-05e-checkpoint-modal-tooltip', 'diw/02-09-checkpoint-modal-tooltip']
  ].flatMap(([identity, key]) => {
    const route = Object.freeze({ key, identity });
    return [[identity, route], [key, route]];
  }));

  window.LabActivityRoutes = {
    resolve: key => moved.get(key) || { key, identity: key }
  };
})();
