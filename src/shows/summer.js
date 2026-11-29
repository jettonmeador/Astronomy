// "The Summer Triangle" observatory show: Lyra, Cygnus and Aquila.
import { conSegs } from './common.js';

function tri(S) {
  const s = Object.fromEntries(['Vega', 'Deneb', 'Altair', 'Albireo', 'Sadr', 'Sheliak', 'Sulafat', 'Aljanah', 'Fawaris'].map((n) => [n, S.star(n)]));
  return { s, list: [s.Vega, s.Deneb, s.Altair], segs: [[s.Vega, s.Deneb], [s.Deneb, s.Altair], [s.Altair, s.Vega]] };
}

export default {
  id: 'summer', title: 'The Summer Triangle', subtitle: 'Vega, Deneb and Altair', icon: '🔺', mood: 'wonder', minutes: 9,
  related: ['cLyr', 'cCyg', 'cAql', 'Vega', 'Deneb', 'Altair', 'Albireo', 'Sadr', 'Sheliak', 'Sulafat', 'M57'],
  outro: 'On summer and autumn evenings, look high overhead for three bright stars in a big triangle, with the Milky Way flowing through it.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Vega'), { name: { value: 'the Summer Triangle' } }),
  chapters: [
    {
      title: 'Three Bright Stars',
      async run(S) {
        const T = tri(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('The Summer Triangle', 'Vega, Deneb and Altair', 'SkyLens Observatory presents'), S.fly({ to: T.list, fov: 70, sec: 5 })]);
        await S.sayWhile('Look up on any summer night and you will find three bright stars making a huge triangle. This is the Summer Triangle.', S.lines('t', T.segs, { color: '#ffd166', dur: 4 }));
        S.labels('n', T.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.5, size: 16 });
        S.cards([{ icon: '🔺', title: 'Not a constellation', text: 'An asterism made from three' }, { icon: '🌌', title: 'The Milky Way runs through it', text: 'Best from a dark site' }]);
        await S.say('It is not a constellation itself. Each corner belongs to a different one: Vega in Lyra the Harp, Deneb in Cygnus the Swan, and Altair in Aquila the Eagle. The Milky Way flows right through the middle.');
        await S.sayWhile('And these three stars hold some of the best stories in the sky.', S.lines('cons', [...conSegs(S, 'Lyr'), ...conSegs(S, 'Cyg'), ...conSegs(S, 'Aql')], { color: '#6fd3ff', width: 2, dur: 4 }));
      },
    },
    {
      title: 'Vega',
      async run(S) {
        const T = tri(S); const v = T.s.Vega;
        S.lines('t', T.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: T.list, fov: 60, sec: 2 });
        await S.fly({ to: T.list, fov: 85, sec: 1.5 });
        await S.say('First, the brightest corner.');
        const hit = await S.askTap({ prompt: 'Tap the brightest star of the Triangle', answer: v, radius: 55, hint: 'A brilliant blue-white star at the top corner.' });
        await S.fly({ to: v, fov: 20, sec: 3 });
        S.halo('v', [v], { color: '#cfe6ff', r: 24 }); S.labels('vl', [{ at: v, text: 'Vega', sub: '25 light-years' }], { size: 17 });
        if (hit) await S.say('Yes, that is Vega.'); else await S.say('Here it is: Vega.');
        S.cards([{ icon: '📸', title: 'First star photographed', text: 'Besides the Sun, in 1850' }, { icon: '💿', title: 'A disk of dust', text: 'Found in 1983, maybe planets forming' }, { icon: '🧭', title: 'A future pole star', text: 'Around the year 13,700' }]);
        await S.say('Vega is a hot young star about twenty five light years away. It was the first star after the Sun ever to be photographed, in 1850, and for a long time astronomers used it as the standard for measuring the brightness of every other star.');
        await S.say('In 1983, a space telescope found Vega surrounded by a disk of cold dust, a sign that planets may be forming there. That idea inspired the novel and film Contact, where the first message from aliens comes from Vega.');
        await S.say('Because Earth’s axis slowly wobbles, the north star changes over thousands of years. About twelve thousand years from now, Vega will be our pole star.');
      },
    },
    {
      title: 'The Ring Nebula',
      async run(S) {
        const T = tri(S); const m57 = S.dso('M57');
        S.lines('lyr', conSegs(S, 'Lyr'), { color: '#6fd3ff', width: 2, dur: 1.5 });
        await S.fly({ to: [T.s.Vega, T.s.Sheliak, T.s.Sulafat], fov: 14, sec: 3 });
        S.labels('ln', [{ at: T.s.Sheliak, text: 'Sheliak' }, { at: T.s.Sulafat, text: 'Sulafat' }], { size: 13 });
        S.halo('m', [m57], { color: '#9fffe0', r: 18 }); S.labels('ml', [{ at: m57, text: 'Ring Nebula', sub: 'M57' }], { color: '#9fffe0', size: 16 });
        S.cards([{ icon: '🎵', title: 'Lyra: Orpheus’s lyre', text: 'His music could charm stones' }, { icon: '💍', title: 'Ring Nebula: ~2,300 ly', text: 'Gas shed by a dying star' }, { icon: '🔮', title: 'Our Sun’s future', text: 'In about 5 billion years' }]);
        await S.say('Vega belongs to Lyra, the lyre of the musician Orpheus, whose songs could charm animals, trees and even stones.');
        await S.say('Between the two stars at the bottom of the lyre floats the Ring Nebula, a glowing smoke ring of gas thrown off by a dying star. A small telescope shows it as a tiny gray doughnut.');
        await S.say('The James Webb Space Telescope has photographed it in stunning detail. This is what our own Sun will do, about five billion years from now.');
      },
    },
    {
      title: 'The Northern Cross',
      async run(S) {
        const T = tri(S); const d = T.s.Deneb, alb = T.s.Albireo;
        S.lines('t', T.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [d, alb, T.s.Sadr], fov: 40, sec: 3 });
        await S.sayWhile('At the top left of the Triangle is Deneb, the tail of Cygnus the Swan. The Swan flies down the Milky Way with its long neck stretched out and its wings spread wide. Many people see it as a cross, the Northern Cross.', S.lines('cyg', conSegs(S, 'Cyg'), { color: '#6fd3ff', width: 2, dur: 4 }));
        S.halo('d', [d], { color: '#cfe6ff', r: 22 }); S.labels('dl', [{ at: d, text: 'Deneb', sub: 'a supergiant' }, { at: alb, text: 'Albireo', sub: 'gold and blue' }], { size: 16 });
        S.cards([{ icon: '💡', title: 'Deneb: ~100,000 Suns', text: 'In light output' }, { icon: '📏', title: 'Over 1,400 light-years', text: 'Its exact distance is uncertain' }, { icon: '🕳️', title: 'Cygnus X-1', text: 'The first black hole ever identified' }]);
        await S.say('Deneb looks no brighter than its neighbors, but it is a monster. It is well over a thousand light years away, much farther than Vega or Altair, and it shines with the light of around a hundred thousand Suns. It is one of the most powerful stars you can see with your eyes.');
        await S.fly({ to: alb, fov: 10, sec: 3 });
        await S.say('At the Swan’s head is Albireo. With a small telescope it becomes two stars, one golden and one sapphire blue, maybe the most beautiful color contrast in the sky.');
        await S.say('Cygnus also hides something you cannot see at all: Cygnus X one, the first object ever confirmed to be a black hole, pulling gas off a giant companion star.');
      },
    },
    {
      title: 'The Weaver and the Cowherd',
      async run(S) {
        const T = tri(S); const v = T.s.Vega, a = T.s.Altair;
        S.lines('t', T.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [v, a], fov: 70, sec: 3 });
        S.halo('va', [v, a], { color: '#ffb3d9', r: 20 });
        S.labels('val', [{ at: v, text: 'Zhinü', sub: 'the weaver girl' }, { at: a, text: 'Niulang', sub: 'the cowherd' }], { color: '#ffb3d9', size: 16 });
        S.cards([{ icon: '🧵', title: 'Qixi Festival', text: '7th day of the 7th lunar month' }, { icon: '🐦', title: 'A bridge of magpies', text: 'Lets the lovers meet once a year' }, { icon: '🎋', title: 'Tanabata in Japan', text: 'Wishes tied to bamboo' }]);
        await S.say('In China, Vega is Zhinü, a heavenly weaver girl, and Altair is Niulang, a humble cowherd. They fell in love, but the gods separated them with a river of stars: the Milky Way.');
        await S.say('Once a year, on the seventh day of the seventh lunar month, a flock of magpies forms a bridge across the river so the lovers can meet. The Qixi festival in China and Tanabata in Japan still celebrate it.');
        await S.fly({ to: a, fov: 20, sec: 3 });
        S.cards([{ icon: '🦅', title: 'Altair: 17 light-years', text: 'One of our closest bright stars' }, { icon: '🌀', title: 'A day of 9 hours', text: 'So fast it is squashed flat' }]);
        await S.say('Altair, the eye of Aquila the Eagle, is only seventeen light years away. It spins so fast, about once every nine hours, that it is visibly flattened. In 2007 it became one of the first ordinary stars whose surface was imaged directly.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const T = tri(S); const stars = [T.s.Vega, T.s.Deneb, T.s.Altair, T.s.Albireo, T.s.Sadr];
        S.lines('t', T.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: T.list, fov: 65, sec: 2 });
        await S.say('In the sky the three corners look alike. Let’s fly out and see.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars, segs: T.segs });
        S.remove('t');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(70, 9, { dist: 1.6, fov: 55 });
        S.cards([{ icon: '🦅', title: 'Altair: 17 ly', text: 'Right next door' }, { icon: '🎵', title: 'Vega: 25 ly', text: 'Also very close' }, { icon: '🦢', title: 'Deneb: 1,400+ ly', text: 'Far, far behind' }]);
        await S.sayWhile('Altair and Vega are our close neighbors. Deneb is in a different league, about sixty times farther away. It only looks as bright as them because it is so tremendously powerful. If Deneb were as close as Vega, it would cast shadows at night.', st.orbit(150, 9));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Which three stars make the Summer Triangle?', options: ['Vega, Deneb, Altair', 'Sirius, Procyon, Betelgeuse', 'Castor, Pollux, Regulus'], answer: 0, explain: 'One each from Lyra, Cygnus and Aquila.' },
          { q: 'Which corner is by far the most distant?', options: ['Vega', 'Altair', 'Deneb'], answer: 2, explain: 'Well over a thousand light-years.' },
          { q: 'What is the Ring Nebula?', options: ['A newborn star', 'Gas thrown off by a dying star', 'A galaxy'], answer: 1, explain: 'Our Sun will do this one day.' },
          { q: 'What separates the weaver girl and the cowherd?', options: ['A mountain', 'The Milky Way', 'The Moon'], answer: 1, explain: 'A river of stars, crossed once a year.' },
        ]);
      },
    },
  ],
};
