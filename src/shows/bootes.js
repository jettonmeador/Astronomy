// "Boötes and Virgo" observatory show: arc to Arcturus, speed on to Spica.
import { conSegs } from './common.js';

function spring(S) {
  const s = Object.fromEntries(['Arcturus', 'Izar', 'Muphrid', 'Spica', 'Porrima', 'Vindemiatrix', 'Alkaid', 'Mizar', 'Alioth', 'Megrez', 'Dubhe', 'Merak', 'Phecda'].map((n) => [n, S.star(n)]));
  const dipper = [[s.Dubhe, s.Merak], [s.Merak, s.Phecda], [s.Phecda, s.Megrez], [s.Megrez, s.Dubhe], [s.Megrez, s.Alioth], [s.Alioth, s.Mizar], [s.Mizar, s.Alkaid]];
  return { s, dipper };
}

export default {
  id: 'bootes', title: 'Arcturus & Spica', subtitle: 'Boötes, Virgo and the spring sky', icon: '🌾', mood: 'wonder', minutes: 8,
  related: ['cBoo', 'cVir', 'Arcturus', 'Izar', 'Muphrid', 'Spica', 'Porrima', 'Vindemiatrix', 'M87', 'M104'],
  outro: 'In spring, follow the arc of the Big Dipper’s handle to Arcturus, then speed on to Spica.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Arcturus'), { name: { value: 'Arcturus' } }),
  chapters: [
    {
      title: 'Arc to Arcturus',
      async run(S) {
        const P = spring(S); const a = P.s.Arcturus;
        S.dim(0.7, 2);
        await Promise.all([S.title('Arcturus & Spica', 'Boötes, Virgo and the spring sky', 'SkyLens Observatory presents'), S.fly({ to: [P.s.Megrez, P.s.Alkaid, a], fov: 115, sec: 5 })]);
        S.lines('d', P.dipper, { dur: 2 });
        await S.say('Here is one of the best tricks in stargazing. Start with the Big Dipper. Follow the curve of its handle, and keep going in the same gentle arc.');
        await S.arrow('arc', [P.s.Mizar, P.s.Alkaid, a], { dur: 3, curve: 0.04 });
        const hit = await S.askTap({ prompt: 'Follow the arc and tap the bright orange star', answer: a, radius: 55, hint: 'Keep the curve going past the end of the handle.' });
        S.halo('a', [a], { color: '#ffb36b', r: 24 }); S.labels('al', [{ at: a, text: 'Arcturus', sub: 'an orange giant' }], { color: '#ffcf8a', size: 17 });
        if (hit) await S.say('You found Arcturus. Arc to Arcturus!'); else await S.say('Here it is: Arcturus. Arc to Arcturus!');
        S.cards([{ icon: '🟠', title: '37 light-years', text: 'An orange giant, 25× wider than the Sun' }, { icon: '✨', title: 'Brightest in the north', text: 'Of the stars in the northern sky' }]);
        await S.say('Arcturus is the brightest star in the northern half of the sky, an orange giant about thirty seven light years away. It is an old star, and it is racing past us through space, moving faster than almost any other bright star.');
      },
    },
    {
      title: 'The Herdsman',
      async run(S) {
        const P = spring(S); const a = P.s.Arcturus;
        await S.fly({ to: S.con('Boo'), fov: 50, sec: 3 });
        await S.sayWhile('Arcturus is the brightest star of Boötes, the herdsman. His stars make the shape of a kite, or an ice cream cone, with Arcturus at the bottom tip.', S.lines('b', conSegs(S, 'Boo'), { dur: 4 }));
        S.labels('bl', [{ at: a, text: 'Arcturus' }, { at: P.s.Izar, text: 'Izar', sub: 'a lovely double star' }], { size: 15 });
        S.cards([{ icon: '🐻', title: '“Guardian of the Bear”', text: 'What Arcturus means' }, { icon: '💡', title: 'Chicago, 1933', text: 'Its light opened the World’s Fair' }]);
        await S.say('The name Arcturus means guardian of the bear, because it seems to follow the Great Bear around the pole.');
        await S.say('In 1933, the World’s Fair in Chicago was opened by starlight from Arcturus. Telescopes caught its light and turned it into electricity to switch on the fair’s lights. Organizers believed that light had left the star around the time of the previous Chicago World’s Fair, forty years earlier.');
      },
    },
    {
      title: 'Speed On to Spica',
      async run(S) {
        const P = spring(S); const a = P.s.Arcturus, sp = P.s.Spica;
        S.lines('d', P.dipper, { dur: 0.5 });
        await S.fly({ to: [P.s.Alkaid, a, sp], fov: 95, sec: 3 });
        await S.sayWhile('Now keep that same arc going past Arcturus, and you speed on to Spica, the bright blue white star of Virgo.', S.arrow('sp', [a, sp], { color: '#9fd0ff', dur: 3 }));
        S.halo('s', [sp], { color: '#9fd0ff', r: 24 }); S.labels('sl', [{ at: sp, text: 'Spica', sub: 'the ear of wheat' }], { color: '#bfe0ff', size: 17 });
        S.cards([{ icon: '🌾', title: '“Ear of grain”', text: 'Virgo holds a sheaf of wheat' }, { icon: '🥚', title: 'Two stars, egg-shaped', text: 'Orbiting each other every 4 days' }, { icon: '📐', title: 'Hipparchus, 130 BC', text: 'Discovered precession using Spica' }]);
        await S.say('Spica means ear of grain. Virgo, the maiden, is often linked with the harvest goddess, holding a sheaf of wheat, and Spica marks the grain in her hand.');
        await S.say('Spica is actually two hot blue stars so close together that they stretch each other into egg shapes, circling every four days, about two hundred fifty light years from us.');
        await S.say('More than two thousand years ago, Hipparchus compared his measurements of Spica with older records and noticed that it had shifted. That was how he discovered the slow wobble of Earth’s axis.');
      },
    },
    {
      title: 'Realm of the Galaxies',
      async run(S) {
        const P = spring(S); const m87 = S.dso('M87'), m104 = S.dso('M104');
        await S.fly({ to: S.con('Vir'), fov: 60, sec: 3 });
        S.lines('v', conSegs(S, 'Vir'), { color: '#6fd3ff', width: 2, dur: 3 });
        S.halo('g', [m87, m104], { color: '#c9a7ff', r: 18 });
        S.labels('gl', [{ at: m87, text: 'M87', sub: 'first black hole image' }, { at: m104, text: 'Sombrero Galaxy', sub: 'M104' }, { at: P.s.Vindemiatrix, text: 'Vindemiatrix' }], { color: '#e3d2ff', size: 14 });
        S.cards([{ icon: '🌌', title: 'Virgo Cluster', text: 'Over 1,000 galaxies, ~54 million ly away' }, { icon: '🕳️', title: 'M87*, April 2019', text: 'The first photo of a black hole' }, { icon: '🎩', title: 'The Sombrero', text: 'A galaxy with a dust-lane brim' }]);
        await S.say('Between Arcturus and the Lion lies a region crowded with galaxies, the Virgo Cluster, more than a thousand galaxies about fifty four million light years away. Its gravity even tugs on our own Milky Way and its neighbors.');
        await S.say('At its heart is a giant galaxy called M87. In April 2019, the Event Horizon Telescope revealed the first image ever taken of a black hole, at M87’s center: a glowing ring around a shadow, six and a half billion times the mass of the Sun.');
        await S.say('Nearby, on the border with Corvus, is the Sombrero Galaxy, which looks like a wide brimmed hat, thanks to a dark band of dust around its edge.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const P = spring(S); const stars = [P.s.Arcturus, P.s.Izar, P.s.Muphrid, P.s.Spica, P.s.Porrima, P.s.Vindemiatrix];
        await S.fly({ to: stars, fov: 70, sec: 2 });
        await S.say('Let’s fly out and see these spring stars in three dimensions.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars, segs: [[P.s.Arcturus, P.s.Spica]] });
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 1.6, fov: 55 });
        S.cards([{ icon: '🟠', title: 'Arcturus: 37 ly', text: 'And Muphrid, right beside it' }, { icon: '🔵', title: 'Spica: 250 ly', text: 'Seven times farther' }]);
        await S.sayWhile('Arcturus is close by. Its neighbor Muphrid is almost exactly the same distance, just a few light years from it. Spica, which looks nearly as bright, is about seven times farther away, because it is a much more powerful star.', st.orbit(140, 9));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'How do you find Arcturus?', options: ['Follow the arc of the Big Dipper’s handle', 'Follow Orion’s Belt', 'Look straight overhead'], answer: 0, explain: 'Arc to Arcturus!' },
          { q: 'What does Spica mean?', options: ['Spike of light', 'Ear of grain', 'Blue jewel'], answer: 1, explain: 'Virgo holds a sheaf of wheat.' },
          { q: 'What was first photographed in M87 in 2019?', options: ['A planet', 'A black hole', 'A supernova'], answer: 1, explain: 'A glowing ring around a shadow.' },
          { q: 'Which star opened the 1933 Chicago World’s Fair?', options: ['Polaris', 'Arcturus', 'Sirius'], answer: 1, explain: 'Its light switched on the fair.' },
        ]);
      },
    },
  ],
};
