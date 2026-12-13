export const SITE_NAME = 'Bite';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3001').replace(/\/$/, '');
export const SITE_TAGLINE = 'Watch the dish before you chase it';
export const SITE_DESCRIPTION =
  'Bite is a video feed of food from local restaurants. Watch dishes being made, like what looks good, save it for later and visit the restaurant behind it.';

const photo = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;

/** Marketing imagery for the landing and auth pages. Replace with your own assets. */
export const PHOTOS = {
  pizza: photo('1565299624946-b28f40a0ae38'),
  bowl: photo('1512621776951-a57141f2eefd'),
  grill: photo('1555939594-58d7cb561ad1'),
  pancakes: photo('1567620905732-2d1ec7ab7445', 1400),
};
