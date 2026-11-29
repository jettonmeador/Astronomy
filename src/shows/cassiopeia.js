// "Cassiopeia" observatory show.
import { conSegs, starB } from './common.js';
import { D2R } from '../util.js';

const radec = (ra, dec) => { const r = ra * D2R, d = dec * D2R; return [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)]; };
const TYCHO = radec(6.33, 64.14);   // SN 1572 (Tycho's supernova)
const CASA = radec(350.85, 58.81);  // Cassiopeia A supernova remnant

function wShape(S) {
  const s = { caph: starB(S, 'β Cas'), schedar: starB(S, 'α Cas'), navi: starB(S, 'γ Cas'), ruchbah: starB(S, 'δ Cas'), segin: starB(S, 'ε Cas') };
  const list = [s.caph, s.schedar, s.navi, s.ruchbah, s.segin];
  return { s, list, segs: [[s.caph, s.schedar], [s.schedar, s.navi], [s.navi, s.ruchbah], [s.ruchbah, s.segin]] };
}

export default {
  id: 'cassiopeia', title: 'Cassiopeia', subtitle: 'The Queen on her throne', icon: '👑', mood: 'wonder', minutes: 8,
  related: ['cCas', 'Schedar', 'Caph', 'Ruchbah', 'Segin', 'Cih'],
  outro: 'Find the bright W opposite the Big Dipper, then hop to the Andromeda Galaxy, 2.5 million light-years away.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.bayer === 'γ Cas'), { name: { value: 'Cassiopeia' } }),
  chapters: [
    {
      title: 'The Queen’s W',
      async run(S) {
        const C = wShape(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Cassiopeia', 'The Queen on her throne', 'SkyLens Observatory presents'), S.fly({ to: C.list, fov: 45, sec: 5 })]);
        await S.sayWhile('High in the north on autumn and winter evenings, five bright stars form a giant letter W. This is Cassiopeia, the Queen.', S.lines('w', C.segs, { dur: 3 }));
        S.labels('n', [{ at: C.s.caph, text: 'Caph' }, { at: C.s.schedar, text: 'Schedar' }, { at: C.s.navi, text: 'Navi' }, { at: C.s.ruchbah, text: 'Ruchbah' }, { at: C.s.segin, text: 'Segin' }], { stagger: 0.5 });
        S.cards([{ icon: '🔄', title: 'W or M', text: 'It flips as it circles the pole' }, { icon: '🌙', title: 'Visible all year', text: 'From most northern latitudes' }]);
        await S.say('As the night goes on, the Queen wheels around the North Star. Sometimes she looks like a W, and sometimes like an M. From most of the northern hemisphere, she never sets.');
      },
    },
    {
      title: 'The Vain Queen',
      async run(S) {
        const C = wShape(S);
        await S.fly({ to: [C.s.schedar, S.con('And'), S.con('Per'), S.con('Cep')], fov: 95, sec: 3.5 });
        S.lines('w', C.segs, { dur: 0.6 });
        await S.sayWhile('In Greek myth, Queen Cassiopeia boasted that her daughter Andromeda was more beautiful than the sea nymphs. The sea god Poseidon was furious, and sent a sea monster to ravage the coast.',
          S.lines('and', conSegs(S, 'And'), { color: '#ffc7ee', width: 2, dur: 3 }));
        S.text('tA', S.con('And'), 'ANDROMEDA', { size: 15, color: '#ffc7ee' });
        await S.sayWhile('Andromeda was chained to a rock as a sacrifice, until the hero Perseus swooped in and rescued her.',
          S.lines('per', conSegs(S, 'Per'), { color: '#9fd0ff', width: 2, dur: 3 }));
        S.text('tP', S.con('Per'), 'PERSEUS', { size: 15, color: '#9fd0ff' });
        await S.sayWhile('The whole family is in the sky together, including King Cepheus. And as punishment for her pride, Cassiopeia must circle the pole on her throne, hanging upside down for half of every night.',
          S.lines('cep', conSegs(S, 'Cep'), { color: '#ffd166', width: 2, dur: 3 }));
        S.text('tC', S.con('Cep'), 'CEPHEUS', { size: 15, color: '#ffd166' });
        S.cards([{ icon: '👸', title: 'A family in the sky', text: 'Cassiopeia, Cepheus, Andromeda, Perseus' }]);
        await S.wait(1500);
      },
    },
    {
      title: 'Across from the Dipper',
      async run(S) {
        const C = wShape(S); const pol = S.star('Polaris'); const megrez = S.star('Megrez');
        const dip = ['Alkaid', 'Mizar', 'Alioth', 'Megrez', 'Phecda', 'Merak', 'Dubhe'].map((n) => S.star(n));
        S.ground(true);
        await S.fly({ to: pol, fov: 110, sec: 3.5 });
        S.lines('w', C.segs, { dur: 1 });
        S.lines('d', [[dip[0], dip[1]], [dip[1], dip[2]], [dip[2], dip[3]], [dip[3], dip[6]], [dip[6], dip[5]], [dip[5], dip[4]], [dip[4], dip[3]]], { color: '#6fd3ff', dur: 2 });
        S.halo('p', [pol], { r: 14 }); S.labels('pl', [{ at: pol, text: 'Polaris' }]);
        await S.sayWhile('Cassiopeia and the Big Dipper sit on opposite sides of Polaris, like two riders on a giant Ferris wheel. When one is high, the other is low.', S.arrow('x', [C.s.navi, pol, megrez], { color: '#ffd166', dur: 3 }));
        S.cards([{ icon: '🎡', title: 'Opposite riders', text: 'When the Dipper is low, the W is high' }]);
        await S.say('That makes Cassiopeia the perfect backup. On autumn evenings, when the Dipper sinks low in the north, the bright W is riding high, ready to guide you to the North Star.');
        await S.timeLapse(12, 8);
        S.resetTime();
      },
    },
    {
      title: 'The Star Named Backwards',
      async run(S) {
        const C = wShape(S);
        S.lines('w', C.segs, { dur: 0.5 });
        await S.fly({ to: C.s.navi, fov: 18, sec: 3 });
        S.halo('n', [C.s.navi], { color: '#9fd0ff', r: 22 }); S.labels('nl', [{ at: C.s.navi, text: 'Navi', sub: 'Gamma Cassiopeiae' }], { size: 17, color: '#cfe6ff' });
        S.cards([{ icon: '🚀', title: 'Navi = “Ivan” backwards', text: 'Astronaut Gus Grissom’s middle name' }, { icon: '💫', title: 'A whirling star', text: 'Spins so fast it sheds a disk of gas' }]);
        await S.say('The center star of the W has an unusual nickname: Navi. Astronaut Gus Grissom named it as a joke, spelling his own middle name, Ivan, backwards. NASA crews used it as a navigation star, and the name stuck.');
        await S.say('Navi is a hot, blue star that spins so fast it flings off a disk of glowing gas. It flickers in brightness unpredictably, and it became the prototype for a whole class of restless stars.');
      },
    },
    {
      title: 'Stars That Exploded',
      async run(S) {
        const C = wShape(S);
        S.lines('w', C.segs, { dur: 0.5 });
        await S.fly({ to: [C.s.caph, C.s.navi, TYCHO], fov: 35, sec: 3 });
        S.halo('t', [TYCHO], { color: '#ff9f80', r: 20 }); S.labels('tl', [{ at: TYCHO, text: 'Tycho’s Star', sub: 'November 1572' }], { color: '#ffb08a', size: 16 });
        S.cards([{ icon: '🌟', title: 'November 1572', text: 'A “new star” outshines Venus' }, { icon: '📡', title: 'Cassiopeia A', text: 'The brightest radio source beyond the Sun' }]);
        await S.say('In November 1572, a brilliant new star blazed up right here, brighter than Venus. The Danish astronomer Tycho Brahe measured it carefully and proved it was far beyond the Moon. The heavens, it turned out, could change.');
        await S.say('We now know it was a supernova, a star exploding.');
        await S.fly({ to: [C.s.caph, CASA], fov: 35, sec: 3 });
        S.halo('a', [CASA], { color: '#9fffe0', r: 20 }); S.labels('al', [{ at: CASA, text: 'Cassiopeia A', sub: 'supernova remnant' }], { color: '#9fffe0', size: 16 });
        await S.say('Another star exploded nearby, and its light reached Earth around three hundred fifty years ago, apparently without anyone noticing. Its expanding cloud, Cassiopeia A, is the youngest known supernova remnant in our galaxy, and the brightest source of radio waves in the sky beyond our Sun.');
      },
    },
    {
      title: 'Gateway to Andromeda',
      async run(S) {
        const C = wShape(S); const m31 = S.dso('M31');
        S.lines('w', C.segs, { dur: 0.5 });
        await S.fly({ to: [C.s.navi, m31], fov: 55, sec: 3 });
        await S.sayWhile('The W is also a signpost. Follow a line from Navi through Schedar, about three times as far.', S.arrow('ar', [C.s.navi, C.s.schedar, m31], { dur: 3 }));
        const hit = await S.askTap({ prompt: 'Tap the faint smudge at the end of the arrow', answer: m31, radius: 50, hint: 'It’s a dim oval glow near the arrowhead.' });
        await S.fly({ to: m31, fov: 12, sec: 3 });
        S.halo('m', [m31], { color: '#ffc7ee', r: 36 }); S.labels('ml', [{ at: m31, text: 'Andromeda Galaxy', sub: '2.5 million light-years' }], { color: '#ffd6f0', size: 17 });
        if (hit) await S.say('You found it: the Andromeda Galaxy.'); else await S.say('Here it is: the Andromeda Galaxy.');
        S.cards([{ icon: '🌌', title: '2.5 million light-years', text: 'The farthest thing your eyes can see' }, { icon: '✨', title: 'About a trillion stars', text: 'Bigger than our Milky Way' }]);
        await S.say('It is a whole galaxy of about a trillion stars, two and a half million light years away. The light you see from it left before our species existed. It is the most distant thing you can see with your own eyes.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What letter does Cassiopeia look like?', options: ['A W or an M', 'A V', 'An L'], answer: 0, explain: 'It flips as it circles the pole.' },
          { q: 'Where is Cassiopeia compared with the Big Dipper?', options: ['Right next to it', 'Opposite it, across Polaris', 'In the southern sky'], answer: 1, explain: 'When one is high, the other is low.' },
          { q: 'What did Tycho Brahe see in 1572?', options: ['A comet', 'A supernova', 'An eclipse'], answer: 1, explain: 'A star exploding, brighter than Venus.' },
          { q: 'How far away is the Andromeda Galaxy?', options: ['2.5 light-years', '2,500 light-years', '2.5 million light-years'], answer: 2, explain: 'The farthest thing you can see with your eyes.' },
        ]);
      },
    },
  ],
};
