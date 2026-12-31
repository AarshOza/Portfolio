import { useLayoutEffect, useState } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router';

// The poster next to a link: inside a tile, or behind the section the link sits in.
const posterOf = (link) => (link.querySelector('.art') ? link : link.closest('.own')).querySelector('.art');

// Only one poster at a time may carry the name that makes it grow into the next page.
function markPoster(poster) {
  document.querySelectorAll('.art').forEach((art) => { art.style.viewTransitionName = art === poster ? 'poster' : 'none'; });
}

let openerId;

// Going back home puts the focus on the link that was used to leave.
export function useReturnToOpener() {
  const type = useNavigationType();
  useLayoutEffect(() => {
    const opener = type === 'POP' && openerId && document.getElementById(openerId);
    if (!opener) return;
    markPoster(posterOf(opener));
    opener.focus({ preventScroll: true });
  }, [type]);
}

// Give it an id on the home page, so Back can find it again.
export default function ProjectLink({ project, id, ...props }) {
  const depth = useLocation().state?.depth ?? 0;
  const [pointer, setPointer] = useState(false);
  return (
    <Link
      {...props}
      id={id}
      to={`/projects/${project}`}
      state={{ depth: depth + 1 }}
      viewTransition={pointer} // the keyboard switches at once
      onPointerDown={() => setPointer(true)}
      onKeyDown={() => setPointer(false)}
      onClick={(event) => {
        markPoster(posterOf(event.currentTarget));
        if (id) openerId = id;
      }}
    />
  );
}
