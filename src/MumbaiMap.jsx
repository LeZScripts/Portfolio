import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './mumbai-map.css';

// Both layers use 100,000 units per degree, centered on Mumbai (longitude scaled by cos 19°).
let layers;
function loadLayers() {
  layers ??= Promise.all(['world', 'city'].map(async name => {
    const response = await fetch('/' + name + '-outlines.json');
    if (!response.ok) throw new Error('Map unavailable');
    return response.json();
  })).catch(error => {
    layers = null;
    throw error;
  });
  return layers;
}

export default function MumbaiMap({ onClose }) {
  const modal = useRef(null);
  const map = useRef(null);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [flight, setFlight] = useState(0);
  const [ward, setWard] = useState('');

  useEffect(() => {
    const dialog = modal.current;
    dialog.showModal();
    loadLayers().then(setData, () => setFailed(true));
    return () => dialog.close();
  }, []);

  useEffect(() => {
    if (!data) return;
    const svg = map.current;
    const world = svg.querySelector('.atlas-world');
    const city = svg.querySelector('.atlas-city');
    const pin = svg.querySelector('.atlas-pin');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let frame;
    function draw(now) {
      const t = reduced ? 1 : Math.max(0, Math.min(1, (now - start - 700) / 3600));
      const progress = t * t * (3 - 2 * t);
      const aspect = svg.clientWidth / Math.max(1, svg.clientHeight);
      const initial = Math.max(19000000, 36000000 / aspect);
      const final = Math.max(44600, 27500 / aspect);
      const height = initial * (final / initial) ** progress;
      const width = height * aspect;
      const pan = (1 - progress) * height / initial;
      const x = -6894230 * pan;
      const y = 1907600 * pan - 500;
      svg.setAttribute('viewBox', [x - width / 2, y - height / 2, width, height].join(' '));
      pin.setAttribute('transform', 'scale(' + height / svg.clientHeight + ')');
      const blend = Math.min(1, Math.max(0, (220000 - height) / 136000));
      world.style.opacity = 1 - blend;
      world.style.display = blend === 1 ? 'none' : '';
      city.style.opacity = blend;
      if (t < 1) frame = requestAnimationFrame(draw);
      else setArrived(true);
    }
    draw(start);
    const resize = () => {
      cancelAnimationFrame(frame);
      draw(performance.now());
    };
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [data, flight]);

  useEffect(() => {
    if (!arrived) return;
    const svg = map.current;
    const beacon = svg.querySelector('.atlas-beacon');
    const wards = [...svg.querySelectorAll('.atlas-city path')];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    let animation;

    function nextBlink() {
      const delay = 2000 + Math.random() * 1000;
      animation = beacon.animate(
        [{ opacity: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 1, offset: 0.68 }, { opacity: 0 }],
        { duration: delay, fill: 'forwards' }
      );
      timer = setTimeout(() => {
        const area = wards[Math.floor(Math.random() * wards.length)];
        const box = area.getBBox();
        for (let i = 0; i < 60; i++) {
          const x = box.x + Math.random() * box.width;
          const y = box.y + Math.random() * box.height;
          if (area.isPointInFill(new DOMPoint(x, y))) {
            beacon.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
            break;
          }
        }
        nextBlink();
      }, delay);
    }

    function reset() {
      clearTimeout(timer);
      animation?.cancel();
      beacon.removeAttribute('transform');
    }
    function syncMotion() {
      reset();
      if (!motion.matches) nextBlink();
    }
    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      motion.removeEventListener('change', syncMotion);
      reset();
    };
  }, [arrived]);

  return createPortal(
    <dialog ref={modal} className="atlas" aria-labelledby="atlas-title" onCancel={onClose}
      onClick={event => { if (event.target === modal.current) onClose(); }}>
      <div className="atlas-panel">
        <header>
          <div>
            <h2 id="atlas-title">Mumbai, India</h2>
            <span>19.0760° N · 72.8777° E</span>
          </div>
          <button type="button" aria-label="Close map" onClick={onClose}>×</button>
        </header>
        <div className="atlas-stage">
          {!data ? <p>{failed ? 'Map unavailable. Reopen to retry.' : 'Loading map…'}</p> : (
            <svg ref={map} aria-label="World map zooming into Mumbai’s administrative wards" role="img">
              <path className="atlas-world" d={data[0][0][1]} fillRule="evenodd" />
              <g className="atlas-city" style={{pointerEvents: arrived ? 'auto' : 'none'}}>
                {data[1].map(([name, path]) => (
                  <path key={name} d={path} fillRule="evenodd" className={ward === name ? 'selected' : ''}
                    onClick={() => setWard(name)}><title>Ward {name}</title></path>
                ))}
              </g>
              <g className="atlas-beacon" pointerEvents="none" aria-hidden="true">
                <g className="atlas-pin">
                  <circle className="atlas-pulse" r="12" fill="none" stroke="currentColor" />
                  <circle r="4" fill="currentColor" stroke="#fff" strokeWidth="1.5" />
                </g>
              </g>
            </svg>
          )}
          {arrived && <span className="atlas-sea">Arabian Sea</span>}
        </div>
        <footer>
          {arrived ? (
            <select aria-label="Highlight a Mumbai ward" value={ward} onChange={event => setWard(event.target.value)}>
              <option value="">Explore wards</option>
              {data[1].map(([name]) => <option key={name} value={name}>Ward {name}</option>)}
            </select>
          ) : <span>{failed ? 'Offline' : 'World → Mumbai'}</span>}
          {data && <button className="atlas-replay" type="button" onClick={() => {
            setWard('');
            setArrived(false);
            setFlight(value => value + 1);
          }}>↻ Replay</button>}
        </footer>
        <small>Natural Earth · Adapted <a href="https://github.com/sanjanakrishnan/mumbai_spatial_data/blob/main/BMC_admin_wards.geojson" target="_blank" rel="noreferrer">BMC wards by Sanjana</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></small>
      </div>
    </dialog>, document.body
  );
}
