// "Leo" observatory show.
import { conSegs } from './common.js';

const NAMES = ['Regulus', 'Algieba', 'Zosma', 'Denebola', 'Chertan'];
function lion(S) { const s = Object.fromEntries(NAMES.map((n) => [n, S.star(n)])); return { s, list: NAMES.map((n) => s[n]), segs: conSegs(S, 'Leo') }; }

export default {
  id: 'leo', title: 'Leo', subtitle: 'The Lion of spring', icon: '🦁', mood: 'wonder', minutes: 7,
  related: ['cLeo', 'Regulus', 'Denebola', 'Algieba', 'Zosma', 'Chertan', 'M65', 'M66'],
  outro: 'On spring evenings look high in the south for a backwards question mark. That is the Lion’s mane, with Regulus at its base.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Regulus'), { name: { value: 'Leo' } }),
  chapters: [
    {
      title: 'The Lion',
      async run(S) {
        const C = lion(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Leo', 'The Lion of spring', 'SkyLens Observatory presents'), S.fly({ to: C.list, fov: 55, sec: 5 })]);
        await S.sayWhile('Meet Leo, the Lion, the great sign of spring. Picture a lion lying down like the Sphinx, its head and mane to the west and its tail to the east.', S.lines('c', C.segs, { dur: 4 }));
        S.labels('n', C.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.4 });
        S.cards([{ icon: '🌸', title: 'A spring constellation', text: 'High in the south in April' }, { icon: '🛤️', title: 'On the zodiac', text: 'The Sun, Moon and planets pass through' }]);
        await S.say('In Greek myth, this is the Nemean Lion, whose golden hide no weapon could pierce. Defeating it was the first of the twelve labors of Hercules.');
        await S.say('Leo is one of the oldest constellations we know. The Babylonians saw a lion here, and so did the ancient Egyptians, perhaps because the Sun sat in these stars in midsummer, when lions came to the Nile to drink.');
      },
    },
    {
      title: 'The Sickle',
      async run(S) {
        const C = lion(S); const r = C.s.Regulus;
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: [r, C.s.Algieba], fov: 30, sec: 3 });
        await S.say('The Lion’s head and mane form a pattern called the Sickle, which looks like a backwards question mark. The dot at its bottom is the brightest star in Leo.');
        const hit = await S.askTap({ prompt: 'Tap the dot at the bottom of the backwards question mark', answer: r, radius: 50, hint: 'The brightest star in Leo, at the base of the Sickle.' });
        S.halo('r', [r], { color: '#cfe6ff', r: 24 }); S.labels('rl', [{ at: r, text: 'Regulus', sub: 'the little king' }], { size: 17 });
        if (hit) await S.say('You found Regulus, the heart of the Lion.'); else await S.say('Here it is: Regulus, the heart of the Lion.');
        S.cards([{ icon: '👑', title: '“Little king”', text: 'Named by Copernicus' }, { icon: '🌀', title: 'Spins in 16 hours', text: 'Bulging, nearly flinging itself apart' }, { icon: '🌙', title: 'Covered by the Moon', text: 'It sits almost on the ecliptic' }]);
        await S.say('Regulus means little king. It is a hot blue white star about seventy nine light years away, and it spins so fast, once every sixteen hours, that it bulges into an egg shape. A little faster and it would fly apart.');
        await S.say('Regulus sits almost exactly on the path of the Sun, Moon and planets, so the Moon often passes in front of it and hides it for a while.');
      },
    },
    {
      title: 'A Golden Double',
      async run(S) {
        const C = lion(S); const g = C.s.Algieba;
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: g, fov: 16, sec: 3 });
        S.halo('g', [g], { color: '#ffcf8a', r: 22 }); S.labels('gl', [{ at: g, text: 'Algieba', sub: 'a golden double star' }], { color: '#ffcf8a', size: 16 });
        S.cards([{ icon: '👯', title: 'Two golden giants', text: 'Orbiting every ~500 years' }, { icon: '🔭', title: 'Split with a small telescope', text: 'One of the finest doubles' }]);
        await S.say('In the Lion’s mane is Algieba. To your eye it is one star, but a small telescope splits it into two golden giants, circling each other about every five hundred years. It is one of the prettiest double stars in the sky.');
        await S.fly({ to: [C.s.Denebola, C.s.Zosma], fov: 30, sec: 3 });
        S.halo('d', [C.s.Denebola], { color: '#cfe6ff', r: 18 }); S.labels('dl', [{ at: C.s.Denebola, text: 'Denebola', sub: 'the lion’s tail' }]);
        await S.say('At the other end, Denebola marks the Lion’s tail. Its name comes from the Arabic for tail of the lion. It is one of the closest stars in Leo, just thirty six light years away.');
      },
    },
    {
      title: 'Galaxies and Meteors',
      async run(S) {
        const C = lion(S); const m65 = S.dso('M65'), m66 = S.dso('M66');
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: [C.s.Chertan, m66], fov: 14, sec: 3.5 });
        S.halo('t', [m65, m66], { color: '#9fffe0', r: 14 }); S.labels('tl', [{ at: m66, text: 'Leo Triplet', sub: 'three galaxies' }], { color: '#9fffe0', size: 16 });
        S.cards([{ icon: '🌌', title: 'The Leo Triplet', text: 'About 35 million light-years away' }, { icon: '☄️', title: 'Leonid meteors', text: 'Peak around November 17' }, { icon: '🌠', title: 'The storm of 1833', text: 'Tens of thousands per hour' }]);
        await S.say('Below the Lion’s hip lies the Leo Triplet, three spiral galaxies about thirty five million light years away, all tugging on each other. A small telescope on a dark night shows them as faint smudges.');
        await S.say('Leo is also the home of the Leonid meteor shower every November, made of dust from comet Tempel Tuttle. In November 1833, the Leonids put on a storm with tens of thousands of meteors an hour. Many people thought the stars were falling from the sky. That night helped launch the science of meteors.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const C = lion(S);
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 50, sec: 2 });
        await S.say('The Lion looks flat on the sky. Let’s fly out and see its real shape.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars: C.list, segs: C.segs.filter(([a, b]) => C.list.includes(a) && C.list.includes(b)) });
        S.remove('c');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 1.6, fov: 50 });
        S.cards([{ icon: '📏', title: 'Denebola: ~36 ly', text: 'The nearest of the five' }, { icon: '👑', title: 'Regulus: ~79 ly', text: 'The Lion’s heart' }, { icon: '🟠', title: 'Algieba & Chertan', text: '130 to 165 ly, the farthest' }]);
        await S.sayWhile('Denebola and Zosma, in the Lion’s back half, are quite close to us. Regulus is about twice as far, and Algieba in the mane is farther still. Seen from the side, the Lion stretches away from us.', st.orbit(140, 8));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What shape is the Lion’s head and mane?', options: ['A square', 'A backwards question mark', 'A W'], answer: 1, explain: 'It is called the Sickle.' },
          { q: 'What does Regulus mean?', options: ['Little king', 'Lion’s tail', 'Bright one'], answer: 0, explain: 'Named by Copernicus.' },
          { q: 'Which hero defeated the Nemean Lion?', options: ['Perseus', 'Hercules', 'Orion'], answer: 1, explain: 'His first labor.' },
          { q: 'Which meteor shower comes from Leo?', options: ['The Perseids', 'The Geminids', 'The Leonids'], answer: 2, explain: 'Every November.' },
        ]);
      },
    },
  ],
};
