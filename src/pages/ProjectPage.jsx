import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import Art from '../components/Art.jsx';
import Icon, { LEFT } from '../components/Icon.jsx';
import Tile from '../components/Tile.jsx';
import { flatName, PROJECTS } from '../data/projects.js';
import { SCREENS } from '../images.js';
import NotFoundPage from './NotFoundPage.jsx';

const KEYS = Object.keys(PROJECTS);

function Project({ id }) {
  const project = PROJECTS[id];
  const name = flatName(id);
  const next = [1, 2].map((step) => KEYS[(KEYS.indexOf(id) + step) % KEYS.length]);
  const back = useRef(null);
  const gallery = useRef(null);
  const navigate = useNavigate();
  const { key, state } = useLocation();
  const leaving = useRef(false);

  const leave = () => {
    if (leaving.current) return; // a second press would go back past the home page
    leaving.current = true;
    navigate(state?.depth ? -state.depth : '/');
  };

  useEffect(() => {
    document.title = `${name} | Aarsh Oza`;
    if (key !== 'default') back.current.focus({ preventScroll: true }); // not on the first page of a visit
  }, [name, key]);

  useEffect(() => {
    const onKey = (event) => {
      const menuOpen = document.querySelector('#menu').matches(':popover-open');
      if (event.key === 'Escape' && !menuOpen) back.current.click();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const showScreens = () => gallery.current.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });

  return (
    <main>
      <section className="own hero" style={{ background: project.ground }}>
        <button className="back" ref={back} onClick={leave}><Icon d={LEFT} />Back to projects</button>
        <Art id={id} />
        <div className="copy">
          <h1 className={`mark m-${id}`}>{project.name}</h1>
          <p className="meta">{project.meta}</p>
          <p>{project.line}</p>
          <div className="btns">
            {project.live && <a className="btn" href={project.live} target="_blank" rel="noopener">Visit the site</a>}
            <button className={project.live ? 'btn ghost' : 'btn'} onClick={showScreens}>See the screens</button>
          </div>
        </div>
      </section>

      <div className="body">
        <section className="gallery" ref={gallery}>
          <h2 className="small">Screens</h2>
          <div className="screens" tabIndex={0} role="region" aria-label={`${name} screens`}>
            {project.screens.map(([file, caption]) => (
              <figure key={file}>
                <img src={SCREENS[file]} alt={`${name}: ${caption}`} />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="built">
          <div>
            <h2>{project.heading}</h2>
            <p>{project.about}</p>
          </div>
          <dl>
            {[['My part', project.part], ...project.facts].map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="small">Next projects</h2>
          <div className="next">{next.map((key) => <Tile project={key} key={key} />)}</div>
        </section>
      </div>
    </main>
  );
}

export default function ProjectPage() {
  const { id } = useParams();
  return Object.hasOwn(PROJECTS, id) ? <Project id={id} key={id} /> : <NotFoundPage />;
}
