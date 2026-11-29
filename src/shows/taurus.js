// "Taurus & the Pleiades" observatory show.
import { conSegs, starB } from './common.js';

const SISTERS = ['Alcyone', 'Atlas', 'Electra', 'Maia', 'Merope', 'Taygeta', 'Pleione', 'Celaeno', 'Asterope'];
function bull(S) {
  const ald = S.star('Aldebaran'), eln = S.star('Elnath'), tian = S.star('Tianguan');
  const hy = { g: starB(S, 'γ Tau'), d: starB(S, 'δ¹ Tau'), e: starB(S, 'ε Tau'), th: starB(S, 'θ² Tau') };
  const v = [[hy.g, hy.d], [hy.d, hy.e], [hy.e, eln], [hy.g, hy.th], [hy.th, ald], [ald, tian]];
  return { ald, eln, tian, hy, v, hyades: [hy.g, hy.d, hy.e, hy.th] };
}

export default {
  id: 'taurus', title: 'Taurus & the Pleiades', subtitle: 'The Bull and the Seven Sisters', icon: '🐂', mood: 'wonder', minutes: 9,
  related: ['cTau', 'Aldebaran', 'Elnath', 'Alcyone', 'M45', 'M1', 'Ain', 'Tianguan'],
  outro: 'Look for the tiny dipper of the Pleiades on winter evenings. Count the sisters: how many can you see?',
  findTarget: (sky) => sky.byId.get('M45'),
  chapters: [
    {
      title: 'The Bull',
      async run(S) {
        const B = bull(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Taurus', 'The Bull and the Seven Sisters', 'SkyLens Observatory presents'), S.fly({ to: [B.ald, B.eln, B.tian, B.hy.g], fov: 55, sec: 5 })]);
        await S.sayWhile('Charging across the winter sky is Taurus, the Bull, one of the oldest constellations of all. Some researchers think people painted it on cave walls more than fifteen thousand years ago.', S.lines('v', B.v, { dur: 3.5 }));
        S.labels('n', [{ at: B.ald, text: 'Aldebaran', sub: 'the Bull’s eye' }, { at: B.eln, text: 'Elnath' }, { at: B.tian, text: 'Tianguan' }], { stagger: 0.6 });
        S.cards([{ icon: '🐂', title: 'A V-shaped face', text: 'With long horns tipped by Elnath and Tianguan' }, { icon: '🏹', title: 'Facing Orion', text: 'The Hunter and the Bull face off' }]);
        await S.say('Look for a V of stars, the Bull’s face, with long horns reaching out. Its glaring orange eye is the bright star Aldebaran.');
        await S.sayWhile('The Bull faces Orion the Hunter, as if about to charge.', S.lines('all', conSegs(S, 'Tau'), { color: '#6fd3ff', width: 2, dur: 3 }));
      },
    },
    {
      title: 'Eye of the Bull',
      async run(S) {
        const B = bull(S);
        S.lines('v', B.v, { dur: 0.5 });
        await S.fly({ to: B.ald, fov: 18, sec: 3 });
        S.halo('a', [B.ald], { color: '#ffb36b', r: 24 }); S.labels('al', [{ at: B.ald, text: 'Aldebaran', sub: 'orange giant' }], { color: '#ffcf8a', size: 17 });
        S.cards([{ icon: '🟠', title: 'Orange giant', text: 'About 44 times wider than the Sun' }, { icon: '📏', title: '~65 light-years', text: 'Much closer than the V behind it' }, { icon: '🛰️', title: 'Pioneer 10', text: 'Drifting its way, ~2 million years out' }]);
        await S.say('Aldebaran is an orange giant star, about forty four times as wide as our Sun, and roughly sixty five light years away.');
        await S.say('It looks like part of the V, but it’s a foreground star, less than half as far away as the cluster behind it.');
        await S.say('The Pioneer 10 spacecraft, launched in 1972, is drifting in Aldebaran’s general direction. It will need about two million years to get there.');
      },
    },
    {
      title: 'The Hyades',
      async run(S) {
        const B = bull(S);
        S.lines('v', B.v, { dur: 0.5 });
        await S.fly({ to: B.hyades, fov: 26, sec: 3 });
        S.halo('h', B.hyades, { color: '#7cffc4', r: 14 });
        S.cards([{ icon: '👨‍👩‍👧‍👦', title: 'A star cluster', text: 'Hundreds of stars born together' }, { icon: '📏', title: '~150 light-years', text: 'The nearest cluster of its kind' }]);
        await S.say('The V itself is a star cluster called the Hyades, hundreds of stars that were born together from the same cloud, about six hundred million years ago.');
        await S.say('At about one hundred fifty light years, it’s the nearest cluster of its kind. In Greek myth, the Hyades were sisters who brought the rain.');
      },
    },
    {
      title: 'The Seven Sisters',
      async run(S) {
        const m45 = S.dso('M45');
        await S.fly({ to: m45, fov: 22, sec: 4 });
        await S.say('Now look just past the Bull’s shoulder, at one of the most beautiful sights in the sky: a tiny, misty dipper of stars.');
        const hit = await S.askTap({ prompt: 'Tap the little cluster of stars', answer: m45, radius: 55, hint: 'A tight group of blue-white stars.' });
        await S.fly({ to: m45, fov: 4.5, sec: 3 });
        S.labels('sis', SISTERS.map((n) => ({ at: S.star(n), text: n })), { stagger: 0.25, size: 13, color: '#cfe6ff' });
        if (hit) await S.say('You found them: the Pleiades, the Seven Sisters.'); else await S.say('Here they are: the Pleiades, the Seven Sisters.');
        S.cards([{ icon: '👭', title: '~440 light-years', text: 'Over a thousand member stars' }, { icon: '🍼', title: 'About 100 million years old', text: 'Young, hot and blue' }, { icon: '🚗', title: 'Subaru', text: 'The Japanese name, and the car logo' }]);
        await S.say('The Pleiades are a young cluster of more than a thousand stars, about four hundred forty light years away. They were born around a hundred million years ago, when dinosaurs still roamed the Earth.');
        await S.say('The wispy blue haze around them is a cloud of dust that the cluster happens to be passing through, reflecting their blue light.');
        await S.say('Cultures around the world tell stories of seven sisters here, even though most people see only six. In Japan the cluster is called Subaru, and its stars appear in the carmaker’s logo. For the Māori of New Zealand, its rising in winter marks Matariki, the new year.');
      },
    },
    {
      title: 'The Crab Nebula',
      async run(S) {
        const B = bull(S); const m1 = S.dso('M1');
        S.lines('v', B.v, { dur: 0.5 });
        await S.fly({ to: [B.tian, m1], fov: 14, sec: 3.5 });
        S.halo('c', [m1], { color: '#9fffe0', r: 22 }); S.labels('cl', [{ at: m1, text: 'Crab Nebula', sub: 'remains of the 1054 supernova' }], { color: '#9fffe0', size: 16 });
        S.cards([{ icon: '📜', title: 'July 4, 1054', text: 'Recorded by Chinese astronomers' }, { icon: '☀️', title: 'Seen in daylight', text: 'For about 23 days' }, { icon: '🌀', title: 'A pulsar', text: 'Spins about 30 times every second' }]);
        await S.say('Near the tip of the Bull’s southern horn lies the Crab Nebula. On July fourth, 1054, Chinese astronomers recorded a guest star here so bright that it was visible in daylight for twenty three days.');
        await S.say('It was a supernova. Today its wreckage is still expanding, and at the center spins a pulsar, the crushed core of the star, only about twenty kilometers wide, turning around thirty times every second.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const B = bull(S); const alc = S.star('Alcyone');
        const stars = [B.ald, ...B.hyades, B.eln, alc];
        S.lines('v', B.v, { dur: 0.5 });
        await S.fly({ to: stars, fov: 50, sec: 2 });
        await S.say('In the sky, Aldebaran, the Hyades and the Pleiades look like neighbors. Let’s fly out and see how far apart they really are.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars, segs: B.v.filter(([a, b]) => stars.includes(a) && stars.includes(b)), highlight: B.hyades, familyLabel: 'Hyades cluster: about 150 light-years' });
        S.remove('v');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(80, 9, { dist: 1.5, fov: 50 });
        S.cards([{ icon: '🟠', title: 'Aldebaran: ~65 ly', text: 'A foreground star' }, { icon: '💚', title: 'Hyades: ~150 ly', text: 'A true family of stars' }, { icon: '🔵', title: 'Pleiades: ~440 ly', text: 'Far in the background' }]);
        await S.sayWhile('Aldebaran is close to us. The Hyades family is more than twice as far. And the Pleiades are way out in the background, almost three times farther still.', st.orbit(140, 8));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What is Aldebaran?', options: ['The Bull’s eye, an orange giant', 'A planet', 'A star cluster'], answer: 0, explain: 'An orange giant about 65 light-years away.' },
          { q: 'What are the Pleiades?', options: ['Seven planets', 'A young cluster of stars', 'A galaxy'], answer: 1, explain: 'More than a thousand young stars.' },
          { q: 'What made the Crab Nebula?', options: ['A comet', 'A supernova seen in 1054', 'Colliding galaxies'], answer: 1, explain: 'It was bright enough to see in daylight.' },
          { q: 'Which is farthest from us?', options: ['Aldebaran', 'The Hyades', 'The Pleiades'], answer: 2, explain: 'About 440 light-years.' },
        ]);
      },
    },
  ],
};
