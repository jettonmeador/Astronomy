// "Ophiuchus" observatory show.
import { conSegs, radec } from './common.js';

const KEPLER = radec(262.67, -21.49), BARNARD = radec(269.45, 4.69);

export default {
  id: 'ophiuchus', title: 'Ophiuchus', subtitle: 'The forgotten thirteenth sign', icon: '🐍', mood: 'cosmic', minutes: 7,
  related: ['cOph', 'cSer', 'Rasalhague', 'Cebalrai', 'Sabik', 'M10', 'M12'],
  outro: 'On summer evenings, find the big dim coffin shape of Ophiuchus above Scorpius, with Rasalhague at its top near Hercules’s head.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Rasalhague'), { name: { value: 'Ophiuchus' } }),
  chapters: [
    {
      title: 'The Serpent Bearer',
      async run(S) {
        const r = S.star('Rasalhague');
        S.dim(0.7, 2);
        await Promise.all([S.title('Ophiuchus', 'The forgotten thirteenth sign', 'SkyLens Observatory presents'), S.fly({ to: S.con('Oph'), fov: 70, sec: 5 })]);
        await S.sayWhile('Meet Ophiuchus, the Serpent Bearer, a huge, dim constellation above Scorpius. He holds a giant snake, the constellation Serpens, which wraps around his body.', S.lines('o', conSegs(S, 'Oph'), { dur: 4 }), S.lines('s', conSegs(S, 'Ser'), { color: '#6fd3ff', width: 2, dur: 4 }));
        S.labels('n', [{ at: r, text: 'Rasalhague', sub: 'head of the serpent bearer' }], { size: 15 });
        S.cards([{ icon: '⚕️', title: 'Asclepius', text: 'The legendary healer' }, { icon: '🐍', title: 'Serpens', text: 'The only constellation split in two' }]);
        await S.say('The Greeks linked him with Asclepius, a healer so skilled he could bring the dead back to life. The snake wrapped around a staff, the Rod of Asclepius, is still a symbol of medicine today.');
        await S.say('Serpens, the snake, is the only constellation split into two pieces, a head and a tail, on either side of Ophiuchus.');
      },
    },
    {
      title: 'The Thirteenth Sign',
      async run(S) {
        const sco = S.con('Sco'), sgr = S.con('Sgr');
        S.lines('o', conSegs(S, 'Oph'), { dur: 0.5 });
        await S.fly({ to: [S.con('Oph'), sco, sgr], fov: 90, sec: 3 });
        S.cards([{ icon: '☀️', title: 'Nov 29 to Dec 17', text: 'The Sun passes through Ophiuchus' }, { icon: '♏', title: 'Only a week in Scorpius', text: 'Around Nov 23 to Nov 29' }, { icon: '📜', title: 'Borders set in 1930', text: 'By the International Astronomical Union' }]);
        await S.say('Here is a surprise. The Sun’s yearly path through the stars passes through thirteen constellations, not twelve. Every year from about November twenty ninth to December seventeenth, the Sun is in Ophiuchus, longer than it spends in Scorpius.');
        await S.say('The twelve signs of astrology were fixed by tradition more than two thousand years ago and don’t follow the real constellations. In astronomy, though, Ophiuchus is a full member of the zodiac.');
      },
    },
    {
      title: 'The Last Supernova',
      async run(S) {
        S.lines('o', conSegs(S, 'Oph'), { dur: 0.5 });
        await S.fly({ to: KEPLER, fov: 25, sec: 3 });
        S.halo('k', [KEPLER], { color: '#ff9f80', r: 22 }); S.labels('kl', [{ at: KEPLER, text: 'Kepler’s Supernova', sub: 'October 1604' }], { color: '#ffb08a', size: 16 });
        S.cards([{ icon: '💥', title: 'October 1604', text: 'Brighter than any star' }, { icon: '🔭', title: 'Watched by Johannes Kepler', text: 'For a whole year' }, { icon: '⏳', title: 'The last one we’ve seen', text: 'In our galaxy, with the naked eye' }]);
        await S.say('In October 1604, a brilliant new star blazed out right here, brighter than any other star in the sky. Johannes Kepler studied it for a year, so today we call it Kepler’s Supernova.');
        await S.say('It is the most recent exploding star in our own galaxy that anyone has seen with the naked eye. Astronomers think our galaxy should have a few supernovas every century, so we are overdue. Dust probably hides most of them.');
      },
    },
    {
      title: 'Barnard’s Star',
      async run(S) {
        S.lines('o', conSegs(S, 'Oph'), { dur: 0.5 });
        await S.fly({ to: BARNARD, fov: 20, sec: 3 });
        S.halo('b', [BARNARD], { color: '#ff7b54', r: 18 }); S.labels('bl', [{ at: BARNARD, text: 'Barnard’s Star', sub: 'just 6 light-years' }], { color: '#ffa98a', size: 16 });
        S.cards([{ icon: '🏠', title: '6 light-years away', text: 'The closest single star to the Sun' }, { icon: '🏃', title: 'The fastest-moving star', text: 'Across our sky' }, { icon: '🪐', title: 'Four small planets', text: 'Confirmed in 2025' }]);
        await S.say('Hiding here is a faint red dwarf called Barnard’s Star, too dim to see without a telescope. It is only six light years away, the closest star to us after the Alpha Centauri family.');
        await S.say('It moves across our sky faster than any other star, drifting the width of the full Moon in less than two hundred years. In 2025, astronomers confirmed four small rocky planets orbiting it.');
      },
    },
    {
      title: 'Ancient Star Balls',
      async run(S) {
        const m10 = S.dso('M10'), m12 = S.dso('M12');
        S.lines('o', conSegs(S, 'Oph'), { dur: 0.5 });
        await S.fly({ to: [m10, m12], fov: 15, sec: 3 });
        S.halo('g', [m10, m12], { color: '#9fffe0', r: 18 }); S.labels('gl', [{ at: m10, text: 'M10' }, { at: m12, text: 'M12' }], { color: '#9fffe0', size: 15 });
        S.cards([{ icon: '🌐', title: 'Seven Messier globulars', text: 'Tied with Sagittarius for the most' }, { icon: '👯', title: 'M10 and M12', text: 'A pair for binoculars' }]);
        await S.say('Ophiuchus lies toward the center of our galaxy, where ancient globular clusters crowd together. It holds seven of the globular clusters in Charles Messier’s famous catalog, tied with Sagittarius for the most of any constellation. M10 and M12, side by side, are an easy pair for binoculars.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What is Ophiuchus holding?', options: ['A bow', 'A giant serpent', 'A lyre'], answer: 1, explain: 'The constellation Serpens.' },
          { q: 'How many constellations does the Sun pass through?', options: ['12', '13', '88'], answer: 1, explain: 'Including Ophiuchus.' },
          { q: 'Whose supernova appeared here in 1604?', options: ['Kepler’s', 'Tycho’s', 'Galileo’s'], answer: 0, explain: 'The last one seen in our galaxy.' },
          { q: 'What is special about Barnard’s Star?', options: ['It is the brightest star', 'It moves fastest across our sky', 'It is a planet'], answer: 1, explain: 'And it is just 6 light-years away.' },
        ]);
      },
    },
  ],
};
