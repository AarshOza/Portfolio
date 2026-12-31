import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router';

import Icon from './Icon.jsx';
import SectionLink from './SectionLink.jsx';

const SECTIONS = [['projects', 'Projects'], ['about', 'About'], ['contact', 'Contact']];

function currentSection() {
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) return 'contact';
  return SECTIONS.map(([id]) => id)
    .findLast((id) => document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.45);
}

function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const other = theme === 'dark' ? 'light' : 'dark';
  const change = () => {
    document.documentElement.dataset.theme = other;
    setTheme(other);
    try {
      localStorage.setItem('theme', other);
    } catch {
      // Storage is blocked: the choice lasts until the page is closed.
    }
  };
  return (
    <button className="icon" onClick={change} aria-label={`Use ${other} mode`}>
      <Icon d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4">
        <circle cx="12" cy="12" r="4" />
      </Icon>
    </button>
  );
}

export default function Header() {
  const location = useLocation();
  const { pathname } = location;
  const type = useNavigationType();
  const menu = useRef(null);
  const [solid, setSolid] = useState(false);
  const [section, setSection] = useState();

  // The bar is clear over the opening artwork, solid after it, and marks where you are.
  useEffect(() => {
    const update = () => {
      const opening = document.querySelector('.opening');
      setSolid(!opening || scrollY > opening.offsetHeight - 80);
      setSection(opening ? currentSection() : pathname.startsWith('/projects/') ? 'projects' : undefined);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => {
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
    };
  }, [pathname]);

  // After a section link, Tab continues from that section.
  useEffect(() => {
    if (type !== 'POP' && location.hash) document.getElementById(location.hash.slice(1))?.focus({ preventScroll: true });
  }, [location, type]);

  const links = SECTIONS.map(([id, label]) => (
    <SectionLink
      key={id}
      to={`/#${id}`}
      aria-current={section === id ? 'true' : undefined}
      onClick={() => menu.current.matches(':popover-open') && menu.current.hidePopover()}
    >
      {label}
    </SectionLink>
  ));

  return (
    <>
      <header className={solid ? 'bar solid' : 'bar'}>
        <SectionLink className="wide home" to="/">Aarsh Oza</SectionLink>
        <nav aria-label="Main">{links}</nav>
        <div className="tools">
          <ThemeButton />
          <button className="icon burger" popoverTarget="menu" aria-label="Menu"><Icon d="M4 8h16M4 16h16" /></button>
        </div>
      </header>
      <nav id="menu" ref={menu} popover="auto" aria-label="Menu">{links}</nav>
    </>
  );
}
