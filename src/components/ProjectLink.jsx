import { useLayoutEffect, useState } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router';

// The poster next to a link: inside a tile, or behind the section the link sits in.
const posterOf = (link) => (link.querySelector('.art') ? link : link.closest('.own')).querySelector('.art');

// Only one poster at a time may carry the name that makes it grow into the next page.
function markPoster(poster) {
  document.querySelectorAll('.art').forEach((art) => { art.style.viewTransitionName = art === poster ? 'poster' : 'none'; });
}

// Tiles sit in rows that scroll sideways.
const rowOf = (link) => link.closest('.tiles, .row');

let opener; // the link used to leave the home page, and how far its row was scrolled

// Going back home puts the focus on that link and its row where it was.
export function useReturnToOpener() {
  const type = useNavigationType();
  useLayoutEffect(() => {
    const link = type === 'POP' && opener && document.getElementById(opener.id);
    if (!link) return;
    const row = rowOf(link);
    if (row) row.scrollLeft = opener.left;
    markPoster(posterOf(link));
    link.focus({ preventScroll: true });
  }, []); // on arrival only, not on Back between two sections
}

// Give it an id on the home page, so Back can find it again.
export default function ProjectLink({ project, id, ...props }) {
  const { pathname, state } = useLocation();
  // Steps from the home page, so Back can return there. Unknown when a project was opened directly.
  const depth = pathname === '/' ? 1 : state?.depth && state.depth + 1;
  const [pointer, setPointer] = useState(false);
  return (
    <Link
      {...props}
      id={id}
      to={`/projects/${project}`}
      state={{ depth }}
      viewTransition={pointer} // the keyboard switches at once
      onPointerDown={() => setPointer(true)}
      onKeyDown={() => setPointer(false)}
      onClick={({ currentTarget }) => {
        markPoster(posterOf(currentTarget));
        if (id) opener = { id, left: rowOf(currentTarget)?.scrollLeft };
      }}
    />
  );
}
