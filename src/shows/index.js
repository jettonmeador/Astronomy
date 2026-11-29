import bigdipper from './bigdipper.js';
import orion from './orion.js';
import taurus from './taurus.js';
import cassiopeia from './cassiopeia.js';
import scorpius from './scorpius.js';
import leo from './leo.js';
import summer from './summer.js';
import gemini from './gemini.js';
import canismajor from './canismajor.js';
import sun from './sun.js';
import moon from './moon.js';
import mercury from './mercury.js';
import venus from './venus.js';
import mars from './mars.js';
import jupiter from './jupiter.js';
import saturn from './saturn.js';
import uranus from './uranus.js';
import neptune from './neptune.js';

// Grouped for the Shows menu.
export const GROUPS = [
  ['Constellations', [bigdipper, orion, taurus, cassiopeia, scorpius, leo, summer, gemini, canismajor]],
  ['Sun, Moon & planets', [sun, moon, mercury, venus, mars, jupiter, saturn, uranus, neptune]],
];
export const SHOWS = GROUPS.flatMap(([, list]) => list);
// Show related to an object (by id, star proper name, or constellation id).
export function showFor(o) {
  if (!o) return null;
  return SHOWS.find((s) => s.related.includes(o.id) || (o.proper && s.related.includes(o.proper))) || null;
}
