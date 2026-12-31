import { useId } from 'react';

import { ART } from '../art.js';

// The SVG is our own, from art.js. Its clip path needs an id that is unique on the page.
export default function Art({ id, align = 'xMidYMid' }) {
  const lens = useId();
  const svg = ART[id].replaceAll('lens-ID', lens).replace('xMidYMid', align);
  return <span dangerouslySetInnerHTML={{ __html: svg }} />;
}
