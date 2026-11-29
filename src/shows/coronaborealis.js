// "Corona Borealis" observatory show.
import { conSegs, radec } from './common.js';

const TCRB = radec(239.88, 25.92), RCRB = radec(237.97, 28.16);

export default {
  id: 'coronaborealis', title: 'Corona Borealis', subtitle: 'The Northern Crown and its sleeping star', icon: '👑', mood: 'wonder', minutes: 6,
  related: ['cCrB', 'Alphecca', 'Nusakan'],
  outro: 'Between Arcturus and Vega, look for a little semicircle of stars with one jewel. Keep an eye on it: one of its dim stars may suddenly flare.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Alphecca'), { name: { value: 'Corona Borealis' } }),
  chapters: [
    {
      title: 'The Northern Crown',
      async run(S) {
        const a = S.star('Alphecca'), arc = S.star('Arcturus');
        S.dim(0.7, 2);
        await Promise.all([S.title('Corona Borealis', 'The Northern Crown and its sleeping star', 'SkyLens Observatory presents'), S.fly({ to: [arc, S.con('CrB')], fov: 45, sec: 5 })]);
        await S.sayWhile('Just east of bright Arcturus is a small, perfect semicircle of stars: Corona Borealis, the Northern Crown.', S.lines('c', conSegs(S, 'CrB'), { color: '#ffd166', dur: 3 }));
        S.halo('a', [a], { color: '#ffffff', r: 18 }); S.labels('al', [{ at: a, text: 'Alphecca', sub: 'the jewel of the crown' }], { size: 15 });
        S.cards([{ icon: '💍', title: 'Ariadne’s crown', text: 'A wedding gift from Dionysus' }, { icon: '💃', title: 'Shawnee: dancing sisters', text: 'Star maidens in a circle' }, { icon: '💎', title: 'Alphecca', text: '“The bright one of the broken ring”' }]);
        await S.say('In Greek myth, this is the crown of Ariadne, the princess who helped Theseus escape the Minotaur’s labyrinth. The god Dionysus gave it to her on their wedding day, then threw it into the sky.');
        await S.say('The Shawnee people saw a circle of star maidens who came down from the sky to dance. Its brightest star, Alphecca, is the jewel of the crown.');
      },
    },
    {
      title: 'The Blaze Star',
      async run(S) {
        S.lines('c', conSegs(S, 'CrB'), { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [S.con('CrB'), TCRB], fov: 18, sec: 3 });
        S.halo('t', [TCRB], { color: '#ff9fd0', r: 20 }); S.labels('tl', [{ at: TCRB, text: 'T Coronae Borealis', sub: 'the Blaze Star' }], { color: '#ffc2e2', size: 15 });
        S.cards([{ icon: '💥', title: 'Erupted in 1866 and 1946', text: 'About every 80 years' }, { icon: '⚪', title: 'A white dwarf thief', text: 'Stealing gas from a red giant' }, { icon: '👀', title: 'Bright as the North Star', text: 'For a few nights when it blows' }]);
        await S.say('Next to the Crown is a star too faint to see, nicknamed the Blaze Star. It is really two stars: a red giant and a tiny white dwarf, which steals gas from its partner.');
        S.year('Blaze Star outburst');
        await S.tween(3, (f) => { const l = S.player.layers.get('t'); if (l) l.r = 20 + 30 * Math.sin(f * Math.PI); });
        S.year(null);
        await S.say('About every eighty years, the stolen gas piles up and explodes in a nuclear flash. For a few nights the star jumps to the brightness of Polaris, then fades. It blazed in 1866 and again in 1946, and astronomers have been watching for its next outburst since the mid 2020s. It is one of the few star explosions you can expect in your lifetime.');
      },
    },
    {
      title: 'The Reverse Nova',
      async run(S) {
        S.lines('c', conSegs(S, 'CrB'), { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [S.con('CrB'), RCRB], fov: 18, sec: 3 });
        S.halo('r', [RCRB], { color: '#c9a7ff', r: 18 }); S.labels('rl', [{ at: RCRB, text: 'R Coronae Borealis', sub: 'the star that fades' }], { color: '#e3d2ff', size: 15 });
        S.cards([{ icon: '🌫️', title: 'Puffs of soot', text: 'Carbon dust hides the star' }, { icon: '📉', title: 'Fades without warning', text: 'Sometimes for years' }]);
        await S.say('Inside the Crown is another strange star, R Coronae Borealis. Most of the time it is just at the edge of naked eye visibility. Then, without warning, it fades away, sometimes for months or years. It puffs out clouds of carbon soot that hide its light, until the soot drifts away.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Whose crown is Corona Borealis in Greek myth?', options: ['Ariadne’s', 'Cassiopeia’s', 'Hera’s'], answer: 0, explain: 'A wedding gift from Dionysus.' },
          { q: 'What makes the Blaze Star erupt?', options: ['A white dwarf stealing gas', 'A comet impact', 'Sunlight'], answer: 0, explain: 'About every 80 years.' },
          { q: 'Why does R Coronae Borealis fade?', options: ['It runs out of fuel', 'Clouds of soot hide it', 'The Moon blocks it'], answer: 1, explain: 'Carbon dust, until it drifts away.' },
        ]);
      },
    },
  ],
};
