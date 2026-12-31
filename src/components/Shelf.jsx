import { useEffect, useRef, useState } from 'react';

import { PROJECTS } from '../data/projects.js';
import Icon, { LEFT, RIGHT } from './Icon.jsx';
import Tile from './Tile.jsx';

export default function Shelf({ projects }) {
  const row = useRef(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = () => {
    const { scrollLeft, scrollWidth, clientWidth } = row.current;
    setAtStart(scrollLeft < 8);
    setAtEnd(scrollLeft > scrollWidth - clientWidth - 8);
  };
  useEffect(() => {
    update();
    addEventListener('resize', update);
    return () => removeEventListener('resize', update);
  }, []);

  const move = (direction) => row.current.scrollBy({
    left: direction * row.current.firstChild.offsetWidth * 2,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });

  return (
    <section className="shelf">
      <div className="head">
        <h2 className="small">More projects</h2>
        <div>
          <button className="round" disabled={atStart} onClick={() => move(-1)} aria-label="Previous projects"><Icon d={LEFT} /></button>{' '}
          <button className="round" disabled={atEnd} onClick={() => move(1)} aria-label="More projects"><Icon d={RIGHT} /></button>
        </div>
      </div>
      <ul className="row" ref={row} onScroll={update}>
        {projects.map((key) => (
          <li key={key}><Tile project={key} id={`tile-${key}`} /><small>{PROJECTS[key].line}</small></li>
        ))}
      </ul>
    </section>
  );
}
