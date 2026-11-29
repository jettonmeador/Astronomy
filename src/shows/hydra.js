// "Hydra, Corvus and Crater" observatory show.
import { conSegs, radec } from './common.js';

const ANTENNAE = radec(180.47, -18.87);

export default {
  id: 'hydra', title: 'Hydra, Corvus & Crater', subtitle: 'The Water Snake, the Crow and the Cup', icon: '🐦‍⬛', mood: 'wonder', minutes: 7,
  related: ['cHya', 'cCrv', 'cCrt', 'Alphard', 'Gienah', 'Algorab', 'Kraz', 'Alchiba', 'Alkes', 'M83', 'M68', 'M48'],
  outro: 'On spring evenings, find the Crow’s little four-sided sail below Spica, and the long Water Snake winding beneath Leo.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Alphard'), { name: { value: 'Hydra' } }),
  chapters: [
    {
      title: 'The Longest Constellation',
      async run(S) {
        const a = S.star('Alphard');
        S.dim(0.7, 2);
        await Promise.all([S.title('Hydra, Corvus & Crater', 'The Water Snake, the Crow and the Cup', 'SkyLens Observatory presents'), S.fly({ to: S.con('Hya'), fov: 120, sec: 5 })]);
        await S.sayWhile('Meet Hydra, the Water Snake, the largest of all eighty eight constellations. It winds more than a quarter of the way around the sky, from below Cancer all the way past Virgo.', S.lines('h', conSegs(S, 'Hya'), { dur: 6 }));
        S.halo('a', [a], { color: '#ffb36b', r: 20 }); S.labels('al', [{ at: a, text: 'Alphard', sub: 'the solitary one' }], { color: '#ffcf8a', size: 16 });
        S.cards([{ icon: '🐍', title: 'The largest constellation', text: 'More than 3% of the whole sky' }, { icon: '🕐', title: 'Six hours to rise', text: 'From head to tail' }, { icon: '🟠', title: 'Alphard', text: '“The solitary one,” alone in a dim region' }]);
        await S.say('Hydra is so long that its head rises a full six hours before its tail. Its only bright star, Alphard, means the solitary one, because it shines alone in an empty stretch of sky, the Water Snake’s orange heart.');
      },
    },
    {
      title: 'The Crow and the Cup',
      async run(S) {
        const sp = S.star('Spica'), g = S.star('Gienah'), al = S.star('Algorab');
        await S.fly({ to: [S.con('Crv'), S.con('Crt'), sp], fov: 60, sec: 4 });
        await S.sayWhile('Riding on the Water Snake’s back are two small constellations, Corvus the Crow, a little four sided shape like a sail, and Crater the Cup.', S.lines('cv', conSegs(S, 'Crv'), { color: '#ffd166', dur: 3 }), S.lines('ct', conSegs(S, 'Crt'), { color: '#6fd3ff', width: 2, dur: 3 }));
        S.cards([{ icon: '🐦‍⬛', title: 'Apollo’s crow', text: 'Sent to fetch water in a cup' }, { icon: '⛵', title: 'Spica’s sail', text: 'Corvus points up to Spica' }]);
        await S.say('In the Greek story, the god Apollo sent his crow to fetch water in a cup. The crow dawdled to eat figs, then came back with a water snake and a lie about why he was late. Apollo saw through it and threw all three into the sky, with the Cup just out of the thirsty Crow’s reach forever.');
        await S.arrow('sp', [g, al, sp], { dur: 3 });
        S.labels('sl', [{ at: sp, text: 'Spica' }], { size: 15 });
        await S.say('The top edge of the Crow’s sail points up to bright Spica in Virgo, a handy signpost.');
      },
    },
    {
      title: 'Colliding Galaxies',
      async run(S) {
        await S.fly({ to: [S.con('Crv'), ANTENNAE], fov: 18, sec: 3 });
        S.halo('a', [ANTENNAE], { color: '#c9a7ff', r: 18 }); S.labels('al', [{ at: ANTENNAE, text: 'The Antennae Galaxies', sub: 'two galaxies merging' }], { color: '#e3d2ff', size: 15 });
        S.cards([{ icon: '💞', title: 'Two galaxies colliding', text: 'About 45 million light-years away' }, { icon: '🐜', title: 'Long, curving tails', text: 'Like an insect’s antennae' }, { icon: '✨', title: 'A burst of new stars', text: 'Triggered by the crash' }]);
        await S.say('Beside the Crow, too faint for your eyes, two galaxies are crashing into each other. Long streams of stars flung out by the collision look like an insect’s antennae, so they are called the Antennae Galaxies.');
        await S.say('As their gas clouds slam together, they set off a firestorm of new star birth. It is a preview of what may happen when our Milky Way meets the Andromeda Galaxy.');
        const m83 = S.dso('M83');
        await S.fly({ to: m83, fov: 14, sec: 3 });
        S.halo('m', [m83], { color: '#c9a7ff', r: 18 }); S.labels('ml', [{ at: m83, text: 'Southern Pinwheel', sub: 'M83' }], { color: '#e3d2ff', size: 15 });
        await S.say('In the Water Snake’s tail is the Southern Pinwheel, a beautiful face on spiral galaxy where six supernovas have been spotted in the last century.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Which is the largest constellation?', options: ['Ursa Major', 'Hydra', 'Orion'], answer: 1, explain: 'The Water Snake.' },
          { q: 'What does Alphard mean?', options: ['The solitary one', 'The snake’s tail', 'The water'], answer: 0, explain: 'It shines alone.' },
          { q: 'What are the Antennae?', options: ['Two colliding galaxies', 'A comet', 'A double star'], answer: 0, explain: 'About 45 million light-years away.' },
        ]);
      },
    },
  ],
};
