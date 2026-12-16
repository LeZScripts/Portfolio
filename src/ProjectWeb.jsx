import { useRef, useState } from 'react';

// The drawing and project labels share the same 1000 × 500 coordinate system.
const spokes = [
  [500, 8], [685, 58], [744, 148], [784, 250],
  [744, 352], [685, 442], [500, 492], [315, 442],
  [256, 352], [216, 250], [256, 148], [315, 58]
];
const projectSpokes = { 6: 11, 4: 9, 5: 1, 1: 7, 2: 3, 3: 5 };

function ringPath(scale) {
  const points = spokes.map(([x, y]) => [
    500 + (x - 500) * scale,
    250 + (y - 250) * scale
  ]);
  const segments = points.map(([x, y], index) => {
    const [nextX, nextY] = points[(index + 1) % points.length];
    // Pull each strand's midpoint toward the hub.
    const cx = 500 + (x + nextX - 1000) * 0.45;
    const cy = 250 + (y + nextY - 500) * 0.45;
    return `Q ${cx} ${cy} ${nextX} ${nextY}`;
  });
  return `M ${points[0].join(' ')} ${segments.join(' ')} Z`;
}

const rings = [0.2, 0.4, 0.6, 0.8, 1].map(ringPath);

function ProjectNode({ project, setActive }) {
  const dialog = useRef(null);
  const titleId = `project-${project.id}`;
  const spoke = projectSpokes[project.id];
  const [x, y] = spokes[spoke];
  return (
    <div className={x < 500 ? 'web-node left' : 'web-node right'}
      style={{ left: x / 10 + '%', top: y / 5 + '%' }}>
      <button type="button" className="project-open" aria-haspopup="dialog"
        onMouseEnter={() => setActive(spoke)} onMouseLeave={() => setActive(null)}
        onFocus={() => setActive(spoke)} onBlur={() => setActive(null)}
        onClick={() => dialog.current.showModal()}>
        {project.title}
      </button>
      <dialog ref={dialog} className="project-details" aria-labelledby={titleId}
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
        <div>
          <button type="button" aria-label="Close description" onClick={() => dialog.current.close()}>×</button>
          <h3 id={titleId}>{project.title}</h3>
          <small>{project.type} · {project.year}</small>
          <p>{project.desc}</p>
          <p className="project-stack">{project.tech.join(' · ')}</p>
          <div className="project-links">
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export default function ProjectWeb({ projects }) {
  const [active, setActive] = useState(null);
  return (
    <div className="project-web">
      <svg className="web-strands" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
        {rings.map(path => <path key={path} d={path} />)}
        {spokes.map(([x, y], index) => (
          <g key={index} className={active === index ? 'lit' : undefined}>
            <line x1="500" y1="250" x2={x} y2={y} />
            {[1, 2, 3, 4, 5].map(step => (
              <circle key={step} cx={500 + (x - 500) * step / 5}
                cy={250 + (y - 250) * step / 5} r="1.5" />
            ))}
          </g>
        ))}
      </svg>
      <div className="web-hub" aria-hidden="true"><img src="/lz.svg" alt="" /></div>
      {projects.map(project => <ProjectNode key={project.id} project={project} setActive={setActive} />)}
    </div>
  );
}
