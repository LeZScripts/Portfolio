// Only navigate in response to a wheel gesture. Layout and carousel events
// must never move the page on startup.
export function enableSectionScroll(sections) {
  let lastInput = -Infinity;
  let direction = 0;
  let total = 0;
  let moved = false;

  function onWheel(event) {
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey ||
        event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
        document.querySelector('dialog[open]')) return;

    const sign = Math.sign(event.deltaY);
    if (event.timeStamp - lastInput > 160 || direction !== sign) {
      total = 0;
      moved = false;
    }
    lastInput = event.timeStamp;
    direction = sign;
    event.preventDefault();
    total += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    if (moved || Math.abs(total) < 5) return;
    moved = true;

    const bottom = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const stops = [];
    for (const section of sections) {
      const top = section.offsetTop;
      stops.push(Math.min(top, bottom));
      // Allow reading the lower part of sections on short displays.
      const extra = section.offsetHeight - innerHeight;
      if (extra > 100) {
        const pages = Math.ceil(extra / (innerHeight * 0.8));
        for (let i = 1; i <= pages; i++) stops.push(Math.min(top + extra * i / pages, bottom));
      }
    }
    stops.push(bottom);
    const target = sign > 0 ? stops.find(y => y > window.scrollY + 3)
                            : stops.findLast(y => y < window.scrollY - 3);
    if (target !== undefined) {
      window.scrollTo({ top: target, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  }

  window.addEventListener('wheel', onWheel, { passive: false });
  return () => window.removeEventListener('wheel', onWheel);
}
