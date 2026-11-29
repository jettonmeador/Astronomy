// "Cetus and Eridanus" observatory show.
import { conSegs, starB } from './common.js';

export default {
  id: 'cetus', title: 'Cetus & Eridanus', subtitle: 'The Whale, the River and the wonderful star', icon: '🐋', mood: 'cosmic', minutes: 7,
  related: ['cCet', 'cEri', 'Menkar', 'Diphda', 'Mira', 'Achernar', 'Cursa', 'Zaurak', 'Acamar', 'M77'],
  outro: 'On autumn evenings, look below Aries and Pisces for the big dim Whale. Find Mira’s spot, and check it month by month.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Menkar'), { name: { value: 'Cetus' } }),
  chapters: [
    {
      title: 'The Sea Monster',
      async run(S) {
        const m = S.star('Menkar'), d = S.star('Diphda');
        S.dim(0.7, 2);
        await Promise.all([S.title('Cetus & Eridanus', 'The Whale, the River and the wonderful star', 'SkyLens Observatory presents'), S.fly({ to: S.con('Cet'), fov: 70, sec: 5 })]);
        await S.sayWhile('Meet Cetus, one of the largest constellations in the sky. Today we call it the Whale, but to the Greeks it was a sea monster.', S.lines('c', conSegs(S, 'Cet'), { dur: 4 }));
        S.labels('n', [{ at: m, text: 'Menkar', sub: 'the nose' }, { at: d, text: 'Diphda', sub: 'the tail' }], { stagger: 0.4, size: 15 });
        S.cards([{ icon: '🐉', title: 'The monster of the Andromeda myth', text: 'Turned to stone by Medusa’s head' }, { icon: '📏', title: 'Fourth-largest constellation', text: 'But mostly faint stars' }]);
        await S.say('This is the monster sent to devour princess Andromeda. Perseus held up the head of Medusa, and the beast turned to stone. Now it swims in the part of the sky called the Sea, beside the Fishes and the Water Bearer.');
      },
    },
    {
      title: 'Mira, the Wonderful',
      async run(S) {
        const mira = S.star('Mira');
        S.lines('c', conSegs(S, 'Cet'), { dur: 0.5 });
        await S.fly({ to: mira, fov: 20, sec: 3 });
        S.halo('m', [mira], { color: '#ff7b54', r: 24 }); S.labels('ml', [{ at: mira, text: 'Mira', sub: '“the wonderful”' }], { color: '#ffa98a', size: 17 });
        S.cards([{ icon: '🔭', title: 'David Fabricius, 1596', text: 'Saw a star appear, then vanish' }, { icon: '📈', title: 'An 11-month cycle', text: 'From easy to see to invisible' }, { icon: '☄️', title: 'A 13-light-year tail', text: 'Found by a space telescope in 2007' }]);
        await S.say('Here is one of the most famous stars in history, Mira. In 1596, an astronomer named David Fabricius saw a star here, watched it fade, and then disappear. Years later it came back.');
        S.year('Mira brightening and fading');
        await S.tween(4, (f) => { const l = S.player.layers.get('m'); if (l) { l.r = 12 + 24 * Math.sin(f * Math.PI); } });
        S.year(null);
        await S.say('Mira is a dying red giant that swells and shrinks, brightening and fading over about eleven months. At its brightest, it is easy to see. At its faintest, you need a telescope. It was named Mira, the wonderful, because no one had imagined a star could change like that.');
        await S.say('In 2007, an ultraviolet space telescope found that Mira is racing through space trailing a tail of gas thirteen light years long, like a comet.');
      },
    },
    {
      title: 'Is Anybody Out There?',
      async run(S) {
        const tau = starB(S, 'τ Cet'), eps = starB(S, 'ε Eri');
        S.lines('c', conSegs(S, 'Cet'), { dur: 0.5 });
        await S.fly({ to: [tau, eps], fov: 50, sec: 3 });
        S.halo('t', [tau, eps], { color: '#7cffc4', r: 18 });
        S.labels('tl', [{ at: tau, text: 'Tau Ceti', sub: '12 light-years' }, { at: eps, text: 'Epsilon Eridani', sub: '10.5 light-years' }], { color: '#7cffc4', size: 15 });
        S.cards([{ icon: '📡', title: 'Project Ozma, 1960', text: 'The first search for alien radio signals' }, { icon: '☀️', title: 'Sun-like neighbors', text: 'Both close and similar to our Sun' }, { icon: '🪐', title: 'Planets found', text: 'Around both stars' }]);
        await S.say('These two faint stars are among our closest neighbors that resemble the Sun. Tau Ceti is twelve light years away and Epsilon Eridani just ten and a half.');
        await S.say('In 1960, astronomer Frank Drake aimed a radio telescope at these two stars in Project Ozma, the very first scientific search for signals from alien civilizations. He heard nothing, but the search had begun. Today we know both stars have planets.');
      },
    },
    {
      title: 'The River',
      async run(S) {
        const a = S.star('Achernar'), cu = S.star('Cursa'), rig = S.star('Rigel');
        await S.fly({ to: [cu, a, rig], fov: 110, sec: 4 });
        await S.sayWhile('Next to the Whale flows Eridanus, the River, a long winding line of stars. It begins near Rigel at Orion’s foot and meanders far, far south.', S.lines('e', conSegs(S, 'Eri'), { color: '#6fd3ff', dur: 5 }));
        S.halo('a', [a], { color: '#cfe6ff', r: 22 }); S.labels('al', [{ at: a, text: 'Achernar', sub: 'the end of the river' }, { at: cu, text: 'Cursa' }], { size: 15 });
        S.cards([{ icon: '🏞️', title: 'Sixth-largest constellation', text: 'Stretching nearly 60° from north to south' }, { icon: '🥏', title: 'Achernar', text: 'One of the flattest stars known' }]);
        await S.say('The river ends at Achernar, whose name means the end of the river. It is a hot blue star that spins so fast it is squashed: about a third wider at its equator than from pole to pole.');
        await S.say('In Greek myth, Eridanus is the river where Phaethon fell, after losing control of the chariot of the Sun.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What does Mira do?', options: ['It brightens and fades over about 11 months', 'It explodes every year', 'It never changes'], answer: 0, explain: 'A pulsing red giant.' },
          { q: 'What was Project Ozma looking for?', options: ['Comets', 'Alien radio signals', 'New planets'], answer: 1, explain: 'The first scientific search, in 1960.' },
          { q: 'What does Achernar mean?', options: ['The end of the river', 'The whale’s eye', 'The flat star'], answer: 0, explain: 'The far southern end of Eridanus.' },
        ]);
      },
    },
  ],
};
