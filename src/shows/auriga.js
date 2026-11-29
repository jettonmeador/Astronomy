// "Auriga" observatory show.
import { conSegs } from './common.js';

const NAMES = ['Capella', 'Menkalinan', 'Mahasim', 'Hassaleh', 'Elnath', 'Almaaz', 'Haedus'];
function chariot(S) { const s = Object.fromEntries(NAMES.map((n) => [n, S.star(n)])); return { s, list: NAMES.map((n) => s[n]), segs: conSegs(S, 'Aur') }; }

export default {
  id: 'auriga', title: 'Auriga', subtitle: 'The Charioteer and the Goat Star', icon: '🐐', mood: 'wonder', minutes: 7,
  related: ['cAur', 'Capella', 'Menkalinan', 'Mahasim', 'Hassaleh', 'Almaaz', 'Haedus', 'M36', 'M37', 'M38'],
  outro: 'On winter evenings, look high overhead for brilliant yellow Capella, with a little triangle of “Kids” beside it.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Capella'), { name: { value: 'Auriga' } }),
  chapters: [
    {
      title: 'The Charioteer',
      async run(S) {
        const C = chariot(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Auriga', 'The Charioteer and the Goat Star', 'SkyLens Observatory presents'), S.fly({ to: C.list, fov: 50, sec: 5 })]);
        await S.sayWhile('Meet Auriga, the Charioteer, a big pentagon of stars high overhead on winter evenings, between Perseus and the Twins.', S.lines('c', C.segs, { dur: 4 }));
        S.labels('n', [C.s.Capella, C.s.Menkalinan, C.s.Mahasim, C.s.Hassaleh, C.s.Elnath].map((o) => ({ at: o, text: o.proper })), { stagger: 0.4 });
        S.cards([{ icon: '🐂', title: 'A shared star', text: 'Elnath is also the tip of Taurus’s horn' }, { icon: '🏛️', title: 'Erichthonius', text: 'Legendary king who invented the chariot' }]);
        await S.say('The Greeks saw a charioteer, often said to be Erichthonius, a king of Athens who invented the four horse chariot. Strangely, he is pictured without a chariot, but carrying a goat on his shoulder and her baby goats in his arm.');
        await S.say('The bottom corner of the pentagon, Elnath, is shared with Taurus: it is also the tip of the Bull’s northern horn.');
      },
    },
    {
      title: 'Capella, the Goat Star',
      async run(S) {
        const C = chariot(S); const c = C.s.Capella;
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 45, sec: 2 });
        await S.say('The Charioteer’s brightest star is easy to spot. It’s one of the brightest in the whole sky, glowing a warm yellow.');
        const hit = await S.askTap({ prompt: 'Tap the brightest star of the Charioteer', answer: c, radius: 50, hint: 'A brilliant yellow star at one corner of the pentagon.' });
        await S.fly({ to: c, fov: 16, sec: 3 });
        S.halo('cp', [c], { color: '#fff1b8', r: 24 }); S.labels('cl', [{ at: c, text: 'Capella', sub: 'the little she-goat' }], { color: '#fff1b8', size: 17 });
        if (hit) await S.say('Right: that’s Capella.'); else await S.say('Here it is: Capella.');
        S.cards([{ icon: '🐐', title: '“Little she-goat”', text: 'The goat Amalthea, who nursed baby Zeus' }, { icon: '👯', title: 'Two yellow giants', text: 'Orbiting each other every 104 days' }, { icon: '📏', title: '43 light-years', text: 'Plus two faint red dwarfs farther out' }]);
        await S.say('Capella means little she goat. In myth it is Amalthea, the goat who nursed the infant Zeus. Once, Zeus accidentally broke off one of her horns, and it became the horn of plenty, overflowing with food.');
        await S.say('Capella looks like one star, but it is really two yellow giant stars circling each other every hundred and four days, about forty three light years away. Together they shine with about a hundred and fifty times the light of our Sun.');
      },
    },
    {
      title: 'The Kids',
      async run(S) {
        const C = chariot(S); const e = C.s.Almaaz, h = C.s.Haedus;
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: [C.s.Capella, e, h], fov: 14, sec: 3 });
        S.halo('k', [e, h], { color: '#ffd166', r: 16 });
        S.labels('kl', [{ at: e, text: 'Almaaz', sub: 'eclipsed for 2 years' }, { at: h, text: 'Haedus', sub: 'one of the Kids' }], { color: '#ffe7b0', size: 14 });
        S.cards([{ icon: '🐐', title: 'The Kids', text: 'A small triangle beside Capella' }, { icon: '🌑', title: 'A 27-year mystery', text: 'Almaaz fades every 27 years' }, { icon: '💿', title: 'Eclipsed by a dark disk', text: 'Last in 2009–2011' }]);
        await S.say('Next to Capella is a small, narrow triangle of stars called the Kids, the goat’s babies.');
        await S.say('One of them, Almaaz, hides one of the strangest stories in the sky. Every twenty seven years, it fades for nearly two years. Astronomers puzzled over it for almost two centuries.');
        await S.say('The answer: a companion star wrapped in a huge, dark disk of dust passes in front of it, a disk several times wider than Earth’s orbit around the Sun. The last eclipse ran from 2009 to 2011. The next starts around 2036.');
      },
    },
    {
      title: 'Three Clusters',
      async run(S) {
        const C = chariot(S); const m36 = S.dso('M36'), m37 = S.dso('M37'), m38 = S.dso('M38');
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: [m36, m37, m38], fov: 18, sec: 3 });
        S.halo('m', [m36, m37, m38], { color: '#9fffe0', r: 16 });
        S.labels('ml', [{ at: m36, text: 'M36' }, { at: m37, text: 'M37' }, { at: m38, text: 'M38' }], { color: '#9fffe0', size: 14 });
        S.cards([{ icon: '🔭', title: 'Binocular favorites', text: 'Three star clusters in a row' }, { icon: '📏', title: '~3,500 to 4,500 ly', text: 'Each with dozens to hundreds of stars' }, { icon: '✨', title: 'M37 is the richest', text: 'Hundreds of stars, like scattered sugar' }]);
        await S.say('Auriga lies in the winter Milky Way, and inside its pentagon are three star clusters in a neat row: M36, M37 and M38. In binoculars they look like three small fuzzy patches.');
        await S.say('A small telescope turns each into a glittering swarm. M37 is the richest, with hundreds of stars sprinkled like sugar. Each cluster is a family of stars born together, thousands of light years away.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const C = chariot(S);
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 50, sec: 2 });
        await S.say('Let’s fly out and see the Charioteer in three dimensions.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars: C.list, segs: [] });
        S.remove('c');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 1.6, fov: 50 });
        S.cards([{ icon: '🟡', title: 'Capella: 43 ly', text: 'Practically next door' }, { icon: '📏', title: 'Pentagon: 80 to 500 ly', text: 'The other corners' }, { icon: '🌌', title: 'Almaaz: ~2,000 ly', text: 'A distant supergiant' }]);
        await S.sayWhile('Capella is close, just forty three light years. The other corners of the pentagon range from about eighty to five hundred light years. And little Almaaz, which looks faint, is a supergiant around two thousand light years away.', st.orbit(140, 9));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What does Capella mean?', options: ['Little she-goat', 'Chariot wheel', 'Golden eye'], answer: 0, explain: 'The goat Amalthea.' },
          { q: 'How many stars make up Capella’s bright light?', options: ['One', 'Two yellow giants', 'Ten'], answer: 1, explain: 'Circling every 104 days.' },
          { q: 'Which star is shared by Auriga and Taurus?', options: ['Capella', 'Elnath', 'Aldebaran'], answer: 1, explain: 'The tip of the Bull’s horn.' },
          { q: 'Why does Almaaz fade every 27 years?', options: ['It runs out of fuel', 'A dark dusty disk passes in front', 'Earth’s orbit blocks it'], answer: 1, explain: 'A disk several times wider than Earth’s orbit.' },
        ]);
      },
    },
  ],
};
