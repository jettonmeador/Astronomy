// "Pegasus and Andromeda" observatory show.
import { conSegs } from './common.js';
import { D2R } from '../util.js';

const radec = (ra, dec) => { const r = ra * D2R, d = dec * D2R; return [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)]; };
const PEG51 = radec(344.37, 20.77); // 51 Pegasi

const NAMES = ['Markab', 'Scheat', 'Algenib', 'Alpheratz', 'Mirach', 'Almach', 'Enif'];
function sky(S) {
  const s = Object.fromEntries(NAMES.map((n) => [n, S.star(n)]));
  const square = [[s.Markab, s.Scheat], [s.Scheat, s.Alpheratz], [s.Alpheratz, s.Algenib], [s.Algenib, s.Markab]];
  return { s, list: NAMES.map((n) => s[n]), square, segs: [...conSegs(S, 'Peg'), ...conSegs(S, 'And')] };
}

export default {
  id: 'andromeda', title: 'Pegasus & Andromeda', subtitle: 'The Great Square and a neighbor galaxy', icon: '🐎', mood: 'cosmic', minutes: 8,
  related: ['cPeg', 'cAnd', 'Markab', 'Scheat', 'Algenib', 'Enif', 'Alpheratz', 'Mirach', 'Almach', 'M31', 'M32', 'M110'],
  outro: 'On autumn evenings find the Great Square, hop two stars along Andromeda, then up to a faint smudge: a whole galaxy, 2.5 million light-years away.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Alpheratz'), { name: { value: 'Pegasus and Andromeda' } }),
  chapters: [
    {
      title: 'The Great Square',
      async run(S) {
        const P = sky(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Pegasus & Andromeda', 'The Great Square and a neighbor galaxy', 'SkyLens Observatory presents'), S.fly({ to: P.list, fov: 70, sec: 5 })]);
        await S.sayWhile('On autumn evenings, a huge square of four stars rides high in the sky. This is the Great Square of Pegasus, the winged horse.', S.lines('sq', P.square, { color: '#ffd166', dur: 4 }));
        S.labels('n', [P.s.Markab, P.s.Scheat, P.s.Algenib, P.s.Alpheratz].map((o) => ({ at: o, text: o.proper })), { stagger: 0.4 });
        S.cards([{ icon: '🐎', title: 'Pegasus', text: 'Sprang from the blood of Medusa' }, { icon: '🔲', title: 'Count the stars inside', text: 'A test of how dark your sky is' }]);
        await S.say('The square is the horse’s body, flying upside down across the sky. In Greek myth, Pegasus sprang from the blood of Medusa when the hero Perseus defeated her.');
        await S.say('Here is a fun test of your sky. Count the stars you can see inside the square. From a city you may see none. Under a truly dark sky, you can see dozens.');
      },
    },
    {
      title: 'The Chained Princess',
      async run(S) {
        const P = sky(S);
        S.lines('sq', P.square, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [P.s.Alpheratz, P.s.Almach], fov: 60, sec: 3 });
        await S.sayWhile('The corner star, Alpheratz, is shared with another constellation. From it, a chain of stars stretches away: Andromeda, the chained princess.', S.lines('c', conSegs(S, 'And'), { color: '#6fd3ff', width: 2, dur: 4 }));
        S.labels('an', [P.s.Mirach, P.s.Almach].map((o) => ({ at: o, text: o.proper })), { stagger: 0.4 });
        S.cards([{ icon: '⛓️', title: 'Andromeda', text: 'Daughter of Queen Cassiopeia' }, { icon: '🐉', title: 'Saved by Perseus', text: 'From the sea monster Cetus' }, { icon: '💛💙', title: 'Almach', text: 'A gold-and-blue double star' }]);
        await S.say('Her mother, Queen Cassiopeia, boasted that her daughter was more beautiful than the sea nymphs. As punishment, Andromeda was chained to a rock for a sea monster. The hero Perseus swooped in and saved her.');
        await S.say('All the characters of that story are up here together: Cassiopeia, her husband Cepheus, Andromeda, Perseus, Pegasus, and Cetus, the monster.');
      },
    },
    {
      title: 'The Andromeda Galaxy',
      async run(S) {
        const P = sky(S); const m31 = S.dso('M31');
        S.lines('sq', P.square, { color: '#ffd166', dur: 0.5 }); S.lines('c', conSegs(S, 'And'), { color: '#6fd3ff', width: 2, dur: 0.5 });
        await S.fly({ to: [P.s.Alpheratz, P.s.Mirach, m31], fov: 45, sec: 3 });
        await S.say('Now for one of the great sights of the sky. Start at Alpheratz, hop to Mirach, then turn up and go about the same distance again.');
        await S.arrow('hop', [P.s.Alpheratz, P.s.Mirach, m31], { dur: 3 });
        const hit = await S.askTap({ prompt: 'Tap the faint smudge at the end of the arrow', answer: m31, radius: 55, hint: 'Just past the arrow’s tip, a fuzzy oval.' });
        await S.fly({ to: m31, fov: 8, sec: 3 });
        S.halo('m', [m31], { color: '#c9a7ff', r: 34 }); S.labels('ml', [{ at: m31, text: 'Andromeda Galaxy', sub: 'M31' }], { color: '#e3d2ff', size: 17 });
        if (hit) await S.say('You found it: the Andromeda Galaxy.'); else await S.say('Here it is: the Andromeda Galaxy.');
        S.cards([{ icon: '🌌', title: '2.5 million light-years', text: 'The farthest thing your eyes can easily see' }, { icon: '⭐', title: 'About a trillion stars', text: 'Bigger than our Milky Way' }, { icon: '🕰️', title: 'Ancient light', text: 'It left when early humans walked the Earth' }]);
        await S.say('That faint glow is a whole galaxy, a spiral of around a trillion stars, two and a half million light years away. It is the most distant thing most people can see with their eyes alone.');
        await S.say('The light reaching your eyes tonight left Andromeda two and a half million years ago, when our early human ancestors were first making stone tools.');
      },
    },
    {
      title: 'Island Universes',
      async run(S) {
        const m31 = S.dso('M31'), m32 = S.dso('M32'), m110 = S.dso('M110');
        await S.fly({ to: m31, fov: 5, sec: 2 });
        S.halo('m', [m31], { color: '#c9a7ff', r: 30 });
        S.labels('sat', [{ at: m32, text: 'M32' }, { at: m110, text: 'M110' }], { size: 13, color: '#e3d2ff' });
        S.cards([{ icon: '🔭', title: 'Edwin Hubble, 1923', text: 'Found a Cepheid star in Andromeda' }, { icon: '📜', title: 'Al-Sufi, 964 AD', text: 'First written record: a “little cloud”' }, { icon: '💥', title: 'Collision ahead', text: 'Maybe in about 4.5 billion years' }]);
        await S.say('The Persian astronomer al Sufi described it as a little cloud more than a thousand years ago. For centuries no one knew what it was. Many astronomers thought these spiral clouds were inside our own Milky Way.');
        await S.say('In 1923, Edwin Hubble spotted a special pulsing star in Andromeda and used it to measure the distance. It was far outside our galaxy. In one night, the universe became vastly bigger: our Milky Way was just one galaxy among billions.');
        await S.say('Andromeda and the Milky Way are drawing closer. In a few billion years they may collide and merge into one giant galaxy. Don’t worry: the stars are so far apart that they will almost never hit each other.');
      },
    },
    {
      title: 'The First Alien Planet',
      async run(S) {
        const P = sky(S);
        S.lines('sq', P.square, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [P.s.Markab, P.s.Scheat, PEG51], fov: 30, sec: 3 });
        S.halo('p', [PEG51], { color: '#7cffc4', r: 18 }); S.labels('pl', [{ at: PEG51, text: '51 Pegasi', sub: 'first planet around a Sun-like star' }], { color: '#7cffc4', size: 15 });
        S.cards([{ icon: '🪐', title: 'October 1995', text: 'Mayor and Queloz find 51 Pegasi b' }, { icon: '🏆', title: 'Nobel Prize, 2019', text: 'For the discovery' }, { icon: '🔥', title: 'A “hot Jupiter”', text: 'Orbits its star in just 4 days' }]);
        await S.say('Just outside the Great Square is a faint, ordinary looking star called 51 Pegasi. In 1995, two Swiss astronomers, Michel Mayor and Didier Queloz, discovered a planet orbiting it, the first ever found around a star like our Sun.');
        await S.say('It was a total surprise: a giant planet like Jupiter, but so close to its star that its year lasts only four days. Their discovery opened the floodgates. Today we know of more than six thousand planets around other stars.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What is the Great Square the body of?', options: ['A bull', 'Pegasus, the winged horse', 'A bear'], answer: 1, explain: 'The horse flies upside down.' },
          { q: 'How far away is the Andromeda Galaxy?', options: ['2.5 light-years', '2,500 light-years', '2.5 million light-years'], answer: 2, explain: 'The farthest thing you can easily see.' },
          { q: 'Who proved Andromeda is outside our galaxy?', options: ['Galileo', 'Edwin Hubble', 'Einstein'], answer: 1, explain: 'In 1923, using a pulsing star.' },
          { q: 'What was found around 51 Pegasi in 1995?', options: ['A comet', 'The first planet around a Sun-like star', 'A black hole'], answer: 1, explain: 'It won the 2019 Nobel Prize.' },
        ]);
      },
    },
  ],
};
