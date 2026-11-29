// "Aries and Pisces" observatory show.
import { conSegs, radec } from './common.js';

const EQUINOX = radec(0, 0);

export default {
  id: 'aries', title: 'Aries & Pisces', subtitle: 'The Ram, the Fishes and the start of spring', icon: '🐏', mood: 'wonder', minutes: 6,
  related: ['cAri', 'cPsc', 'Hamal', 'Sheratan', 'Mesarthim', 'Alrescha'],
  outro: 'On autumn evenings, look below Andromeda for a short bent line of three stars. That is the Ram’s head, with Hamal the brightest.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Hamal'), { name: { value: 'Aries' } }),
  chapters: [
    {
      title: 'The Golden Ram',
      async run(S) {
        const h = S.star('Hamal'), sh = S.star('Sheratan'), me = S.star('Mesarthim');
        S.dim(0.7, 2);
        await Promise.all([S.title('Aries & Pisces', 'The Ram, the Fishes and the start of spring', 'SkyLens Observatory presents'), S.fly({ to: [h, sh, me], fov: 30, sec: 5 })]);
        await S.sayWhile('Meet Aries, the Ram. Its main stars are just a short, bent line of three, marking the Ram’s head and horns.', S.lines('a', conSegs(S, 'Ari'), { dur: 3 }));
        S.labels('n', [{ at: h, text: 'Hamal', sub: 'the head of the ram' }, { at: sh, text: 'Sheratan' }, { at: me, text: 'Mesarthim', sub: 'a pretty double star' }], { stagger: 0.4, size: 15 });
        S.cards([{ icon: '🐏', title: 'The Golden Fleece', text: 'Sought by Jason and the Argonauts' }, { icon: '🟠', title: 'Hamal', text: 'An orange giant, 66 light-years away' }]);
        await S.say('In Greek myth, this was a magical flying ram with a coat of gold. Its Golden Fleece became the great prize hunted by Jason and the Argonauts.');
        await S.say('Its brightest star, Hamal, is an orange giant sixty six light years away. Mesarthim, the faintest of the three, splits into a beautiful pair of matching white stars in a small telescope.');
      },
    },
    {
      title: 'The Fishes',
      async run(S) {
        const al = S.star('Alrescha');
        await S.fly({ to: S.con('Psc'), fov: 80, sec: 4 });
        await S.sayWhile('Next door swim the Fishes, Pisces: two fish tied together by long cords, joined at a knot.', S.lines('p', conSegs(S, 'Psc'), { color: '#6fd3ff', dur: 4 }));
        S.labels('n', [{ at: al, text: 'Alrescha', sub: 'the knot' }], { size: 15 });
        S.cards([{ icon: '🐟', title: 'Aphrodite and Eros', text: 'Turned into fish to escape a monster' }, { icon: '⭕', title: 'The Circlet', text: 'A ring of stars below Pegasus' }, { icon: '🪢', title: 'Alrescha', text: '“The cord” in Arabic' }]);
        await S.say('In one story, the goddess Aphrodite and her son Eros escaped the monster Typhon by turning into fish and diving into a river, tying themselves together so they would not be separated. The star at the knot is Alrescha, which means the cord.');
        await S.say('Pisces is faint, but one part is easy to spot from a dark site: a ring of stars called the Circlet, just below the Great Square of Pegasus.');
      },
    },
    {
      title: 'Where Spring Begins',
      async run(S) {
        const h = S.star('Hamal');
        S.lines('p', conSegs(S, 'Psc'), { color: '#6fd3ff', dur: 0.5 }); S.lines('a', conSegs(S, 'Ari'), { dur: 0.5 });
        await S.fly({ to: [EQUINOX, h], fov: 60, sec: 3 });
        S.halo('eq', [EQUINOX], { color: '#7cffc4', r: 20 }); S.labels('eql', [{ at: EQUINOX, text: 'March equinox point', sub: 'where the Sun is in March' }], { color: '#7cffc4', size: 15 });
        S.cards([{ icon: '🌱', title: 'The First Point of Aries', text: 'Where the Sun crosses the equator in March' }, { icon: '🌀', title: 'It drifts', text: 'One full circle in 26,000 years' }, { icon: '🐟', title: 'Now in Pisces', text: 'Heading for Aquarius around 2600 AD' }]);
        await S.say('Here is a point that matters to every astronomer. Each March, at the spring equinox, the Sun crosses the celestial equator heading north. Astronomers measure the positions of every star from that point.');
        await S.say('Two thousand years ago it was in Aries, so it is still called the First Point of Aries. But Earth’s slow wobble has dragged it into Pisces, where it sits today. In about six hundred years it will move into Aquarius, the real dawning of the Age of Aquarius.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What did the golden ram leave behind?', options: ['The Golden Fleece', 'A golden apple', 'A crown'], answer: 0, explain: 'Hunted by Jason and the Argonauts.' },
          { q: 'What ties the two Fishes together?', options: ['A chain', 'A cord, with a knot at Alrescha', 'A net'], answer: 1, explain: 'Alrescha means the cord.' },
          { q: 'In which constellation is the March equinox point today?', options: ['Aries', 'Pisces', 'Virgo'], answer: 1, explain: 'It drifted out of Aries.' },
        ]);
      },
    },
  ],
};
