// "Lacaille's instruments" observatory show: Fornax, Sculptor, Pictor and the other southern tools.
import { conSegs, radec } from './common.js';

const HUDF = radec(53.16, -27.79), SCULPTOR_G = radec(11.89, -25.29), SGP = radec(12.86, -27.13), BETAPIC = radec(86.82, -51.07);

export default {
  id: 'lacaille', title: 'Lacaille’s Workshop', subtitle: 'Fornax, Sculptor, Pictor and the southern instruments', icon: '🔬', mood: 'cosmic', minutes: 7,
  related: ['cFor', 'cScl', 'cPic', 'cAnt', 'cPyx', 'cMic', 'cTel', 'cCae', 'cHor', 'cRet'],
  outro: 'These faint southern constellations look empty, but they are windows to the deep universe. Point a telescope at Fornax and you look across billions of years.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Fomalhaut'), { name: { value: 'Sculptor, beside Fomalhaut' } }),
  chapters: [
    {
      title: 'A Sky Full of Tools',
      async run(S) {
        S.dim(0.7, 2);
        await Promise.all([S.title('Lacaille’s Workshop', 'Fornax, Sculptor, Pictor and the southern instruments', 'SkyLens Observatory presents'), S.fly({ to: [S.con('For'), S.con('Scl'), S.con('Hor')], fov: 80, sec: 5 })]);
        await S.sayWhile('In 1751, the French astronomer Nicolas Louis de Lacaille set up a telescope at the Cape of Good Hope and mapped nearly ten thousand southern stars. He filled the empty spaces with fourteen new constellations, and almost all of them honored the tools of science and art.', S.lines('f', conSegs(S, 'For'), { dur: 3 }), S.lines('s', conSegs(S, 'Scl'), { color: '#6fd3ff', dur: 3 }), S.lines('h', conSegs(S, 'Hor'), { color: '#ffd166', dur: 3 }));
        S.cards([{ icon: '🔭', title: 'Telescopium and Microscopium', text: 'The telescope and the microscope' }, { icon: '🕰️', title: 'Horologium', text: 'A pendulum clock' }, { icon: '🧪', title: 'Fornax', text: 'A chemist’s furnace' }, { icon: '🧭', title: 'Pyxis and Antlia', text: 'A ship’s compass and an air pump' }]);
        await S.say('There is a telescope and a microscope, a pendulum clock, a chemist’s furnace, a sculptor’s studio, a painter’s easel, an engraver’s chisel, a ship’s compass, and even an air pump. They are faint, but each one is a little monument to the Age of Enlightenment.');
      },
    },
    {
      title: 'The Deepest View',
      async run(S) {
        S.lines('f', conSegs(S, 'For'), { dur: 0.5 });
        await S.fly({ to: HUDF, fov: 12, sec: 3 });
        S.halo('u', [HUDF], { color: '#7cffc4', r: 14 }); S.labels('ul', [{ at: HUDF, text: 'Hubble Ultra Deep Field', sub: 'a tiny speck of sky' }], { color: '#7cffc4', size: 15 });
        S.cards([{ icon: '🔍', title: 'Hubble Ultra Deep Field, 2004', text: 'About 10,000 galaxies in one tiny patch' }, { icon: '🌕', title: 'A tenth of the Moon’s width', text: 'The size of the patch' }, { icon: '⏳', title: '13 billion years back', text: 'Some of the first galaxies' }]);
        await S.say('In an empty looking corner of Fornax, the furnace, Hubble stared at one tiny patch of sky for more than eleven days. The patch was about a tenth the width of the full Moon, and it seemed to contain almost nothing.');
        await S.say('The result was the Hubble Ultra Deep Field: about ten thousand galaxies, some seen as they were more than thirteen billion years ago. Every patch of sky that size, anywhere, is just as crowded. The Webb telescope has now looked even deeper.');
      },
    },
    {
      title: 'The Sculptor and the Painter',
      async run(S) {
        await S.fly({ to: [SCULPTOR_G, SGP], fov: 20, sec: 3 });
        S.blob('sg', [{ at: SCULPTOR_G, deg: 0.45, squash: 0.3, rot: 0.8 }], { color: 'rgba(220,210,255,0.6)' });
        S.labels('sl', [{ at: SCULPTOR_G, text: 'Sculptor Galaxy', sub: 'NGC 253' }, { at: SGP, text: 'South galactic pole' }], { color: '#e3d2ff', size: 15 });
        S.cards([{ icon: '🗿', title: 'Sculptor Galaxy', text: 'A dusty spiral, ~11 million light-years' }, { icon: '🧭', title: 'The south galactic pole', text: 'Straight “down” out of our galaxy' }]);
        await S.say('Sculptor holds the south pole of our galaxy, where we look straight out of the Milky Way’s disk. Near it is the Sculptor Galaxy, a bright, dusty spiral seen almost edge on, and a favorite for binoculars in the south.');
        await S.fly({ to: BETAPIC, fov: 20, sec: 3 });
        S.halo('bp', [BETAPIC], { color: '#ffd166', r: 18 }); S.labels('bpl', [{ at: BETAPIC, text: 'Beta Pictoris', sub: 'a young solar system' }], { color: '#ffe7b0', size: 15 });
        S.cards([{ icon: '🎨', title: 'Pictor', text: 'The painter’s easel' }, { icon: '💿', title: 'A disk of dust, 1984', text: 'One of the first ever imaged' }, { icon: '🪐', title: 'Two giant planets', text: 'Photographed directly' }]);
        await S.say('In Pictor, the painter’s easel, is Beta Pictoris, a young star about sixty three light years away. In 1984 it became one of the first stars seen with a disk of dust, a solar system under construction. Since then astronomers have photographed two giant planets orbiting inside it.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What did Lacaille name most of his constellations after?', options: ['Tools of science and art', 'Kings and queens', 'Animals'], answer: 0, explain: 'Telescopes, clocks, furnaces and more.' },
          { q: 'What did the Hubble Ultra Deep Field reveal?', options: ['About 10,000 galaxies in a tiny patch', 'A new planet', 'Nothing at all'], answer: 0, explain: 'In the constellation Fornax.' },
          { q: 'What surrounds Beta Pictoris?', options: ['A disk of dust and planets', 'Rings of ice', 'A nebula'], answer: 0, explain: 'A young solar system.' },
        ]);
      },
    },
  ],
};
