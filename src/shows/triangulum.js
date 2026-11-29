// "Triangulum, Lacerta and Equuleus" observatory show.
import { conSegs } from './common.js';

export default {
  id: 'triangulum', title: 'Triangulum & Friends', subtitle: 'The Triangle, the Lizard and the Little Horse', icon: '🔺', mood: 'cosmic', minutes: 6,
  related: ['cTri', 'cLac', 'cEqu', 'Mothallah', 'M33'],
  outro: 'Under truly dark autumn skies, look between Andromeda’s stars and the Triangle for the faint glow of M33, 2.7 million light-years away.',
  findTarget: (sky) => Object.create(sky.byId.get('M33'), { name: { value: 'the Triangulum Galaxy' } }),
  chapters: [
    {
      title: 'The Triangle and Its Galaxy',
      async run(S) {
        const m33 = S.dso('M33'), mir = S.star('Mirach'), mo = S.star('Mothallah');
        S.dim(0.7, 2);
        await Promise.all([S.title('Triangulum & Friends', 'The Triangle, the Lizard and the Little Horse', 'SkyLens Observatory presents'), S.fly({ to: [S.con('Tri'), mir], fov: 30, sec: 5 })]);
        await S.sayWhile('Below Andromeda is a small, skinny triangle of stars: Triangulum, the Triangle. The Greeks thought it looked like the Greek letter delta, or the triangle shaped Nile delta.', S.lines('t', conSegs(S, 'Tri'), { color: '#ffd166', dur: 3 }));
        S.labels('n', [{ at: mo, text: 'Mothallah' }, { at: mir, text: 'Mirach' }], { size: 15 });
        await S.say('Between the Triangle and the star Mirach in Andromeda, just inside the Triangle’s border, is a very faint glow.');
        const hit = await S.askTap({ prompt: 'Tap the faint glow between the Triangle and Mirach', answer: m33, radius: 55, hint: 'About halfway along a line from Mirach to the tip of the Triangle.' });
        await S.fly({ to: m33, fov: 6, sec: 3 });
        S.blob('g', [{ at: m33, deg: 0.5, squash: 0.65, rot: 0.4 }], { color: 'rgba(200,190,255,0.6)' });
        S.halo('m', [m33], { color: '#c9a7ff', r: 30 }); S.labels('ml', [{ at: m33, text: 'Triangulum Galaxy', sub: 'M33' }], { color: '#e3d2ff', size: 16 });
        if (hit) await S.say('You found the Triangulum Galaxy.'); else await S.say('Here it is: the Triangulum Galaxy.');
        S.cards([{ icon: '🌌', title: '~2.7 million light-years', text: 'Third-largest in our Local Group' }, { icon: '👁️', title: 'The farthest naked-eye object?', text: 'Only under the very darkest skies' }, { icon: '⭐', title: '~40 billion stars', text: 'A tenth of our Milky Way' }]);
        await S.say('This is the Triangulum Galaxy, a spiral of about forty billion stars, two point seven million light years away. It is the third largest galaxy in our Local Group, after Andromeda and the Milky Way. Under exceptionally dark skies, people with sharp eyes can just glimpse it, making it perhaps the most distant thing visible to the naked eye.');
      },
    },
    {
      title: 'The Lizard',
      async run(S) {
        await S.fly({ to: [S.con('Lac'), S.star('Deneb')], fov: 40, sec: 4 });
        await S.sayWhile('Between Cygnus and Andromeda scurries a little zigzag of faint stars: Lacerta, the Lizard, created by Johannes Hevelius in 1687 to fill a gap in the sky.', S.lines('l', conSegs(S, 'Lac'), { dur: 3 }));
        S.cards([{ icon: '🦎', title: 'Lacerta', text: 'Created by Hevelius, 1687' }, { icon: '🔦', title: 'BL Lacertae', text: 'The prototype blazar' }]);
        await S.say('In 1929 astronomers cataloged a faint, flickering star here called BL Lacertae. Decades later it turned out not to be a star at all, but the blazing core of a distant galaxy, where a giant black hole fires a jet of particles almost straight at us. Objects like it are now called blazars, in its honor.');
      },
    },
    {
      title: 'The Little Horse',
      async run(S) {
        await S.fly({ to: [S.con('Equ'), S.con('Del')], fov: 30, sec: 4 });
        await S.sayWhile('Next to the Dolphin is Equuleus, the Little Horse, the second smallest constellation of all. Only its head is shown, peeking out beside the great winged horse Pegasus.', S.lines('e', conSegs(S, 'Equ'), { dur: 3 }), S.lines('d', conSegs(S, 'Del'), { color: '#6fd3ff', width: 2, dur: 3 }));
        S.cards([{ icon: '🐴', title: 'Equuleus', text: 'Second-smallest constellation' }, { icon: '📜', title: 'An ancient one', text: 'Listed by Ptolemy 1,900 years ago' }]);
        await S.say('Small as it is, it is ancient: Ptolemy listed it among his forty eight constellations nearly nineteen hundred years ago.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What is M33?', options: ['A spiral galaxy', 'A star cluster', 'A nebula'], answer: 0, explain: 'The Triangulum Galaxy.' },
          { q: 'What turned out to be inside BL Lacertae?', options: ['A black hole’s jet aimed at us', 'A planet', 'Two stars'], answer: 0, explain: 'It gave blazars their name.' },
          { q: 'Which is the second-smallest constellation?', options: ['Equuleus', 'Orion', 'Hydra'], answer: 0, explain: 'The Little Horse.' },
        ]);
      },
    },
  ],
};
