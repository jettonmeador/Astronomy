// "Hercules" observatory show.
import { conSegs, starB } from './common.js';

function hero(S) {
  const s = { Kornephoros: S.star('Kornephoros'), Rasalgethi: S.star('Rasalgethi'), Sarin: S.star('Sarin'), zeta: starB(S, 'ζ Her'), eta: starB(S, 'η Her'), pi: starB(S, 'π Her'), eps: starB(S, 'ε Her') };
  const keystone = [[s.zeta, s.eta], [s.eta, s.pi], [s.pi, s.eps], [s.eps, s.zeta]];
  return { s, keystone, segs: conSegs(S, 'Her'), list: [s.Kornephoros, s.Rasalgethi, s.Sarin, s.zeta, s.eta, s.pi, s.eps] };
}

export default {
  id: 'hercules', title: 'Hercules', subtitle: 'The Strongman and the Great Cluster', icon: '💪', mood: 'wonder', minutes: 7,
  related: ['cHer', 'Kornephoros', 'Rasalgethi', 'Sarin', 'M13', 'M92'],
  outro: 'On summer evenings, find the Keystone between Vega and Arcturus. With binoculars, sweep one side of it for the fuzzy ball of M13.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Kornephoros'), { name: { value: 'Hercules' } }),
  chapters: [
    {
      title: 'The Strongman',
      async run(S) {
        const H = hero(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Hercules', 'The Strongman and the Great Cluster', 'SkyLens Observatory presents'), S.fly({ to: S.con('Her'), fov: 72, sec: 5 })]);
        await S.sayWhile('Meet Hercules, the greatest hero of Greek myth. In the sky he is a big, sprawling figure, kneeling upside down, with one foot on the head of Draco the dragon.', S.lines('c', H.segs, { dur: 4 }));
        S.cards([{ icon: '🦁', title: 'Twelve Labors', text: 'The Nemean Lion was the first' }, { icon: '🙃', title: 'Upside down', text: 'His head is at the bottom' }, { icon: '🏺', title: 'Once “the Kneeler”', text: 'The Greeks’ oldest name for him' }]);
        await S.say('Hercules was famous for his twelve labors, impossible tasks like slaying the Nemean Lion, which you can see in Leo, and fighting the many headed Hydra.');
        await S.say('His stars are not bright, but they are easy to find on summer evenings, about halfway between brilliant Vega and orange Arcturus.');
      },
    },
    {
      title: 'The Keystone',
      async run(S) {
        const H = hero(S);
        S.lines('c', H.segs, { dur: 0.5 });
        await S.fly({ to: [H.s.zeta, H.s.eta, H.s.pi, H.s.eps], fov: 30, sec: 3 });
        await S.sayWhile('At the center of Hercules is a lopsided square of four stars called the Keystone, after the wedge shaped stone at the top of an arch. It is the easiest part of Hercules to spot.', S.lines('k', H.keystone, { color: '#ffd166', dur: 3 }));
        S.cards([{ icon: '🔷', title: 'The Keystone', text: 'Four stars at Hercules’s waist' }, { icon: '🧭', title: 'Between Vega and Arcturus', text: 'About a third of the way from Vega' }]);
        await S.say('Remember the Keystone, because it is your signpost to one of the finest sights in the northern sky.');
      },
    },
    {
      title: 'The Great Globular Cluster',
      async run(S) {
        const H = hero(S); const m13 = S.dso('M13');
        S.lines('k', H.keystone, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [H.s.zeta, H.s.eta, H.s.pi, H.s.eps], fov: 30, sec: 2 });
        await S.say('Look along the western side of the Keystone, about a third of the way from the top star down to the bottom one.');
        const hit = await S.askTap({ prompt: 'Tap the faint fuzzy spot on the side of the Keystone', answer: m13, radius: 50, hint: 'Between the two stars on the Keystone’s western side.' });
        await S.fly({ to: m13, fov: 4, sec: 3 });
        S.halo('m', [m13], { color: '#9fffe0', r: 28 }); S.labels('ml', [{ at: m13, text: 'M13', sub: 'the Great Globular Cluster' }], { color: '#9fffe0', size: 16 });
        if (hit) await S.say('You found it: M13, the Great Globular Cluster in Hercules.'); else await S.say('Here it is: M13, the Great Globular Cluster in Hercules.');
        S.cards([{ icon: '🌐', title: 'Several hundred thousand stars', text: 'Packed in a ball 145 light-years wide' }, { icon: '📏', title: '~25,000 light-years', text: 'Found by Edmond Halley in 1714' }, { icon: '📡', title: 'The Arecibo message, 1974', text: 'Humanity’s radio postcard' }]);
        await S.say('It is a ball of several hundred thousand stars, about twenty five thousand light years away and more than eleven billion years old. Edmond Halley, of Halley’s Comet, spotted it in 1714.');
        await S.say('In 1974, astronomers used the giant Arecibo radio telescope to beam a message toward M13: a simple picture of numbers, DNA, a human figure and our solar system. It will arrive in about twenty five thousand years.');
      },
    },
    {
      title: 'Where the Sun Is Going',
      async run(S) {
        const H = hero(S); const r = H.s.Rasalgethi, v = S.star('Vega');
        S.lines('c', H.segs, { dur: 0.5 });
        await S.fly({ to: r, fov: 16, sec: 3 });
        S.halo('r', [r], { color: '#ff9f80', r: 22 }); S.labels('rl', [{ at: r, text: 'Rasalgethi', sub: 'the kneeler’s head' }], { color: '#ffb08a', size: 16 });
        S.cards([{ icon: '🔴', title: 'Rasalgethi', text: 'A red giant that pulses in brightness' }, { icon: '💚', title: 'A colorful double', text: 'Orange and blue-green in a telescope' }]);
        await S.say('At the bottom of the figure is the hero’s head, the star Rasalgethi, a swollen red giant hundreds of times wider than the Sun, which slowly brightens and dims. A small telescope reveals a companion that looks blue green beside it.');
        await S.fly({ to: [H.s.zeta, v], fov: 50, sec: 3 });
        await S.arrow('apex', [H.s.eps, v], { color: '#7cffc4', dur: 3 });
        S.cards([{ icon: '🚀', title: 'The solar apex', text: 'The Sun heads toward Hercules' }, { icon: '⚡', title: 'About 20 km per second', text: 'Relative to nearby stars' }]);
        await S.say('Here is something you can’t feel. Our Sun, carrying Earth and all the planets, is moving through space toward a point in Hercules, near the border with Lyra. Compared with our neighbor stars, we travel about twenty kilometers every second, in this direction.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const H = hero(S); const stars = [H.s.Kornephoros, H.s.Rasalgethi, H.s.Sarin];
        S.lines('k', H.keystone, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: S.con('Her'), fov: 72, sec: 2 });
        await S.say('Let’s fly out and see the hero in three dimensions.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars });
        S.remove('k');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 1.6, fov: 50 });
        S.cards([{ icon: '📏', title: 'Sarin: 75 ly', text: 'The nearest' }, { icon: '🟡', title: 'Kornephoros: 140 ly', text: 'The brightest' }, { icon: '🔴', title: 'Rasalgethi: ~360 ly', text: 'Far behind' }]);
        await S.sayWhile('Sarin, on the hero’s shoulder, is the closest of these. Kornephoros, the brightest star of Hercules, is about twice as far, and red Rasalgethi is farther still. And the Great Cluster lies far, far beyond them all.', st.orbit(140, 9));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What is the Keystone?', options: ['Four stars at Hercules’s center', 'A star cluster', 'A bright red star'], answer: 0, explain: 'Your signpost to M13.' },
          { q: 'What is M13?', options: ['A galaxy', 'A ball of hundreds of thousands of stars', 'A comet'], answer: 1, explain: 'The Great Globular Cluster.' },
          { q: 'What was sent toward M13 in 1974?', options: ['A spacecraft', 'A radio message', 'A laser'], answer: 1, explain: 'The Arecibo message.' },
          { q: 'Which way is our Sun heading?', options: ['Toward Hercules', 'Toward Orion', 'It isn’t moving'], answer: 0, explain: 'About 20 km every second.' },
        ]);
      },
    },
  ],
};
