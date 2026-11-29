import bigdipper from './bigdipper.js';
import orion from './orion.js';
import taurus from './taurus.js';
import cassiopeia from './cassiopeia.js';
import scorpius from './scorpius.js';
import leo from './leo.js';
import summer from './summer.js';
import gemini from './gemini.js';
import canismajor from './canismajor.js';
import ursaminor from './ursaminor.js';
import andromeda from './andromeda.js';
import perseus from './perseus.js';
import sagittarius from './sagittarius.js';
import bootes from './bootes.js';
import auriga from './auriga.js';
import crux from './crux.js';
import hercules from './hercules.js';
import draco from './draco.js';
import ophiuchus from './ophiuchus.js';
import cancer from './cancer.js';
import aries from './aries.js';
import capricornus from './capricornus.js';
import coronaborealis from './coronaborealis.js';
import carina from './carina.js';
import cetus from './cetus.js';
import lepus from './lepus.js';
import magellanic from './magellanic.js';
import hydra from './hydra.js';
import libra from './libra.js';
import coma from './coma.js';
import delphinus from './delphinus.js';
import fomalhaut from './fomalhaut.js';
import scutum from './scutum.js';
import procyon from './procyon.js';
import triangulum from './triangulum.js';
import lynx from './lynx.js';
import ara from './ara.js';
import lacaille from './lacaille.js';
import octans from './octans.js';
import sun from './sun.js';
import moon from './moon.js';
import mercury from './mercury.js';
import venus from './venus.js';
import mars from './mars.js';
import jupiter from './jupiter.js';
import saturn from './saturn.js';
import uranus from './uranus.js';
import neptune from './neptune.js';
import kidsmoon from './kidsmoon.js';
import kidsbear from './kidsbear.js';
import kidsplanets from './kidsplanets.js';

// Grouped for the Shows menu.
export const GROUPS = [
  ['Sun, Moon & planets', [sun, moon, mercury, venus, mars, jupiter, saturn, uranus, neptune]],
  ['Constellations', [bigdipper, ursaminor, draco, cassiopeia, perseus, andromeda, triangulum, aries, cetus, taurus, orion, lepus, canismajor, procyon, gemini, auriga, lynx, cancer, leo, hydra, coma, bootes, libra, coronaborealis, hercules, ophiuchus, scorpius, sagittarius, scutum, summer, delphinus, capricornus, fomalhaut, lacaille, crux, carina, ara, magellanic, octans]],
  ['Kids’ corner', [kidsmoon, kidsbear, kidsplanets]],
];
export const SHOWS = GROUPS.flatMap(([, list]) => list);
// Show related to an object (by id, star proper name, or constellation id).
export function showFor(o) {
  if (!o) return null;
  return SHOWS.find((s) => s.related.includes(o.id) || (o.proper && s.related.includes(o.proper))) || null;
}
