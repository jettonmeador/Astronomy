import bigdipper from './bigdipper.js';
import orion from './orion.js';
import taurus from './taurus.js';
import cassiopeia from './cassiopeia.js';
import moon from './moon.js';
import saturn from './saturn.js';
import jupiter from './jupiter.js';
import mars from './mars.js';

// Grouped for the Shows menu.
export const GROUPS = [
  ['Constellations', [bigdipper, orion, taurus, cassiopeia]],
  ['Moon & planets', [moon, jupiter, saturn, mars]],
];
export const SHOWS = GROUPS.flatMap(([, list]) => list);
// Show related to an object (by id, star proper name, or constellation id).
export function showFor(o) {
  if (!o) return null;
  return SHOWS.find((s) => s.related.includes(o.id) || (o.proper && s.related.includes(o.proper))) || null;
}
