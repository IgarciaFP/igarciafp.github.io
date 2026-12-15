(() => {
  'use strict';

  const english = document.documentElement.lang === 'en';
  const main = document.getElementById('contenido');
  const routeButtons = [...document.querySelectorAll('[data-unit-level] button')];
  const routeKey = 'diw-u' + document.body.dataset.diwUnit + '-solo-esencial';

  function setRoute(basic) {
    document.documentElement.classList.toggle('solo-esencial', basic);
    routeButtons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(basic === (index === 0)));
    });
  }

  let basic = true;
  try { basic = localStorage.getItem(routeKey) !== '0'; } catch {}
  setRoute(basic);
  routeButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
      setRoute(index === 0);
      try { localStorage.setItem(routeKey, index === 0 ? '1' : '0'); } catch {}
    });
  });

  function revealFragment() {
    if (location.hash.length < 2) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target || !main.contains(target)) return;

    const consultation = target.closest(':is(.card, .card-launch)[data-nivel="consulta"]');
    const dialog = target.closest('.card-dialog');
    const disclosures = [];
    for (let node = target; node && node !== main; node = node.parentElement) {
      if (node.matches('details:not([open])')) disclosures.push(node);
    }

    const hiddenByRoute = consultation && document.documentElement.classList.contains('solo-esencial');
    if (!hiddenByRoute && (!dialog || dialog.open) && !disclosures.length) return;
    if (hiddenByRoute) routeButtons[1].click();
    for (const details of disclosures) details.open = true;
    if (dialog && !dialog.open) dialog.showModal();
    const visibleTarget = dialog && target.matches('.card-title') ? target.closest('.card') : target;
    visibleTarget.scrollIntoView({ block: 'start' });
  }

  addEventListener('hashchange', revealFragment);
  addEventListener('DOMContentLoaded', revealFragment, { once: true });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link?.hash === location.hash) requestAnimationFrame(revealFragment);
  });

  const filter = document.getElementById('filter-value');
  if (filter) {
    const filterStage = document.getElementById('filter-stage');
    const filterOutput = document.getElementById('filter-output');
    function updateFilter() {
      const value = 'grayscale(' + filter.value + '%)';
      filterStage.style.filter = value;
      filterOutput.textContent = 'filter: ' + value + ';';
    }
    filter.addEventListener('input', updateFilter);
    updateFilter();
  }

  const motionButton = document.getElementById('motion-toggle');
  if (motionButton) {
    const motionBox = document.getElementById('motion-box');
    const motionStatus = document.getElementById('motion-status');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let animation = null;

    function stopMotion() {
      if (animation) animation.cancel();
      animation = null;
      motionButton.setAttribute('aria-pressed', 'false');
      motionButton.textContent = (english ? 'Play' : 'Reproducir');
      motionStatus.textContent = reducedMotion.matches
        ? (english ? 'Reduced motion: showing the static state.' : 'Movimiento reducido: se muestra el estado estático.')
        : (english ? 'The demo is stopped.' : 'La demostración está detenida.');
    }

    motionButton.addEventListener('click', () => {
      if (reducedMotion.matches) {
        stopMotion();
        return;
      }
      if (!animation) {
        animation = motionBox.animate([
          { transform: 'translateX(0) rotate(0)' },
          { transform: 'translateX(100px) rotate(90deg)' }
        ], { duration: 2000, iterations: 3, direction: 'alternate', easing: 'ease-in-out' });
        animation.onfinish = stopMotion;
        motionButton.setAttribute('aria-pressed', 'true');
        motionButton.textContent = (english ? 'Pause' : 'Pausar');
        motionStatus.textContent = (english ? 'Animation running: three repetitions.' : 'Animación en curso: tres repeticiones.');
      } else if (animation.playState === 'paused') {
        animation.play();
        motionButton.textContent = (english ? 'Pause' : 'Pausar');
        motionStatus.textContent = (english ? 'Animation running.' : 'Animación en curso.');
      } else {
        animation.pause();
        motionButton.textContent = (english ? 'Resume' : 'Continuar');
        motionStatus.textContent = (english ? 'Animation paused.' : 'Animación pausada.');
      }
    });
    reducedMotion.addEventListener('change', stopMotion);
    stopMotion();
  }

  const canvas = document.getElementById('canvas-demo');
  if (canvas) {
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = '#1e3a8a';
      context.fillRect(30, 50, 120, 120);
      context.beginPath();
      context.arc(280, 110, 60, 0, Math.PI * 2);
      context.fillStyle = '#0f766e';
      context.fill();
    }
  }

  const direction = document.getElementById('flex-direction');
  if (direction) {
    const justify = document.getElementById('flex-justify');
    const flexStage = document.getElementById('flex-stage');
    const flexOutput = document.getElementById('flex-output');
    function updateFlex() {
      flexStage.style.flexDirection = direction.value;
      flexStage.style.justifyContent = justify.value;
      flexOutput.textContent = 'flex-direction: ' + direction.value + '; justify-content: ' + justify.value + ';';
    }
    direction.addEventListener('change', updateFlex);
    justify.addEventListener('change', updateFlex);
    updateFlex();
  }

  document.querySelectorAll('.ui-catalog').forEach(catalog => {
    const buttons = [...catalog.querySelectorAll('.ui-filter-btn')];
    const groups = [...catalog.querySelectorAll('.ui-comp-group')];
    if (!buttons.length || !groups.length) return;
    buttons.forEach(button => {
      button.addEventListener('click', () => {
        const selected = button.dataset.filter;
        buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        groups.forEach(group => {
          group.hidden = selected !== 'all' && group.dataset.group !== selected;
        });
      });
    });
  });
})();
