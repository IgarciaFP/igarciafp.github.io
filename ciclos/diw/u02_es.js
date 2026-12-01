/* DIW · UD02 · comportamiento propio de la unidad.
   La barra, el tema, los contenidos, el buscador y el código los gestiona /assets/apuntes.js.
   Este script se ejecuta antes (al final del body) y prepara las tarjetas de la unidad:
   - ampliaciones, referencias y curiosidades quedan en el texto (plegadas si son largas);
   - actividades, laboratorios, checkpoints, proyectos, tablas y shorthands se abren en ventana. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');

  // ------------------------------------------------------------ Contenido básico / ampliado
  // «Básico» oculta las fichas de consulta y las ampliaciones (ruta esencial).
  const ROUTE_KEY = 'diw-u02-solo-esencial';
  const routeButtons = [...document.querySelectorAll('.tb-seg[aria-label="Contenido"] button')];
  function applyRoute(basic) {
    document.documentElement.classList.toggle('solo-esencial', basic);
    routeButtons[0]?.setAttribute('aria-pressed', String(basic));
    routeButtons[1]?.setAttribute('aria-pressed', String(!basic));
  }
  let basic = true;
  try { basic = localStorage.getItem(ROUTE_KEY) !== '0'; } catch (error) { /* sin almacenamiento */ }
  applyRoute(basic);
  routeButtons.forEach((button, position) => button.addEventListener('click', () => {
    applyRoute(position === 0);
    try { localStorage.setItem(ROUTE_KEY, position === 0 ? '1' : '0'); } catch (error) { /* sin almacenamiento */ }
  }));

  // ------------------------------------------------------------ Idioma
  const english = document.querySelector('.tb-seg[aria-label="Idioma"] button:nth-child(2)');
  english?.addEventListener('click', () => { location.href = 'u02_en.html'; });

  // ------------------------------------------------------------ Tarjetas
  const icons = {
    checkpoint: 'M5 21V4 M5 4h12l-2.5 4L17 12H5',
    project: 'M5 21V4 M5 4h12l-2.5 4L17 12H5',
    lab: 'M9 3h6 M10 3v6L4 19a1.3 1.3 0 0 0 1.1 2h13.8a1.3 1.3 0 0 0 1.1-2L14 9V3 M7 15h10',
    table: 'M3 4h18v16H3z M3 9h18 M3 14h18 M10 9v11',
    activity: 'M4 16.5 15.8 4.7l3.5 3.5L7.5 20 3 21z M13.5 7l3.5 3.5',
    curiosity: 'M9 17c0-2.5-3-3.4-3-7a6 6 0 0 1 12 0c0 3.6-3 4.5-3 7z M9 20h6 M11 22h2',
    expansion: 'M12 6C9 4 6 3.8 3 4.8v14c3-1 6-.8 9 1.2 3-2 6-2.2 9-1.2v-14c-3-1-6-.8-9 1.2z M12 6v14'
  };
  const expansionSelector = ':is(.extension-card,.expansion-card):not([id^="laboratorio-"],.activity-callout,.curiosity-card)';
  const isLabCard = card => card.matches('.box-lab,[id^="laboratorio-"]') ||
    card.querySelector(':scope > .card-label')?.textContent.trim().startsWith('Laboratorio');
  function kindOf(card) {
    if (card.matches('.modal-table')) return 'table';
    if (card.matches('.project-step, .project-card')) return 'project';
    if (card.matches('.activity-callout')) return 'activity';
    if (card.matches('.checkpoint-card')) return 'checkpoint';
    if (isLabCard(card)) return 'lab';
    if (card.matches('.curiosity-card')) return 'curiosity';
    if (card.matches('.objectives-box, .key-note')) return 'key';
    return 'expansion';
  }
  function skin(card, kind) {
    card.classList.add('card');
    card.dataset.kind = kind;
  }
  // Número aproximado de líneas de texto de una tarjeta abierta.
  const estimateLines = (card, title) => {
    let lines = 0;
    for (const node of card.querySelectorAll('p:not(.card-label), li, pre, tr, figure, iframe, h5, h6')) {
      if (node === title || node.closest('figure, pre') && node.parentElement.closest('figure, pre') !== null && !node.matches('figure, pre')) continue;
      if (node.matches('pre')) lines += node.textContent.trim().split('\n').length;
      else if (node.matches('tr, h5, h6')) lines += 1;
      else if (node.matches('figure, iframe')) lines += 6;
      else if (!node.querySelector('li, p')) lines += Math.max(1, Math.ceil(node.textContent.trim().length / 110));
    }
    return lines;
  };

  if (typeof HTMLDialogElement === 'function') {
    for (const details of document.querySelectorAll('details.table-disclosure')) {
      const wrap = details.querySelector(':scope > .table-wrap');
      if (details.dataset.nivel) wrap.dataset.nivel = details.dataset.nivel;
      details.replaceWith(wrap);
      if (!wrap.closest(expansionSelector + ', .curiosity-card')) wrap.classList.add('modal-table');
    }
    const cards = document.querySelectorAll('main :is(.extension-card,.resource-card,.didactic-note,.box-lab,.objectives-box,.project-card,.modal-table)');
    for (const card of cards) {
      const kind = kindOf(card);
      if (card.hasAttribute('data-display-inline')) { skin(card, kind); continue; }
      // Ampliaciones, referencias y curiosidades van en el tema, sin ventana.
      // Si superan cinco líneas quedan plegadas: su título las despliega.
      if (!card.parentElement.closest('.expansion-dialog, .inline-card') && !isLabCard(card) &&
          (card.matches('.curiosity-card') || (card.matches(expansionSelector) && !card.matches('.shorthand-card')))) {
        card.classList.add('inline-card');
        skin(card, kind);
        for (const details of card.querySelectorAll('details.full-reference')) {
          details.querySelector(':scope > summary')?.remove();
          details.replaceWith(...details.childNodes);
        }
        let disclosure = card.querySelector(':scope > details.card-disclosure');
        const title = disclosure?.querySelector(':scope > summary > :is(h3,h4,h5,h6)') || card.querySelector(':scope > :is(h3,h4,h5,h6)');
        if (estimateLines(card, title) > 5) {
          if (!disclosure && title) {
            disclosure = document.createElement('details');
            disclosure.className = 'card-disclosure';
            const summary = document.createElement('summary');
            const rest = [...card.childNodes].filter(node => node !== title && !node.matches?.('.card-label'));
            title.before(disclosure);
            summary.append(title);
            disclosure.append(summary, ...rest);
          }
          const summary = disclosure?.querySelector(':scope > summary');
          if (summary) {
            summary.insertAdjacentHTML('afterbegin', '<svg class="disclosure-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 2 21 12 5 22Z"/></svg>');
            card.classList.add('inline-card--collapsible');
          }
        } else if (disclosure) {
          const summary = disclosure.querySelector(':scope > summary');
          summary.replaceWith(...summary.childNodes);
          disclosure.replaceWith(...disclosure.childNodes);
        }
        continue;
      }
      const disclosure = card.querySelector(':scope > details.card-disclosure');
      if (disclosure) {
        const summary = disclosure.querySelector(':scope > summary');
        summary.replaceWith(...summary.childNodes);
        disclosure.replaceWith(...disclosure.childNodes);
      }
      if (card.parentElement.closest('.expansion-dialog, .inline-card')) { skin(card, kind); continue; }
      const title = card.matches('.modal-table') ? card.querySelector('caption') : card.querySelector('.resource-title,h3,h4,h5,h6');
      const label = title?.textContent.trim() || card.querySelector('[class*=title]')?.textContent.trim() || card.getAttribute('aria-label');
      if (!label) continue;
      skin(card, kind);
      // Botón con el icono y el color del tipo de tarjeta.
      const launch = document.createElement('button');
      launch.type = 'button';
      launch.className = 'card-launch';
      launch.dataset.kind = kind;
      launch.setAttribute('aria-haspopup', 'dialog');
      if (card.dataset.nivel) launch.dataset.nivel = card.dataset.nivel;
      launch.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${icons[kind] || icons.expansion}"/></svg>`;
      const text = document.createElement('span');
      text.textContent = label;
      launch.append(text);
      // Ventana con cabecera común: título y Cerrar.
      const dialog = document.createElement('dialog');
      dialog.className = kind === 'expansion' ? 'card-dialog expansion-dialog' : 'card-dialog';
      dialog.setAttribute('aria-label', label);
      dialog.innerHTML = '<div class="dialog-panel"><header class="dialog-header"><h2 class="dialog-title"></h2><div class="dialog-actions"><button type="button" class="dialog-btn">Cerrar</button></div></header></div>';
      dialog.querySelector('.dialog-title').textContent = label;
      if (title && title.parentElement === card && !card.matches('.modal-table')) title.classList.add('card-title');
      const reference = card.matches('.modal-table') && card.querySelector(':scope > p > a.resource-link-btn[href^="https://developer.mozilla.org/"]');
      if (reference) {
        const paragraph = reference.parentElement;
        dialog.querySelector('.dialog-actions').prepend(reference);
        paragraph.remove();
      }
      card.before(launch, dialog);
      dialog.querySelector('.dialog-panel').append(card);
      launch.addEventListener('click', () => {
        dialog.showModal();
        dialog.scrollTo(0, 0);
        // Los laboratorios miden la caja: se recalculan ya visibles.
        const control = card.querySelector('input, select');
        control?.dispatchEvent(new Event('input', { bubbles: true }));
        control?.dispatchEvent(new Event('change', { bubbles: true }));
      });
      dialog.querySelector('.dialog-btn:last-child').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    }
  }

  // ------------------------------------------------------------ Enlaces a contenido en ventanas
  function reveal(target) {
    if (!target) return;
    if (target.closest('.inline-card.extension-card:not(.resource-card)') &&
        document.documentElement.classList.contains('solo-esencial')) routeButtons[1]?.click();
    for (let node = target; node; node = node.parentElement) {
      if (node.matches('dialog') && !node.open) node.showModal();
      if (node.matches('details')) node.open = true;
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.getAttribute('href').length < 2) return;
    const target = document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)));
    const dialog = target?.closest('dialog');
    if (!dialog || dialog.open) return;
    event.preventDefault();
    reveal(target);
    target.scrollIntoView({ block: 'start' });
  });
  function revealFragment() {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    document.querySelectorAll('dialog[open]').forEach(dialog => { if (!dialog.contains(target)) dialog.close(); });
    reveal(target);
    target.scrollIntoView();
  }
  addEventListener('hashchange', revealFragment);
  addEventListener('load', revealFragment);

  // ------------------------------------------------------------ Demo de flexbox
  const fd = document.querySelector('#flex-direction');
  if (fd) {
    const fj = document.querySelector('#flex-justify'), fs = document.querySelector('#flex-stage');
    const flexUpdate = () => {
      fs.style.flexDirection = fd.value;
      fs.style.justifyContent = fj.value;
      document.querySelector('#flex-output').textContent = `flex-direction: ${fd.value}; justify-content: ${fj.value};`;
    };
    fd.addEventListener('change', flexUpdate);
    fj.addEventListener('change', flexUpdate);
  }
})();
