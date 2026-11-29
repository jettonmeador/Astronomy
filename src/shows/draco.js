// "Draco and Cepheus" observatory show.
import { conSegs, starB, radec } from './common.js';

const CATSEYE = radec(269.64, 66.63);

export default {
  id: 'draco', title: 'Draco & Cepheus', subtitle: 'The Dragon and the King', icon: '🐉', mood: 'cosmic', minutes: 7,
  related: ['cDra', 'cCep', 'Thuban', 'Eltanin', 'Rastaban', 'Alderamin', 'Alfirk', 'Errai'],
  outro: 'The Dragon’s head is a little lopsided square of stars near Vega. Cepheus is a faint house shape beside Cassiopeia.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Eltanin'), { name: { value: 'Draco' } }),
  chapters: [
    {
      title: 'The Dragon',
      async run(S) {
        const th = S.star('Thuban'), el = S.star('Eltanin'), ra = S.star('Rastaban');
        S.dim(0.7, 2);
        await Promise.all([S.title('Draco & Cepheus', 'The Dragon and the King', 'SkyLens Observatory presents'), S.fly({ to: S.con('Dra'), fov: 75, sec: 5 })]);
        await S.sayWhile('Meet Draco, the Dragon. Its long body of faint stars winds between the Big and Little Dippers, around the north pole of the sky.', S.lines('d', conSegs(S, 'Dra'), { dur: 5 }));
        S.labels('n', [{ at: el, text: 'Eltanin' }, { at: ra, text: 'Rastaban' }, { at: th, text: 'Thuban' }], { stagger: 0.4 });
        S.cards([{ icon: '🍎', title: 'Ladon', text: 'Guardian of the golden apples' }, { icon: '🔄', title: 'Never sets', text: 'From most northern latitudes' }]);
        await S.say('In one Greek myth, this is Ladon, the dragon that guarded the golden apples of the Hesperides, slain by Hercules, whose foot rests on the Dragon’s head.');
        await S.say('The head is a small lopsided square of stars near brilliant Vega. The brightest, Eltanin, is the Dragon’s eye.');
      },
    },
    {
      title: 'A Star That Moved the Sky',
      async run(S) {
        const el = S.star('Eltanin');
        S.lines('d', conSegs(S, 'Dra'), { dur: 0.5 });
        await S.fly({ to: el, fov: 18, sec: 3 });
        S.halo('e', [el], { color: '#ffcf8a', r: 22 }); S.labels('el', [{ at: el, text: 'Eltanin', sub: 'the dragon’s eye' }], { color: '#ffcf8a', size: 16 });
        S.cards([{ icon: '🔭', title: 'James Bradley, 1725', text: 'Measured Eltanin night after night' }, { icon: '💡', title: 'Aberration of light', text: 'Proof that Earth moves' }]);
        await S.say('Eltanin passes almost straight overhead in London. In 1725, the astronomer James Bradley measured its position again and again, hoping to detect a tiny shift caused by its distance.');
        await S.say('Instead he found a different shift, caused by Earth’s motion around the Sun combined with the speed of light, like rain seeming to slant as you run through it. It was the first direct proof that Earth really moves around the Sun.');
        await S.fly({ to: CATSEYE, fov: 14, sec: 3 });
        S.halo('ce', [CATSEYE], { color: '#9fffe0', r: 18 }); S.labels('cel', [{ at: CATSEYE, text: 'Cat’s Eye Nebula', sub: 'a dying star' }], { color: '#9fffe0', size: 15 });
        await S.say('Nearby lies the Cat’s Eye Nebula, the glowing shell of a dying star. Hubble pictures show intricate rings and shells, like the layers of an onion.');
      },
    },
    {
      title: 'The King',
      async run(S) {
        const al = S.star('Alderamin'), er = S.star('Errai'), cas = S.con('Cas');
        await S.fly({ to: [S.con('Cep'), cas], fov: 70, sec: 4 });
        await S.sayWhile('Next to Cassiopeia sits her husband, Cepheus, the King. His stars make a simple shape, like a child’s drawing of a house with a pointed roof.', S.lines('c', conSegs(S, 'Cep'), { color: '#6fd3ff', dur: 4 }));
        S.labels('n', [{ at: al, text: 'Alderamin' }, { at: er, text: 'Errai', sub: 'a future pole star' }], { stagger: 0.4 });
        S.cards([{ icon: '👑', title: 'King Cepheus', text: 'Father of Andromeda' }, { icon: '🧭', title: 'Errai', text: 'Pole star around 3000 AD' }, { icon: '🪐', title: 'Errai has a planet', text: 'Found in 2003' }]);
        await S.say('Cepheus was the father of Andromeda, and he watches over the whole family story nearby. As Earth’s axis slowly turns, the north pole of the sky is drifting toward Cepheus. Around the year three thousand, the star Errai will be the pole star, and it even has a planet of its own.');
      },
    },
    {
      title: 'The Star That Measured the Universe',
      async run(S) {
        const d = starB(S, 'δ Cep'), mu = starB(S, 'μ Cep');
        S.lines('c', conSegs(S, 'Cep'), { color: '#6fd3ff', dur: 0.5 });
        await S.fly({ to: [d, mu], fov: 30, sec: 3 });
        S.halo('d', [d], { color: '#fff1b8', r: 20 }); S.halo('m', [mu], { color: '#ff7b54', r: 20 });
        S.labels('l', [{ at: d, text: 'Delta Cephei', sub: 'the first Cepheid' }, { at: mu, text: 'Garnet Star', sub: 'Mu Cephei' }], { size: 15 });
        S.cards([{ icon: '💓', title: 'Pulses every 5.4 days', text: 'Discovered by John Goodricke, 1784' }, { icon: '👩‍🔬', title: 'Henrietta Leavitt, 1912', text: 'Found how to read a Cepheid’s true brightness' }, { icon: '📏', title: 'A cosmic yardstick', text: 'Used by Hubble to measure galaxies' }]);
        await S.say('This modest star, Delta Cephei, changed astronomy. It swells and shrinks, brightening and dimming every five and a half days, as John Goodricke discovered in 1784.');
        await S.say('In 1912, Henrietta Leavitt at Harvard found that the slower stars like this pulse, the brighter they truly are. That turned them into cosmic yardsticks. Edwin Hubble used one to prove that the Andromeda Galaxy lies far outside our own.');
        await S.say('Nearby is Herschel’s Garnet Star, one of the reddest stars you can see, and one of the largest known. Put it in place of the Sun and it would swallow Jupiter.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What did James Bradley’s observations of Eltanin prove?', options: ['Earth moves around the Sun', 'Stars are hot', 'The Moon is round'], answer: 0, explain: 'Through the aberration of light.' },
          { q: 'What shape does Cepheus make?', options: ['A W', 'A simple house', 'A cross'], answer: 1, explain: 'Like a child’s drawing.' },
          { q: 'Why are Cepheid stars so useful?', options: ['They point north', 'They are cosmic yardsticks', 'They never change'], answer: 1, explain: 'Thanks to Henrietta Leavitt.' },
          { q: 'Which future pole star is in Cepheus?', options: ['Errai', 'Vega', 'Thuban'], answer: 0, explain: 'Around the year 3000.' },
        ]);
      },
    },
  ],
};
