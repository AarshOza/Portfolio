const byName = (files) => Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url]));

export const SCREENS = byName(import.meta.glob('./assets/screens/*.webp', { eager: true, query: '?url', import: 'default' }));
// The same screenshots, small, for the opening wall.
export const WALL = byName(import.meta.glob('./assets/wall/*.webp', { eager: true, query: '?url', import: 'default' }));
