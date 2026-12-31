export const LEFT = 'm15 6-6 6 6 6';
export const RIGHT = 'm9 6 6 6-6 6';

export default function Icon({ d, children }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{children}<path d={d} /></svg>;
}
