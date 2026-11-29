// A curved strip, not a translated flex track. Every photograph moves through
// the same arc in x/z space and turns to follow its tangent.
(() => {
  const section = document.querySelector('#flow-stories');
  if (!section) return;
  const stage = section.querySelector('#flow-square');
  const cards = [...stage.querySelectorAll('.flow-photo')];
  const scene = section.querySelector('.flow-scene');
  const meter = section.querySelector('.flow-meter i');
  const counter = section.querySelector('.flow-current');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const size = matchMedia('(min-height: 480px)');
  let dispose = () => {};

  function setup() {
    dispose();
    dispose = () => {};
    if (preference.matches || !size.matches) return;
    const state = { progress: 0 };
    let travel = 0, top = 0, width = 0, radius = 0, frame = 0;
    let refreshFrame = 0, lastIndex = -1;
    let target = 0, previousTime = 0, alive = true;
    const step = .43;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    section.classList.add('is-flow-3d');

    function render() {
      const position = state.progress * (cards.length - 1);
      cards.forEach((card, index) => {
        let distance = index - position;
        // Recycle only the invisible back of the ring. This keeps both edges
        // populated at the start/end without duplicating photos in the DOM.
        distance -= Math.round(distance / cards.length) * cards.length;
        const angle = clamp(distance * step, -1.48, 1.48);
        const x = radius * Math.sin(angle);
        const z = radius * (Math.cos(angle) - 1);
        const y = Math.min(2.5, Math.abs(distance)) ** 2 * width * .018;
        const scale = 1 - Math.min(Math.abs(distance), 3) * .025;
        card.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(3)}px,${y.toFixed(3)}px,${z.toFixed(3)}px) rotateY(${(angle * 180 / Math.PI).toFixed(3)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = String(clamp((3.8 - Math.abs(distance)) / .6, 0, 1));
        card.style.visibility = Math.abs(distance) > 3.8 ? 'hidden' : 'visible';
      });
      const index = Math.round(position);
      if (index !== lastIndex) {
        lastIndex = index;
        counter.textContent = String(index + 1).padStart(2, '0');
      }
      meter.style.transform = `scaleX(${(1 + position) / cards.length})`;
    }

    function measure() {
      top = parseFloat(getComputedStyle(section).getPropertyValue('--flow-top')) || 80;
      const mobile = stage.clientWidth <= 600;
      // Height, not just viewport width, sets the portrait size on short screens.
      const height = Math.max(120, Math.min(stage.clientHeight * .86, mobile ? 430 : 510));
      width = Math.min(stage.clientWidth * (mobile ? .68 : .245), height * .75, 360);
      radius = width * (mobile ? 2.35 : 2.95);
      travel = (cards.length - 1) * Math.max(240, Math.min(540, innerHeight * .54));
      section.style.setProperty('--flow-travel', `${travel}px`);
      stage.style.setProperty('--flow-card-width', `${width}px`);
      stage.style.setProperty('--flow-card-height', `${width / .75}px`);
      stage.style.setProperty('--flow-perspective', `${Math.max(700, width * 4.8)}px`);
      render();
    }

    function nativeFrame(time) {
      frame = 0;
      const delta = previousTime ? Math.min(64, time - previousTime) : 16.67;
      previousTime = time;
      state.progress += (target - state.progress) * (1 - Math.exp(-delta / 180));
      if (Math.abs(target - state.progress) < .00001) state.progress = target;
      render();
      if (state.progress !== target) frame = requestAnimationFrame(nativeFrame);
    }
    function nativeScroll() {
      target = clamp((top - section.getBoundingClientRect().top) / travel, 0, 1);
      if (!frame) { previousTime = 0; frame = requestAnimationFrame(nativeFrame); }
    }
    function refresh() {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => {
        measure();
        nativeScroll();
        // The rest of the site uses GSAP. Let those sections recalculate after
        // this section changes height, without caching our own scroll position.
        window.ScrollTrigger?.refresh();
      });
    }

    measure();
    // Native sticky pins the scene; actual geometry drives the curved strip.
    // This stays correct when fonts, language, orientation or upstream GSAP pins
    // change the document. Exponential damping provides frame-rate independent
    // inertia, in either direction, without intercepting wheel/touch events.
    addEventListener('scroll', nativeScroll, { passive: true });
    nativeScroll();

    function keyboard(event) {
      if (event.target !== stage || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const current = clamp((top - section.getBoundingClientRect().top) / travel, 0, 1) * (cards.length - 1);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? cards.length - 1 :
        clamp(Math.round(current) + (event.key === 'ArrowRight' ? 1 : -1), 0, cards.length - 1);
      const start = scrollY + section.getBoundingClientRect().top - top;
      window.scrollTo({ top: start + next / (cards.length - 1) * travel, behavior: 'smooth' });
    }

    // Decode the real photos before reaching the pinned scene. Far-away cards
    // are invisible, so native lazy loading alone would defer them too long.
    const preload = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        cards.forEach(card => { card.querySelector('img').loading = 'eager'; });
        preload.disconnect();
      }
    }, { rootMargin: '1000px 0px' });
    preload.observe(section);
    const resize = new ResizeObserver(refresh);
    resize.observe(stage);
    const reflow = new ResizeObserver(refresh);
    reflow.observe(document.body);
    addEventListener('resize', refresh, { passive: true });
    addEventListener('pageshow', refresh);
    document.addEventListener('liquid:layoutchange', refresh);
    stage.addEventListener('keydown', keyboard);
    document.fonts.ready.then(() => { if (alive) refresh(); });

    dispose = () => {
      alive = false;
      cancelAnimationFrame(frame); cancelAnimationFrame(refreshFrame);
      resize.disconnect(); reflow.disconnect(); preload.disconnect();
      removeEventListener('scroll', nativeScroll); removeEventListener('resize', refresh);
      removeEventListener('pageshow', refresh);
      document.removeEventListener('liquid:layoutchange', refresh);
      stage.removeEventListener('keydown', keyboard);
      section.classList.remove('is-flow-3d'); section.style.removeProperty('--flow-travel');
      ['--flow-card-width', '--flow-card-height', '--flow-perspective'].forEach(key => stage.style.removeProperty(key));
      cards.forEach(card => ['transform', 'opacity', 'visibility'].forEach(key => card.style.removeProperty(key)));
      counter.textContent = '01'; meter.style.removeProperty('transform');
    };
  }
  preference.addEventListener('change', setup);
  size.addEventListener('change', setup);
  setup();
  addEventListener('pagehide', event => {
    if (event.persisted) return;
    dispose(); preference.removeEventListener('change', setup); size.removeEventListener('change', setup);
  });
})();
