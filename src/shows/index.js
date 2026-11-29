import bigdipper from './bigdipper.js';
import saturn from './saturn.js';
export const SHOWS = [bigdipper, saturn];
// Show related to an object (by id, star proper name, or constellation id).
export function showFor(o) {
  if (!o) return null;
  return SHOWS.find((s) => s.related.includes(o.id) || (o.proper && s.related.includes(o.proper))) || null;
}
