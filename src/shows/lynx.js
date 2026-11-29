// "Lynx, Camelopardalis, Leo Minor and Sextans" observatory show.
import { conSegs, radec } from './common.js';

const KEMBLE = radec(56.0, 63.3), VOORWERP = radec(145.27, 34.72);

export default {
  id: 'lynx', title: 'The Quiet North', subtitle: 'Lynx, the Giraffe, the Lion Cub and the Sextant', icon: '🐈', mood: 'wonder', minutes: 6,
  related: ['cLyn', 'cCam', 'cLMi', 'cSex'],
  outro: 'These faint constellations fill the gaps between bright ones. On a dark winter or spring night, sweep them with binoculars and see what you find.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Capella'), { name: { value: 'Camelopardalis, near Capella' } }),
  chapters: [
    {
      title: 'Filling the Gaps',
      async run(S) {
        S.dim(0.7, 2);
        await Promise.all([S.title('The Quiet North', 'Lynx, the Giraffe, the Lion Cub and the Sextant', 'SkyLens Observatory presents'), S.fly({ to: [S.con('Lyn'), S.con('Cam')], fov: 80, sec: 5 })]);
        await S.sayWhile('Between the bright patterns of the northern sky are dim gaps. In the sixteen and seventeen hundreds, astronomers filled them with new constellations. Here are four of them.', S.lines('ly', conSegs(S, 'Lyn'), { dur: 3 }), S.lines('ca', conSegs(S, 'Cam'), { color: '#ffd166', dur: 3 }));
        S.cards([{ icon: '🐈', title: 'Lynx, 1687', text: 'You need the eyes of a lynx to see it' }, { icon: '🦒', title: 'Camelopardalis, 1612', text: 'The Giraffe, by Petrus Plancius' }]);
        await S.say('Johannes Hevelius named Lynx with a joke: its stars are so faint that you need the sharp eyes of a lynx to see them. Next to it stretches the Giraffe, Camelopardalis, a huge but very faint constellation near the pole.');
      },
    },
    {
      title: 'Kemble’s Cascade',
      async run(S) {
        await S.fly({ to: KEMBLE, fov: 12, sec: 3 });
        S.halo('k', [KEMBLE], { color: '#9fffe0', r: 40, pulse: false }); S.labels('kl', [{ at: KEMBLE, text: 'Kemble’s Cascade', sub: 'a waterfall of stars' }], { color: '#9fffe0', size: 15 });
        S.cards([{ icon: '🌊', title: 'Kemble’s Cascade', text: 'A chance line of over 20 stars' }, { icon: '🙏', title: 'Father Lucian Kemble', text: 'A Franciscan friar and amateur astronomer' }]);
        await S.say('In the Giraffe is a binocular treasure: a straight line of more than twenty stars, tumbling across the field of view like a waterfall. It is called Kemble’s Cascade, after Lucian Kemble, a Canadian friar and amateur astronomer who wrote to a magazine in 1980 about this lovely sight.');
      },
    },
    {
      title: 'Hanny’s Voorwerp',
      async run(S) {
        await S.fly({ to: [S.con('LMi'), VOORWERP], fov: 30, sec: 4 });
        S.lines('lm', conSegs(S, 'LMi'), { dur: 2 });
        S.halo('v', [VOORWERP], { color: '#7cffc4', r: 18 }); S.labels('vl', [{ at: VOORWERP, text: 'Hanny’s Voorwerp', sub: 'found by a volunteer' }], { color: '#7cffc4', size: 15 });
        S.cards([{ icon: '🦁', title: 'Leo Minor', text: 'The Lion Cub, above Leo' }, { icon: '👩‍🏫', title: 'Hanny van Arkel, 2007', text: 'A Dutch teacher on Galaxy Zoo' }, { icon: '💚', title: 'A glowing green cloud', text: 'Lit by a black hole that has gone quiet' }]);
        await S.say('Above Leo crouches Leo Minor, the Lion Cub. In 2007, a Dutch schoolteacher named Hanny van Arkel was classifying galaxies online for the Galaxy Zoo project, when she spotted a strange green blob beside a galaxy here.');
        await S.say('Professional astronomers were baffled. It turned out to be a vast cloud of gas, glowing because a giant black hole in the neighboring galaxy had blasted it with light, then switched off. It is still called Hanny’s Voorwerp, Dutch for Hanny’s object, proof that anyone can make a discovery.');
      },
    },
    {
      title: 'The Sextant',
      async run(S) {
        const reg = S.star('Regulus');
        await S.fly({ to: [S.con('Sex'), reg], fov: 40, sec: 4 });
        S.lines('sx', conSegs(S, 'Sex'), { color: '#ffd166', dur: 2 });
        S.cards([{ icon: '📐', title: 'Sextans', text: 'Hevelius’s astronomical sextant' }, { icon: '🔥', title: 'Lost in a fire, 1679', text: 'His observatory burned down' }]);
        await S.say('Below Regulus is Sextans, the Sextant. Hevelius named it after the instrument he used to measure star positions, which was destroyed when his observatory in Gdańsk burned down in 1679. He put it in the sky so it could never be lost again.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Why is it called Lynx?', options: ['You need a lynx’s eyes to see it', 'It looks like a cat', 'A lynx discovered it'], answer: 0, explain: 'Hevelius’s joke.' },
          { q: 'Who discovered Hanny’s Voorwerp?', options: ['A schoolteacher volunteer', 'The Hubble team', 'Galileo'], answer: 0, explain: 'Hanny van Arkel, on Galaxy Zoo.' },
          { q: 'What is Kemble’s Cascade?', options: ['A line of stars like a waterfall', 'A meteor shower', 'A river on Mars'], answer: 0, explain: 'A binocular favorite.' },
        ]);
      },
    },
  ],
};
