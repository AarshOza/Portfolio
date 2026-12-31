import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';

const root = document.documentElement;

// A link to a part of the home page. It glides there from the home page and jumps there from any other.
export default function SectionLink({ onClick, ...props }) {
  const location = useLocation();
  useEffect(() => root.classList.remove('smooth'), [location]);
  return (
    <Link
      {...props}
      onClick={(event) => {
        const newTab = event.metaKey || event.ctrlKey || event.shiftKey;
        if (location.pathname === '/' && !newTab) root.classList.add('smooth');
        onClick?.();
      }}
    />
  );
}
