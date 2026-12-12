/* ==========================================================================
   Apuntes · script común
   Se carga con defer, después de /assets/prism.min.js:
     <script src="/assets/prism.min.js" defer></script>
     <script src="/assets/apuntes.js" defer></script>

   Módulos (cada uno se activa solo si la página tiene los elementos):
   1. Tema claro/oscuro         · [data-unit-theme]
   2. Selectores                · .tb-seg
   3. Barra y contenidos        · .topbar, #unit-toc
   4. Tarjetas en ventana       · .card[data-launch], .card[data-collapsible]
   5. Código                    · pre > code[class*="language-"]
   6. Buscador                  · #unit-search-input
   ========================================================================== */
(() => {
    'use strict';

    const THEME_KEY = 'apuntes-tema';
    const root = document.documentElement;
    const container = document.querySelector('.document-container');
    const bar = document.querySelector('.topbar');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

    const english = root.lang.toLowerCase().startsWith('en');
    const label = (es, en) => english ? en : es;
    const languageLinks = bar?.querySelectorAll('.tb-languages a') || [];
    function syncFragment() {
        for (const link of languageLinks) link.hash = location.hash;
    }
    syncFragment();
    addEventListener('hashchange', syncFragment);

    const levels = bar?.querySelector('[data-unit-level="shared"]');
    if (levels) {
        // Agrupa la ampliación marcada con un título hasta el siguiente título del mismo nivel.
        for (const heading of container.querySelectorAll('h3[data-extra-section], h4:has(.badge-ampliacion)')) {
            if (heading.closest('[data-unit-extra]')) continue;
            const group = document.createElement('div');
            group.setAttribute('data-unit-extra', '');
            heading.before(group);
            const level = Number(heading.tagName.slice(1));
            let node = heading;
            while (node) {
                if (node !== heading && /^H[1-6]$/.test(node.tagName) && Number(node.tagName.slice(1)) <= level) break;
                if (level >= 4 && node !== heading && node.matches?.('.card[data-kind="activity"], .card[data-kind="lab"], .card[data-kind="practice"]') && !node.hasAttribute('data-extra') && !node.hasAttribute('data-optional')) break;
                const next = node.nextElementSibling;
                group.append(node);
                node = next;
            }
        }
        const [basic, extended] = levels.querySelectorAll('button');
        const setBasic = value => {
            root.classList.toggle('unit-basic', value);
            basic.setAttribute('aria-pressed', String(value));
            extended.setAttribute('aria-pressed', String(!value));
        };
        basic.addEventListener('click', () => setBasic(true));
        extended.addEventListener('click', () => setBasic(false));
        function revealExtra(hash) {
            if (!hash || !root.classList.contains('unit-basic')) return;
            let id;
            try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
            if (document.getElementById(id)?.closest('[data-unit-extra], [data-kind="expansion"], [data-kind="curiosity"]')) extended.click();
        }
        document.addEventListener('click', event => {
            const link = event.target.closest('a[href^="#"]');
            if (link) revealExtra(link.hash);
        }, true);
        addEventListener('hashchange', () => revealExtra(location.hash));
    }
    const focusTarget = target => {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    };
    const svgIcon = path => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;

    // ------------------------------------------------------------------ 1. Tema
    const themeButtons = [...document.querySelectorAll('[data-unit-theme] button')];
    function applyTheme(theme) {
        if (theme === 'dark') root.dataset.theme = 'dark';
        else delete root.dataset.theme;
        themeButtons[0]?.setAttribute('aria-pressed', String(theme !== 'dark'));
        themeButtons[1]?.setAttribute('aria-pressed', String(theme === 'dark'));
    }
    applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
    themeButtons.forEach((button, position) => button.addEventListener('click', () => {
        const theme = position === 1 ? 'dark' : 'light';
        if ((root.dataset.theme === 'dark') === (theme === 'dark')) return;
        // Fundido entre los dos temas cuando el navegador lo admite.
        if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(() => applyTheme(theme));
        else applyTheme(theme);
        try { localStorage.setItem(THEME_KEY, theme); } catch (error) { /* almacenamiento no disponible */ }
    }));

    // ------------------------------------------------------------------ 2. Selectores
    // La opción activa se marca con una pieza que se desliza entre opciones.
    const segments = [...document.querySelectorAll('.tb-seg:not(.tb-languages)')];
    function placeThumb(segment) {
        const active = segment.querySelector('[aria-pressed="true"]');
        if (!active) return;
        segment.style.setProperty('--thumb-x', `${active.offsetLeft - segment.clientLeft}px`);
        segment.style.setProperty('--thumb-w', `${active.offsetWidth}px`);
    }
    for (const segment of segments) {
        segment.classList.add('has-thumb');
        placeThumb(segment);
        segment.addEventListener('click', event => {
            const button = event.target.closest('button');
            if (!button) return;
            segment.querySelectorAll('button').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
            placeThumb(segment);
        });
        if ('ResizeObserver' in window) new ResizeObserver(() => placeThumb(segment)).observe(segment);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => segments.forEach(segment => segment.classList.add('thumb-ready'))));

    // ------------------------------------------------------------------ 3. Barra y contenidos
    const toc = document.getElementById('unit-toc');
    const tocButton = bar?.querySelector('.tb-toc');
    const searchButton = bar?.querySelector('.tb-lupa');
    const current = bar?.querySelector('.tb-current');
    const form = bar?.querySelector('.tb-search');
    const input = document.getElementById('unit-search-input');

    function setOpen(open) {
        if (!toc || !tocButton) return;
        toc.classList.toggle('is-open', open);
        tocButton.setAttribute('aria-expanded', String(open));
        if (open) {
            setSearchOpen(false);
            toc.querySelector('[aria-current="location"]')?.scrollIntoView({ block: 'center' });
        }
    }
    function setSearchOpen(open) {
        if (!bar || !searchButton) return;
        bar.classList.toggle('search-open', open);
        searchButton.setAttribute('aria-expanded', String(open));
        if (open) {
            setOpen(false);
            input?.focus();
        }
    }

    if (bar && toc && tocButton) {
        tocButton.addEventListener('click', () => setOpen(tocButton.getAttribute('aria-expanded') !== 'true'));
        searchButton?.addEventListener('click', () => setSearchOpen(!bar.classList.contains('search-open')));
        toc.addEventListener('click', event => {
            const link = event.target.closest('a');
            if (!link) return;
            setOpen(false);
            const target = document.getElementById(link.hash.slice(1));
            if (target) focusTarget(target);
        });
        document.addEventListener('click', event => {
            if (toc.classList.contains('is-open') && !toc.contains(event.target) && !tocButton.contains(event.target)) setOpen(false);
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                if (toc.classList.contains('is-open')) {
                    setOpen(false);
                    tocButton.focus();
                } else if (form?.contains(document.activeElement)) {
                    if (bar.classList.contains('search-open')) {
                        setSearchOpen(false);
                        searchButton?.focus();
                    } else {
                        input.blur();
                    }
                }
                return;
            }
            const typing = event.target.closest?.('input, textarea, select, [contenteditable="true"]');
            if (event.key === '/' && input && !typing && !event.ctrlKey && !event.metaKey && !event.altKey && !document.querySelector('dialog[open]')) {
                event.preventDefault();
                if (searchButton && getComputedStyle(searchButton).display !== 'none') setSearchOpen(true);
                else input.focus();
            }
        });

        // Apartado actual: se muestra en la barra y se marca en los contenidos.
        // Un h2 sin id toma el de su <section> (estructura de DIW).
        const idOf = h => h.id || (h.tagName === 'H2' && h.parentElement.matches('section[id]') ? h.parentElement.id : '');
        const headings = [...document.querySelectorAll('.document-container :is(h2, h3)')].filter(h => idOf(h) && !h.closest('dialog, .card, aside, article'));
        const tocLinks = new Map([...toc.querySelectorAll('a[href^="#"]')].map(link => [link.hash.slice(1), link]));
        let spyPending = false;
        const updateCurrent = () => {
            spyPending = false;
            let heading = null;
            for (const h of headings) {
                if (h.getBoundingClientRect().top < 120) heading = h; else break;
            }
            if (current) current.textContent = heading ? heading.textContent.trim() : '';
            toc.querySelectorAll('[aria-current]').forEach(link => link.removeAttribute('aria-current'));
            const link = heading && tocLinks.get(idOf(heading));
            if (!link) return;
            link.setAttribute('aria-current', 'location');
            const group = link.closest('details');
            if (group && !group.open) toc.querySelectorAll('details.toc-group').forEach(other => { other.open = other === group; });
        };
        addEventListener('scroll', () => {
            if (!spyPending) { spyPending = true; requestAnimationFrame(updateCurrent); }
        }, { passive: true });
        updateCurrent();
    }

    // ------------------------------------------------------------------ 4. Tarjetas en ventana
    // <div class="card" data-kind="activity" data-launch> se convierte en un botón
    // con el color e icono de su tipo que abre la tarjeta en una ventana.
    const kindIcons = {
        activity: 'M4 16.5 15.8 4.7l3.5 3.5L7.5 20 3 21z M13.5 7l3.5 3.5',
        project: 'M5 21V4 M5 4h12l-2.5 4L17 12H5',
        checkpoint: 'M5 21V4 M5 4h12l-2.5 4L17 12H5',
        lab: 'M9 3h6 M10 3v6L4 19a1.3 1.3 0 0 0 1.1 2h13.8a1.3 1.3 0 0 0 1.1-2L14 9V3 M7 15h10',
        table: 'M3 4h18v16H3z M3 9h18 M3 14h18 M10 9v11',
        curiosity: 'M9 17c0-2.5-3-3.4-3-7a6 6 0 0 1 12 0c0 3.6-3 4.5-3 7z M9 20h6 M11 22h2',
        expansion: 'M12 6C9 4 6 3.8 3 4.8v14c3-1 6-.8 9 1.2 3-2 6-2.2 9-1.2v-14c-3-1-6-.8-9 1.2z M12 6v14',
        code: 'm7 7-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16'
    };
    let dialogCount = 0;
    function makeDialog(className, title) {
        const id = `ventana-${++dialogCount}`;
        const dialog = document.createElement('dialog');
        dialog.className = className;
        dialog.setAttribute('aria-labelledby', `${id}-titulo`);
        dialog.innerHTML = `<div class="dialog-panel"><header class="dialog-header"><h2 class="dialog-title" id="${id}-titulo"></h2><div class="dialog-actions"><button type="button" class="dialog-btn close-dialog">${label('Cerrar', 'Close')}</button></div></header></div>`;
        dialog.querySelector('.dialog-title').textContent = title;
        dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
        return dialog;
    }

    if (typeof HTMLDialogElement === 'function') {
        for (const card of document.querySelectorAll('.card[data-launch]')) {
            const kind = card.dataset.kind || 'expansion';
            const titleElement = card.querySelector('.card-title');
            const title = card.dataset.title || titleElement?.textContent.replace(/\s+/g, ' ').trim();
            if (!title) continue;
            const launch = document.createElement('button');
            launch.type = 'button';
            launch.className = 'card-launch';
            launch.dataset.kind = kind;
            if (card.dataset.nivel) launch.dataset.nivel = card.dataset.nivel;
            launch.setAttribute('aria-haspopup', 'dialog');
            launch.innerHTML = svgIcon(kindIcons[kind] || kindIcons.expansion);
            const text = document.createElement('span');
            text.textContent = title;
            launch.append(text);
            if (card.dataset.meta) {
                const meta = document.createElement('span');
                meta.className = 'card-launch-meta';
                meta.textContent = card.dataset.meta;
                launch.append(meta);
            }
            // Los enlaces a la tarjeta (#id) llevan ahora a su botón.
            if (card.id) { launch.id = card.id; card.removeAttribute('id'); }
            const dialog = makeDialog('card-dialog', title);
            card.before(launch, dialog);
            dialog.querySelector('.dialog-panel').append(card);
            launch.addEventListener('click', () => { dialog.showModal(); dialog.scrollTo(0, 0); });
        }
    }

    // Tarjetas plegables: el título despliega el resto del contenido.
    for (const card of document.querySelectorAll('.card[data-collapsible]')) {
        const title = card.querySelector(':scope > .card-title');
        if (!title || card.querySelector(':scope > details')) continue;
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        const rest = [...card.childNodes].filter(node => node !== title);
        summary.append(...title.childNodes);
        title.remove();
        details.append(summary, ...rest);
        card.append(details);
        card.classList.add('is-collapsible');
    }

    // ------------------------------------------------------------------ 5. Código
    // Colorea los ejemplos con Prism y añade el botón que los amplía en una ventana.
    const grammars = { js: 'javascript', javascript: 'javascript', json: 'json', html: 'markup', markup: 'markup', css: 'css' };
    const expandIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/></svg>';
    function renderCode(target, source, language) {
        const name = grammars[language];
        const grammar = name && window.Prism?.languages[name];
        if (language === 'auto' && window.Prism?.languages.css && Prism.languages.markup) {
            // Sin clase de lenguaje: HTML si hay etiquetas o comentarios HTML; si no, CSS.
            // Un ejemplo HTML puede llevar a continuación la regla CSS que lo estiliza.
            const markup = /<!--[\s\S]*?-->|<\/?[a-z][\w-]*(?:\s|\/?>)/i.test(source);
            const tokens = Prism.tokenize(source, markup ? Prism.languages.markup : Prism.languages.css);
            const mixed = markup ? tokens.flatMap(token =>
                typeof token === 'string' && token.includes('{') ? Prism.tokenize(token, Prism.languages.css) : [token]) : tokens;
            target.innerHTML = Prism.Token.stringify(Prism.util.encode(mixed), markup ? 'markup' : 'css');
        } else if (grammar) target.innerHTML = Prism.highlight(source, grammar, name);
        else target.textContent = source;
        const longest = Math.max(1, ...source.split('\n').map(line => line.replace(/\t/g, '  ').length));
        target.style.setProperty('--line-length', longest);
    }
    const headingText = heading => {
        const copy = heading.cloneNode(true);
        copy.querySelectorAll('.badge-ampliacion').forEach(badge => badge.remove());
        return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const codeBlocks = container ? [...container.querySelectorAll('h2, h3, h4, h5, h6, pre')] : [];
    if (codeBlocks.some(item => item.tagName === 'PRE') && typeof HTMLDialogElement === 'function') {
        const codeDialog = makeDialog('code-dialog', label('Ejemplo de código', 'Code example'));
        codeDialog.id = 'code-dialog';
        const panel = codeDialog.querySelector('.dialog-panel');
        const actions = codeDialog.querySelector('.dialog-actions');
        const copyButton = document.createElement('button');
        copyButton.type = 'button';
        copyButton.className = 'dialog-btn copy-example';
        copyButton.textContent = label('Copiar código', 'Copy code');
        if (!container.hasAttribute('data-no-copy')) actions.prepend(copyButton);
        panel.insertAdjacentHTML('beforeend', '<p class="copy-status" role="status" aria-live="polite"></p><div class="code-intro"></div><pre tabindex="0"><code></code></pre><div class="code-explanation"></div>');
        document.body.append(codeDialog);
        const dialogTitle = codeDialog.querySelector('.dialog-title');
        const dialogCode = codeDialog.querySelector('pre code');
        const copyStatus = codeDialog.querySelector('.copy-status');

        let context = label('Ejemplo de código', 'Code example');
        for (const item of codeBlocks) {
            if (item.tagName !== 'PRE') { context = headingText(item); continue; }
            // Se respetan los bloques que actualiza un laboratorio (llevan id).
            if (item.id || item.querySelector('[id]') || item.closest('svg, .code-dialog, [data-code-live], [data-no-code]')) continue;
            let code = item.querySelector(':scope > code');
            if (!code) {
                code = document.createElement('code');
                code.textContent = item.textContent;
                item.replaceChildren(code);
            }
            const language = (code.className.match(/language-(\w+)/) || [])[1] || (code.className ? undefined : 'auto');
            const source = code.textContent;
            renderCode(code, source, language);
            // Dentro de ventanas y tablas el código solo se colorea.
            if (item.closest('dialog, table')) continue;

            const wrapper = document.createElement('div');
            wrapper.className = 'inline-example';
            item.before(wrapper);
            wrapper.append(item);

            const title = item.dataset.exampleTitle || context;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'example-expand';
            button.title = label('Ampliar código', 'Expand code');
            button.setAttribute('aria-label', `${button.title}: ${title}`);
            button.setAttribute('aria-haspopup', 'dialog');
            button.setAttribute('aria-controls', 'code-dialog');
            button.innerHTML = expandIcon;
            wrapper.append(button);

            button.addEventListener('click', () => {
                dialogTitle.textContent = title;
                renderCode(dialogCode, source, language);
                // Texto que presenta el ejemplo y texto que lo explica: párrafos .example-intro
                // y .example-note, o el párrafo anterior acabado en «:» y el siguiente.
                const intro = [], notes = [];
                for (let node = wrapper.previousElementSibling; node?.matches('.example-intro'); node = node.previousElementSibling) intro.unshift(node);
                for (let node = wrapper.nextElementSibling; node?.matches('.example-note'); node = node.nextElementSibling) notes.push(node);
                const before = wrapper.previousElementSibling;
                const after = wrapper.nextElementSibling;
                if (!intro.length && before?.matches('p') && before.textContent.trim().endsWith(':')) intro.push(before);
                if (!notes.length && after?.matches('p:not(.example-intro)') && !after.textContent.trim().endsWith(':')) notes.push(after);
                for (const [selector, nodes] of [['.code-intro', intro], ['.code-explanation', notes]]) {
                    const box = codeDialog.querySelector(selector);
                    box.replaceChildren(...nodes.map(node => node.cloneNode(true)));
                    box.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
                }
                copyStatus.textContent = '';
                codeDialog.showModal();
                codeDialog.scrollTo(0, 0);
            });
        }

        copyButton.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(dialogCode.textContent);
                copyStatus.textContent = label('Código copiado.', 'Code copied.');
            } catch (error) {
                // Sin permiso para el portapapeles: se selecciona el código para copiarlo a mano.
                const range = document.createRange();
                range.selectNodeContents(dialogCode);
                const selection = getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
                copyStatus.textContent = document.execCommand('copy')
                    ? label('Código copiado.', 'Code copied.')
                    : label('Código seleccionado. Usa la opción Copiar de tu dispositivo.', 'Code selected. Use the copy command on your device.');
            }
        });
    }

    // ------------------------------------------------------------------ 6. Buscador
    // Indexa los bloques de texto de la unidad. Se excluyen el índice, las
    // ventanas y los desplegables (respuestas y pistas) para no revelarlos.
    const status = document.getElementById('unit-search-status');
    const results = document.getElementById('unit-search-results');
    if (container && form && input && status && results) {
        const selector = 'h2, h3, h4, p, li, td, th, pre, figcaption, .card-launch';
        const fold = text => {
            let norm = '';
            const map = [];
            for (let i = 0; i < text.length; i++) {
                const part = text[i].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
                for (const char of part) {
                    norm += char;
                    map.push(i);
                }
            }
            return { norm, map };
        };

        let index = null;
        const buildIndex = () => {
            const blocks = [];
            let section = '';
            let subsection = '';
            for (const element of container.querySelectorAll(selector)) {
                if (element.closest('details, dialog, .sidebar-toc, .header-banner, svg')) continue;
                if (/^H[23]$/.test(element.tagName)) {
                    const title = element.textContent.trim();
                    if (element.tagName === 'H2') { section = title; subsection = ''; } else { subsection = title; }
                }
                if (element.tagName !== 'PRE' && element.querySelector('p, li, pre, td, th, table')) continue;
                const text = element.textContent.replace(/\s+/g, ' ').trim();
                if (!text) continue;
                blocks.push({ element, text, folded: fold(text), place: subsection || section, heading: /^H[234]$/.test(element.tagName) });
            }
            return blocks;
        };

        let counter = 0;
        const MAX = 40;
        const snippet = (block, terms) => {
            const { norm, map } = block.folded;
            const first = Math.min(...terms.map(term => norm.indexOf(term)));
            const startNorm = Math.max(0, first - 45);
            const start = map[startNorm];
            const end = Math.min(block.text.length, map[Math.min(norm.length - 1, first + 110)] + 1);
            const fragment = document.createDocumentFragment();
            if (start > 0) fragment.append('… ');
            const ranges = [];
            for (const term of terms) {
                let at = norm.indexOf(term, startNorm);
                while (at !== -1 && map[at] < end) {
                    ranges.push([map[at], map[at + term.length - 1] + 1]);
                    at = norm.indexOf(term, at + term.length);
                }
            }
            ranges.sort((a, b) => a[0] - b[0]);
            let cursor = start;
            for (const [from, to] of ranges) {
                if (from < cursor) continue;
                fragment.append(block.text.slice(cursor, from));
                const mark = document.createElement('mark');
                mark.textContent = block.text.slice(from, Math.min(to, end));
                fragment.append(mark);
                cursor = Math.min(to, end);
            }
            fragment.append(block.text.slice(cursor, end));
            if (end < block.text.length) fragment.append(' …');
            return fragment;
        };

        const search = () => {
            index ??= buildIndex();
            const query = fold(input.value.trim()).norm;
            results.replaceChildren();
            if (query.length < 2) {
                status.textContent = query ? label('Escribe al menos dos caracteres.', 'Enter at least two characters.') : '';
                return;
            }
            const terms = [...new Set(query.split(/\s+/).filter(Boolean))];
            const found = index
                .filter(block => terms.every(term => block.folded.norm.includes(term)))
                .sort((a, b) => Number(b.heading) - Number(a.heading));
            if (found.length === 0) {
                status.textContent = label('No hay resultados.', 'No results.');
                return;
            }
            status.textContent = found.length > MAX
                ? label(`${found.length} resultados. Se muestran los ${MAX} primeros: añade otra palabra para afinar.`, `${found.length} results. Showing the first ${MAX}. Add another word to narrow your search.`)
                : `${found.length} ${found.length === 1 ? label('resultado', 'result') : label('resultados', 'results')}.`;
            for (const block of found.slice(0, MAX)) {
                if (!block.element.id) block.element.id = `busqueda-${++counter}`;
                const item = document.createElement('li');
                const link = document.createElement('a');
                link.href = `#${block.element.id}`;
                const place = document.createElement('span');
                place.className = 'search-section';
                place.textContent = block.place;
                const text = document.createElement('span');
                text.className = 'search-snippet';
                text.append(snippet(block, terms));
                link.append(place, text);
                item.append(link);
                results.append(item);
            }
        };

        let timer = 0;
        input.addEventListener('input', () => {
            form.classList.toggle('has-query', input.value.trim().length > 0);
            clearTimeout(timer);
            timer = setTimeout(search, 150);
        });
        form.addEventListener('submit', event => {
            event.preventDefault();
            clearTimeout(timer);
            search();
            results.querySelector('a')?.click();
        });
        input.addEventListener('keydown', event => {
            if (event.key !== 'ArrowDown') return;
            const first = results.querySelector('a');
            if (first) { event.preventDefault(); first.focus(); }
        });
        results.addEventListener('keydown', event => {
            const links = [...results.querySelectorAll('a')];
            const position = links.indexOf(document.activeElement);
            if (position === -1) return;
            if (event.key === 'ArrowDown' && position < links.length - 1) { event.preventDefault(); links[position + 1].focus(); }
            if (event.key === 'ArrowUp') { event.preventDefault(); (position > 0 ? links[position - 1] : input).focus(); }
        });
        let lastTarget = null;
        results.addEventListener('click', event => {
            const link = event.target.closest('a');
            if (!link) return;
            const target = document.getElementById(link.hash.slice(1));
            if (!target) return;
            setSearchOpen(false);
            lastTarget?.classList.remove('search-target');
            target.classList.add('search-target');
            lastTarget = target;
            setTimeout(() => target.classList.remove('search-target'), 2500);
            requestAnimationFrame(() => focusTarget(target));
        });
    }
})();
