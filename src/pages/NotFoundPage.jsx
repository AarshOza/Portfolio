import { useEffect } from 'react';
import { Link } from 'react-router';

export default function NotFoundPage() {
  useEffect(() => { document.title = 'Page not found | Aarsh Oza'; }, []);
  return (
    <main className="missing">
      <h1 className="wide">Page not found</h1>
      <p>There is nothing at this address.</p>
      <Link className="btn" to="/">Go to the home page</Link>
    </main>
  );
}
