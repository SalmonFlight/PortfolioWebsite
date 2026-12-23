import { useEffect, useRef } from 'react';
import { clamp, ease } from './tesseract';
import OceanWorld from './OceanWorld';

const shelfAnchor = stop => stop.logNumber === 1 ? 'work' : stop.id + '-stop';

function shelfTransform(corners, width, height) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy3 = y0 - y1 + y2 - y3;
  const determinant = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(determinant) < .001) return '';
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  return 'matrix3d(' + [
    (x1 - x0 + g * x1) / width, (y1 - y0 + g * y1) / width, 0, g / width,
    (x3 - x0 + h * x3) / height, (y3 - y0 + h * y3) / height, 0, h / height,
    0, 0, 1, 0, x0, y0, 0, 1,
  ].join(',') + ')';
}

export default function Descent({ children, paused, directFlight, stops, renderStop }) {
  const section = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const ocean = useRef(null);

  useEffect(() => {
    const root = section.current;
    const view = stage.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const chapters = Array.from(root.querySelectorAll('.flight-chapter'));
    const panels = chapters.map(chapter => chapter.querySelector('.flight-plaque'));
    const sheets = stops.map((stop, index) => ({
      title: stop.shelfTitle ?? stop.title,
      label: stop.overview ? 'MISSION LOG / ' + String(stop.logNumber).padStart(2, '0') : stop.id === 'contact' ? '' : 'CREW ARCHIVE',
      body: stop.overview ?? panels[index].querySelector('p')?.textContent ?? '',
    }));
    let activePanel = -1;
    let library;
    let failed = false;
    let loading = false;
    let disposed = false;
    let frame = 0;
    let markers = [];

    function disableVisual() {
      failed = true;
      root.dataset.static = 'true';
      view.style.setProperty('--approach', 0);
      view.dataset.plunge = '0';
      view.style.setProperty('--crossing', 0);
      view.style.setProperty('--arrival', 0);
      view.removeAttribute('data-inside');
      ocean.current.removeAttribute('data-gate');
    }

    function showPanel(index, transform, opacity = 1) {
      if (activePanel !== index && activePanel >= 0) {
        panels[activePanel].removeAttribute('data-facing');
      }
      activePanel = index;
      if (index < 0) return;
      panels[index].style.transform = transform;
      panels[index].style.opacity = String(opacity);
      panels[index].setAttribute('data-facing', '');
    }

    function paint() {
      frame = 0;
      if (!library || reduced.matches || root.dataset.static === 'true') return;
      const offset = -root.getBoundingClientRect().top;
      const enter = view.clientHeight * 1.38;
      const progress = clamp(offset / enter);
      const pull = ease((progress - .06) / .51);
      const approach = progress ** 2.35;
      view.dataset.plunge = (pull * (1 - ease((progress - .75) / .23))).toFixed(3);
      const crossing = ease((progress - .60) / .24);
      const arrival = ease((progress - .81) / .19);
      view.style.setProperty('--approach', approach);
      view.style.setProperty('--crossing', crossing);
      view.style.setProperty('--arrival', arrival);
      view.toggleAttribute('data-inside', offset > enter);
      const direct = directFlight.current;
      const exit = markers.length
        ? clamp((offset - markers.at(-1) - view.clientHeight * .56) / (view.clientHeight * 1.02)) : 0;
      const world = ocean.current;
      if (exit > 0) {
        if (activePanel >= 0 && exit < .09) panels[activePanel].style.opacity = String(1 - ease(exit / .09));
        else showPanel(-1);
        world.toggleAttribute('data-gate', true);
        const last = panels.at(-1);
        const aspect = last.offsetWidth / Math.max(1, last.offsetHeight);
        const opening = exit >= .84 ? 'none' : library.drawExit(exit, aspect);
        world.style.clipPath = opening;
        return;
      }
      world.removeAttribute('data-gate');
      if (!arrival || root.getBoundingClientRect().bottom < view.clientHeight * .7) {
        showPanel(-1);
        return;
      }

      function routePosition(at, flyThrough) {
        if (at < markers[0]) {
          return -1.3 * (1 - ease((at - enter * .77) / (markers[0] - enter * .77)));
        }
        const next = markers.findIndex(marker => marker > at);
        if (next < 0) return markers.length - 1;
        const fraction = clamp((at - markers[next - 1]) / (markers[next] - markers[next - 1]));
        return next - 1 + (flyThrough ? fraction : ease((fraction - .24) / .58));
      }

      let position = routePosition(offset, Boolean(direct));
      let departureWeight = 0;
      let arrivalWeight = 0;
      let destination = -1;
      let departure = -1;
      if (direct) {
        const rootTop = window.scrollY - offset;
        const from = direct.start - rootTop;
        const to = direct.target - rootTop;
        const startPosition = routePosition(from, false);
        const finishPosition = routePosition(to, false);
        const startDelta = startPosition - routePosition(from, true);
        const finishDelta = finishPosition - routePosition(to, true);
        const traveled = Math.abs(offset - from);
        const remaining = Math.abs(to - offset);
        const handoff = Math.min(view.clientHeight * .82, Math.abs(to - from) * .5);
        const depart = 1 - ease(traveled / Math.max(1, handoff));
        const arrive = 1 - ease(remaining / Math.max(1, handoff));
        position += startDelta * depart + finishDelta * arrive;
        departure = Math.round(startPosition);
        destination = chapters.indexOf(direct.destination);
        departureWeight = depart * ease(1 - Math.abs(startPosition - departure) / .45);
        arrivalWeight = arrive;
      }

      const index = Math.round(position);
      const panel = panels[index];
      const width = panel?.offsetWidth || 1;
      const height = panel?.offsetHeight || 1;
      const proximity = ease(1 - Math.abs(position - index) / .45);
      const steering = direct
        ? Math.max(index === departure ? departureWeight : 0, index === destination ? arrivalWeight : 0)
        : 1;
      const reading = proximity * steering;
      const corners = library.draw(position, index, width / height, 0, reading);
      const opacity = ease((reading - .36) / .58);
      const transform = corners && panel && opacity > 0 ? shelfTransform(corners, width, height) : '';
      showPanel(transform ? index : -1, transform, opacity);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function resize() {
      const start = root.getBoundingClientRect().top;
      markers = chapters.map(chapter => chapter.getBoundingClientRect().top - start
        - view.clientHeight * .16);
      library?.resize(view.clientWidth, view.clientHeight);
      library?.sizeSheets(panels.map(panel => panel.offsetWidth / Math.max(1, panel.offsetHeight)));
      schedule();
    }

    function syncMotion() {
      if (!library && !loading && !failed && !paused && !reduced.matches) {
        loading = true;
        import('./createLibrary').then(({ createLibrary }) => {
          if (disposed) return;
          loading = false;
          if (!reduced.matches) library = createLibrary(canvas.current, sheets, disableVisual);
          syncMotion();
        }).catch(() => {
          if (!disposed) disableVisual();
        });
      }
      root.dataset.static = String(failed || paused || reduced.matches);
      if (root.dataset.static === 'true') {
        view.style.setProperty('--approach', 0);
        view.dataset.plunge = '0';
        view.style.setProperty('--crossing', 0);
        view.style.setProperty('--arrival', 0);
        view.removeAttribute('data-inside');
      ocean.current.removeAttribute('data-gate');
      }
      resize();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(root);
    observer.observe(view);
    panels.forEach(panel => observer.observe(panel));
    window.addEventListener('scroll', schedule, { passive: true });
    reduced.addEventListener('change', syncMotion);
    syncMotion();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      reduced.removeEventListener('change', syncMotion);
      library?.dispose();
    };
  }, [paused, directFlight, stops]);

  return (
    <div id="arrival" tabIndex={-1} ref={section} className="descent library-flight" data-paused={paused}>
      <div ref={stage} className="descent-stage">
        {children}
        <div className="descent-dark" aria-hidden="true" />
        <div className="descent-lattice" aria-hidden="true"><canvas ref={canvas} /></div>
        <div className="ocean-gate" ref={ocean}><OceanWorld paused={paused} /></div>
      </div>
      <div className="flight-route">
        {stops.map((stop, index) => (
          <section key={stop.id} id={shelfAnchor(stop)} className="flight-chapter" tabIndex={-1} data-stop={stop.id}>
            <div className="flight-plaque" tabIndex={0}>
              {renderStop(stop, index)}
              {stops[index + 1] && <a className="flight-next" href={'#' + shelfAnchor(stops[index + 1])}>
                Next shelf <span aria-hidden="true">→</span>
              </a>}
            </div>
          </section>
        ))}
        <div className="ocean-landing" aria-hidden="true" />
      </div>
    </div>
  );
}
