// "Capricornus and Aquarius" observatory show.
import { conSegs, radec, starB } from './common.js';

const HELIX = radec(337.41, -20.84), NEPTUNE1846 = radec(327.5, -13.4);

export default {
  id: 'capricornus', title: 'Capricornus & Aquarius', subtitle: 'The Sea-Goat and the Water Bearer', icon: '🌊', mood: 'cosmic', minutes: 7,
  related: ['cCap', 'cAqr', 'Deneb Algedi', 'Dabih', 'Algedi', 'Sadalsuud', 'Sadalmelik', 'Skat', 'M2', 'M30'],
  outro: 'On autumn evenings, look low in the south for the Sea-Goat’s smiling triangle, with the Water Bearer’s jar above and to the left.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Deneb Algedi'), { name: { value: 'Capricornus' } }),
  chapters: [
    {
      title: 'The Sea-Goat',
      async run(S) {
        const dn = S.star('Deneb Algedi'), db = S.star('Dabih'), al = S.star('Algedi');
        S.dim(0.7, 2);
        await Promise.all([S.title('Capricornus & Aquarius', 'The Sea-Goat and the Water Bearer', 'SkyLens Observatory presents'), S.fly({ to: S.con('Cap'), fov: 62, sec: 5 })]);
        await S.sayWhile('Meet Capricornus, the Sea-Goat, a creature with the front of a goat and the tail of a fish. Its faint stars make a big triangle, often described as a wide, lopsided smile.', S.lines('c', conSegs(S, 'Cap'), { dur: 4 }));
        S.labels('n', [{ at: dn, text: 'Deneb Algedi', sub: 'the goat’s tail' }, { at: db, text: 'Dabih' }, { at: al, text: 'Algedi', sub: 'a naked-eye double' }], { stagger: 0.4, size: 14 });
        S.cards([{ icon: '🏺', title: 'Over 3,000 years old', text: 'A goat-fish in Babylonian records' }, { icon: '🌍', title: 'The Tropic of Capricorn', text: 'Named when the December Sun stood here' }]);
        await S.say('The Sea-Goat is one of the oldest constellations of all. Babylonian astronomers drew a goat-fish here more than three thousand years ago, linked to Ea, their god of fresh water and wisdom.');
        await S.say('Two thousand years ago, the Sun stood here at the December solstice, so the southern line on Earth where the Sun can shine straight overhead is called the Tropic of Capricorn.');
        await S.say('Look closely at Algedi, at the goat’s horn. Sharp eyes see two stars. They are not a true pair: one is about a hundred light years away, the other more than five times farther.');
      },
    },
    {
      title: 'The Water Bearer',
      async run(S) {
        const sm = S.star('Sadalmelik'), ss = S.star('Sadalsuud');
        await S.fly({ to: S.con('Aqr'), fov: 70, sec: 4 });
        await S.sayWhile('Above the Sea-Goat is Aquarius, the Water Bearer, pouring a stream of water from a jar. The stream flows down toward the bright star Fomalhaut, in the mouth of the Southern Fish.', S.lines('a', conSegs(S, 'Aqr'), { color: '#6fd3ff', dur: 4 }));
        S.labels('n', [{ at: sm, text: 'Sadalmelik', sub: 'luck of the king' }, { at: ss, text: 'Sadalsuud', sub: 'luckiest of the lucky' }], { stagger: 0.4, size: 14 });
        S.cards([{ icon: '🌊', title: 'The Sea', text: 'A region full of watery constellations' }, { icon: '🏺', title: 'The Water Jar', text: 'A little Y of stars' }, { icon: '🌧️', title: 'The rainy season', text: 'The Sun passed here in Babylon’s rains' }]);
        await S.say('This part of the sky is sometimes called the Sea, because it is full of watery figures: the Sea-Goat, the Water Bearer, the Fishes, the Southern Fish, the Whale and the Dolphin. Long ago, the Sun passed through here during the rainy season.');
        await S.say('The stars at the Water Bearer’s shoulders have lovely Arabic names: Sadalmelik, the luck of the king, and Sadalsuud, the luckiest of the lucky.');
      },
    },
    {
      title: 'Where Neptune Was Found',
      async run(S) {
        S.lines('a', conSegs(S, 'Aqr'), { color: '#6fd3ff', dur: 0.5 }); S.lines('c', conSegs(S, 'Cap'), { dur: 0.5 });
        await S.fly({ to: [NEPTUNE1846, S.star('Deneb Algedi')], fov: 30, sec: 3 });
        S.halo('n', [NEPTUNE1846], { color: '#7fa8ff', r: 18 }); S.labels('nl', [{ at: NEPTUNE1846, text: 'Neptune, 1846', sub: 'found by math, near here' }], { color: '#9fbfff', size: 15 });
        S.cards([{ icon: '🧮', title: 'September 23, 1846', text: 'Johann Galle finds Neptune' }, { icon: '🎯', title: 'Predicted by Le Verrier', text: 'Within about one degree' }]);
        await S.say('On the night of September twenty third, 1846, Johann Galle aimed his telescope at this spot, where the mathematician Le Verrier had predicted a new planet must be. Within an hour he found Neptune, close to the border of the Sea-Goat and the Water Bearer.');
      },
    },
    {
      title: 'The Eye in the Sky',
      async run(S) {
        S.lines('a', conSegs(S, 'Aqr'), { color: '#6fd3ff', dur: 0.5 });
        await S.fly({ to: HELIX, fov: 14, sec: 3 });
        S.halo('h', [HELIX], { color: '#9fffe0', r: 26 }); S.labels('hl', [{ at: HELIX, text: 'Helix Nebula', sub: 'NGC 7293' }], { color: '#9fffe0', size: 16 });
        S.cards([{ icon: '👁️', title: 'The Helix Nebula', text: 'Nicknamed the Eye of God' }, { icon: '📏', title: '~650 light-years', text: 'One of the closest of its kind' }, { icon: '☄️', title: 'The Eta Aquariids', text: 'Meteors from Halley’s Comet, each May' }]);
        await S.say('In Aquarius floats the Helix Nebula, one of the closest dying star shells to Earth, about six hundred fifty light years away. In telescope photos it looks like a giant glowing eye, and it is often nicknamed the Eye of God.');
        await S.say('Every May, meteors seem to fly out of Aquarius. These are the Eta Aquariids, tiny bits of dust shed by Halley’s Comet on its long journeys around the Sun.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What is a sea-goat?', options: ['A goat with a fish’s tail', 'A goat that swims', 'A seal'], answer: 0, explain: 'One of the oldest constellations.' },
          { q: 'Which planet was discovered near here in 1846?', options: ['Uranus', 'Neptune', 'Pluto'], answer: 1, explain: 'Found where Le Verrier predicted.' },
          { q: 'Which comet makes the Eta Aquariid meteors?', options: ['Halley’s Comet', 'Comet Swift–Tuttle', 'Comet Hale–Bopp'], answer: 0, explain: 'Every May.' },
        ]);
      },
    },
  ],
};
