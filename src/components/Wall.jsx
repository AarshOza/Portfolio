import { useEffect, useRef } from 'react';

import { WALL } from '../images.js';

// Seven screens to a row, in the order they hang.
const SCREENS = [
  'connectcontact', 'covid', 'mapwide', 'nexusretro', 'softdark', 'comicstats', 'nexussettings',
  'adminposts', 'nexusboard', 'connect', 'soft', 'nexusps5', 'anime', 'animecontact',
  'comicepisodes', 'leaders', 'comicnext', 'rnnews', 'teaser', 'humkeepvinyl', 'admin',
  'trailer', 'comicexplore', 'humkeepalbums', 'comicdetails', 'comic', 'adminprofile', 'admindetails',
];

// Places a screen on the inside of a cylinder. The middle ones arrive first.
function place(index) {
  const row = Math.floor(index / 7);
  const column = index % 7;
  const angle = (column - 3 + (row % 2 ? 0.35 : -0.1)) * 17.2;
  return {
    transform: `rotateY(${-angle}deg) translateZ(-1180px) translateY(${(row - 1.35) * 224}px)`,
    '--b': (1 - Math.abs(angle) / 190).toFixed(2),
    '--in': `${Math.round(Math.hypot(column - 3, row - 1) * 70)}ms`,
  };
}

export default function Wall() {
  const look = useRef(null);

  // Look around with the mouse. The loop stops once the wall has caught up.
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    const opening = look.current.closest('.opening');
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    const step = () => {
      now.x += (target.x - now.x) * 0.06;
      now.y += (target.y - now.y) * 0.06;
      look.current.style.transform = `rotateY(${now.x}deg) rotateX(${now.y}deg)`;
      const moving = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.01;
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const follow = (event) => {
      target.x = (event.clientX / innerWidth - 0.5) * 7;
      target.y = (0.5 - event.clientY / innerHeight) * 4;
      if (!frame) frame = requestAnimationFrame(step);
    };
    opening.addEventListener('pointermove', follow);
    return () => {
      opening.removeEventListener('pointermove', follow);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="scene" aria-hidden="true">
      <div className="cam"><div className="look" ref={look}><div className="drift"><div className="ring">
        {SCREENS.map((name, index) => (
          <div className="screen" style={place(index)} key={name}><img src={WALL[name]} alt="" /></div>
        ))}
      </div></div></div></div>
    </div>
  );
}
