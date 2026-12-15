// Split tall sections into readable screens, and the pinned gallery into cards.
export function scrollStops(sections, viewport, bottom) {
  const stops = [0];
  const add = y => {
    const target = Math.min(bottom, Math.round(y));
    if (target > stops.at(-1) + 2) stops.push(target);
  };
  for (const { top, height, gallery } of sections) {
    add(top);
    if (gallery) {
      const { inset, distance, step } = gallery;
      const start = top - inset;
      if (step > 0) {
        for (let dx = step; dx < distance; dx += step) add(start + dx);
      }
      add(start + distance);
    } else {
      const extra = height - viewport;
      if (extra > 100) {
        const pages = Math.ceil(extra / (viewport * 0.8));
        for (let i = 1; i <= pages; i++) add(top + extra * i / pages);
      }
    }
  }
  add(bottom);
  return stops;
}

export function enableSectionScroll(sections) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastWheel = -Infinity;
  let lockedUntil = 0;
  let direction = 0;
  let accumulated = 0;

  function onWheel(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        document.querySelector('dialog[open]')) return;

    const now = performance.now();
    const idle = now - lastWheel;
    lastWheel = now;
    const sign = Math.sign(event.deltaY);
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
    event.preventDefault();
    // Ignore the tail of a trackpad flick without blocking a reversal.
    if (direction === sign && (now < lockedUntil || (idle < 110 && Math.abs(delta) < 12))) return;
    if (idle > 160 || sign !== direction) accumulated = 0;
    direction = sign;
    accumulated += delta;
    if (Math.abs(accumulated) < 6) return;
    accumulated = 0;

    const layout = sections.map(section => {
      const panel = section.querySelector('.work');
      const card = panel?.querySelector('.project-card');
      return {
        top: section.offsetTop,
        height: section.offsetHeight,
        gallery: card && section.classList.contains('is-pinned') ? {
          inset: parseFloat(panel.style.top),
          distance: parseFloat(section.style.getPropertyValue('--travel')),
          step: card.nextElementSibling?.offsetLeft - card.offsetLeft
        } : null
      };
    });
    const stops = scrollStops(layout, window.innerHeight, document.documentElement.scrollHeight - window.innerHeight);
    const target = sign > 0 ? stops.find(y => y > window.scrollY + 2)
                            : stops.findLast(y => y < window.scrollY - 2);
    if (target === undefined) return;
    lockedUntil = now + (motion.matches ? 180 : 620);
    window.scrollTo({ top: target, behavior: motion.matches ? 'instant' : 'smooth' });
  }

  window.addEventListener('wheel', onWheel, { passive: false });
  return () => window.removeEventListener('wheel', onWheel);
}
