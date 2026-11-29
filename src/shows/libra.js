// "Libra" observatory show.
import { conSegs, radec } from './common.js';

const G581 = radec(229.86, -7.72);

export default {
  id: 'libra', title: 'Libra', subtitle: 'The Scales, once the Scorpion’s claws', icon: '⚖️', mood: 'wonder', minutes: 5,
  related: ['cLib', 'Zubenelgenubi', 'Zubeneschamali'],
  outro: 'On late spring evenings, look just west of Scorpius for a faint lopsided box. Those are the Scales, once the Scorpion’s claws.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Zubeneschamali'), { name: { value: 'Libra' } }),
  chapters: [
    {
      title: 'The Scales',
      async run(S) {
        const zg = S.star('Zubenelgenubi'), zs = S.star('Zubeneschamali');
        S.dim(0.7, 2);
        await Promise.all([S.title('Libra', 'The Scales, once the Scorpion’s claws', 'SkyLens Observatory presents'), S.fly({ to: [S.con('Lib'), S.con('Sco')], fov: 70, sec: 5 })]);
        await S.sayWhile('Meet Libra, the Scales, a faint, lopsided box of stars next to Scorpius. It is the only sign of the zodiac that is an object rather than a living creature.', S.lines('l', conSegs(S, 'Lib'), { dur: 4 }), S.lines('s', conSegs(S, 'Sco'), { color: '#6fd3ff', width: 2, dur: 4 }));
        S.labels('n', [{ at: zg, text: 'Zubenelgenubi', sub: 'the southern claw' }, { at: zs, text: 'Zubeneschamali', sub: 'the northern claw' }], { stagger: 0.4, size: 14 });
        S.cards([{ icon: '🦂', title: 'Once the claws', text: 'Of Scorpius, to the Greeks' }, { icon: '⚖️', title: 'The Romans’ Scales', text: 'Held by Astraea, goddess of justice' }, { icon: '🌗', title: 'Balance of day and night', text: 'The Sun was here at the September equinox' }]);
        await S.say('To the ancient Greeks these stars were the claws of the Scorpion. The names of its two brightest stars still say so: Zubenelgenubi and Zubeneschamali, the southern and the northern claw.');
        await S.say('The Romans turned the claws into a pair of scales. Long ago, the Sun stood here at the September equinox, when day and night are balanced. The scales are often shown held by Virgo next door, as the goddess of justice.');
      },
    },
    {
      title: 'A Green Star and Distant Worlds',
      async run(S) {
        const zs = S.star('Zubeneschamali');
        S.lines('l', conSegs(S, 'Lib'), { dur: 0.5 });
        await S.fly({ to: [zs, G581], fov: 30, sec: 3 });
        S.halo('z', [zs], { color: '#9fffc0', r: 20 });
        S.halo('g', [G581], { color: '#ff7b54', r: 16 }); S.labels('gl', [{ at: G581, text: 'Gliese 581', sub: 'a red dwarf with planets' }], { color: '#ffa98a', size: 15 });
        S.cards([{ icon: '💚', title: 'A “green” star?', text: 'Some observers swear Zubeneschamali looks green' }, { icon: '🪐', title: 'Gliese 581', text: 'A red dwarf with planets, 20 light-years away' }]);
        await S.say('Zubeneschamali is famous for a strange reason: some stargazers say it looks faintly green, the only naked eye star described that way. Most people see it as blue white. Take a look and decide for yourself.');
        await S.say('Nearby, too faint to see, is Gliese 581, a small red dwarf just twenty light years away. It was one of the first stars found with several small planets, and it made headlines in the search for worlds where water could be liquid.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What were Libra’s stars to the ancient Greeks?', options: ['The Scorpion’s claws', 'A crown', 'A ship'], answer: 0, explain: 'Their names still mean the claws.' },
          { q: 'What makes Libra unique in the zodiac?', options: ['It is an object, not a creature', 'It is the brightest', 'It never sets'], answer: 0, explain: 'A pair of scales.' },
        ]);
      },
    },
  ],
};
