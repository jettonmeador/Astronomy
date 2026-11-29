// "Sagittarius" observatory show.
import { conSegs, starB } from './common.js';

function teapot(S) {
  const n = ['Kaus Australis', 'Kaus Media', 'Kaus Borealis', 'Alnasl', 'Nunki', 'Ascella'];
  const s = Object.fromEntries(n.map((k) => [k, S.star(k)])); s.phi = starB(S, 'φ Sgr'); s.tau = starB(S, 'τ Sgr');
  const segs = [[s.Alnasl, s['Kaus Media']], [s['Kaus Media'], s['Kaus Australis']], [s['Kaus Australis'], s.Alnasl], [s['Kaus Media'], s['Kaus Borealis']], [s['Kaus Borealis'], s.phi],
    [s['Kaus Media'], s.phi], [s.phi, s.Ascella], [s['Kaus Australis'], s.Ascella], [s.phi, s.Nunki], [s.Nunki, s.tau], [s.tau, s.Ascella]];
  return { s, segs, list: n.map((k) => s[k]) };
}

export default {
  id: 'sagittarius', title: 'Sagittarius', subtitle: 'The Teapot at the heart of the galaxy', icon: '🫖', mood: 'cosmic', minutes: 8,
  related: ['cSgr', 'Kaus Australis', 'Kaus Media', 'Kaus Borealis', 'Alnasl', 'Nunki', 'Ascella', 'M8', 'M20', 'M22', 'M17'],
  outro: 'On summer evenings, look low in the south for a teapot, with the Milky Way rising like steam from its spout.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Kaus Media'), { name: { value: 'Sagittarius' } }),
  chapters: [
    {
      title: 'The Archer and the Teapot',
      async run(S) {
        const T = teapot(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Sagittarius', 'The Teapot at the heart of the galaxy', 'SkyLens Observatory presents'), S.fly({ to: T.list, fov: 50, sec: 5 })]);
        await S.say('Meet Sagittarius, the Archer, a centaur, half man and half horse, aiming his arrow at the heart of the Scorpion next door.');
        await S.sayWhile('Most people find it easier to see something else in these stars: a teapot, complete with a lid, a handle and a spout.', S.lines('t', T.segs, { color: '#ffd166', dur: 4 }));
        S.labels('n', T.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.35, size: 13 });
        S.cards([{ icon: '🏹', title: 'A centaur archer', text: 'Aiming at Antares' }, { icon: '🫖', title: 'The Teapot', text: 'An asterism inside Sagittarius' }, { icon: '🥄', title: 'And a Teaspoon', text: 'Six stars near the handle' }]);
        await S.say('There’s even a little teaspoon of stars beside the handle. Ancient Babylonians saw an archer god here more than three thousand years ago.');
      },
    },
    {
      title: 'Steam from the Spout',
      async run(S) {
        const T = teapot(S);
        S.lines('t', T.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [T.s.Alnasl, T.s['Kaus Borealis']], fov: 70, sec: 3 });
        S.cards([{ icon: '🌌', title: 'Toward the galactic center', text: '~26,000 light-years away' }, { icon: '🕳️', title: 'Sagittarius A*', text: '4 million times the Sun’s mass' }, { icon: '🏅', title: 'Nobel Prize, 2020', text: 'Genzel and Ghez, for proving it' }]);
        await S.say('From a dark site, the brightest part of the Milky Way seems to rise from the Teapot’s spout like steam. When you look here, you are looking toward the center of our galaxy, about twenty six thousand light years away.');
        await S.say('Just past the spout hides Sagittarius A star, a black hole four million times the mass of our Sun. For decades, astronomers Reinhard Genzel and Andrea Ghez tracked stars whipping around it at incredible speeds. Their work proved it was a black hole and won the Nobel Prize in 2020.');
        await S.say('We can’t see the center with our eyes because thick dust clouds block the view. Infrared and radio telescopes see straight through.');
      },
    },
    {
      title: 'Star Nurseries',
      async run(S) {
        const T = teapot(S); const m8 = S.dso('M8'), m20 = S.dso('M20');
        S.lines('t', T.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [T.s.Alnasl, T.s['Kaus Borealis'], m8], fov: 30, sec: 3 });
        await S.say('Above the Teapot’s spout floats a cloud you can see with binoculars, and even with your eyes from a dark site.');
        const hit = await S.askTap({ prompt: 'Tap the glowing cloud above the spout', answer: m8, radius: 55, hint: 'Just above the spout and lid, along the Milky Way.' });
        await S.fly({ to: [m8, m20], fov: 6, sec: 3 });
        S.halo('n', [m8, m20], { color: '#ff9fd0', r: 24 });
        S.labels('nl', [{ at: m8, text: 'Lagoon Nebula', sub: 'M8' }, { at: m20, text: 'Trifid Nebula', sub: 'M20' }], { color: '#ffc2e2', size: 15 });
        if (hit) await S.say('Beautiful: that’s the Lagoon Nebula.'); else await S.say('Here it is: the Lagoon Nebula.');
        S.cards([{ icon: '☁️', title: 'Lagoon: ~4,000 ly', text: 'Over 100 light-years wide' }, { icon: '🍀', title: 'Trifid', text: 'Split in three by dark dust lanes' }]);
        await S.say('The Lagoon Nebula is a giant cloud of glowing hydrogen where new stars are being born, about four thousand light years away. Just above it is the Trifid Nebula, divided into three lobes by dark lanes of dust.');
      },
    },
    {
      title: 'M22',
      async run(S) {
        const T = teapot(S); const m22 = S.dso('M22');
        S.lines('t', T.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [T.s['Kaus Borealis'], m22], fov: 14, sec: 3 });
        S.halo('m', [m22], { color: '#9fffe0', r: 22 }); S.labels('ml', [{ at: m22, text: 'M22', sub: 'globular cluster' }], { color: '#9fffe0', size: 16 });
        S.cards([{ icon: '🌐', title: '~10,000 light-years', text: 'Hundreds of thousands of stars' }, { icon: '📜', title: 'Found in 1665', text: 'Among the first globulars known' }]);
        await S.say('Just above the Teapot’s lid is M22, a globular cluster, a ball of hundreds of thousands of ancient stars about ten thousand light years away. Discovered in 1665, it was one of the very first globular clusters ever found, and it is one of the brightest in the sky.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const T = teapot(S);
        S.lines('t', T.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: T.list, fov: 50, sec: 2 });
        await S.say('The Teapot’s stars seem to sit right in front of the galactic center. Let’s fly out and see.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars: T.list, segs: T.segs.filter(([a, b]) => T.list.includes(a) && T.list.includes(b)) });
        S.remove('t');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 1.6, fov: 50 });
        S.cards([{ icon: '📏', title: '78 to 350 light-years', text: 'The Teapot’s stars' }, { icon: '🌌', title: 'Galactic center: 26,000 ly', text: 'About 100 times farther' }]);
        await S.sayWhile('The Teapot’s stars are all our neighbors, between about eighty and three hundred fifty light years away. The center of the galaxy, behind them, is roughly a hundred times farther still. The Teapot is just a nearby pattern painted in front of the galaxy’s heart.', st.orbit(140, 9));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What everyday object do Sagittarius’s stars resemble?', options: ['A teapot', 'A kite', 'A spoon'], answer: 0, explain: 'With a lid, a handle and a spout.' },
          { q: 'What lies in the direction of Sagittarius?', options: ['The north pole of the sky', 'The center of our galaxy', 'The Sun’s next stop'], answer: 1, explain: 'About 26,000 light-years away.' },
          { q: 'What is Sagittarius A*?', options: ['A bright star', 'A giant black hole', 'A comet'], answer: 1, explain: 'Four million times the Sun’s mass.' },
          { q: 'What is the Lagoon Nebula?', options: ['A cloud where stars are born', 'A dead star', 'A planet'], answer: 0, explain: 'About 4,000 light-years away.' },
        ]);
      },
    },
  ],
};
