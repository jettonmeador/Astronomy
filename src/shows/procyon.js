// "Procyon and Monoceros" observatory show.
import { conSegs, radec } from './common.js';

const ROSETTE = radec(97.98, 4.94), V838 = radec(106.04, -3.85);

export default {
  id: 'procyon', title: 'Procyon & the Unicorn', subtitle: 'Canis Minor, Monoceros and the Winter Triangle', icon: '🦄', mood: 'wonder', minutes: 6,
  related: ['cCMi', 'cMon', 'Procyon', 'Gomeisa', 'M50'],
  outro: 'On winter evenings, connect Betelgeuse, Sirius and Procyon. The Unicorn hides inside that Winter Triangle.',
  findTarget: (sky) => sky.stars.find((s) => s.proper === 'Procyon'),
  chapters: [
    {
      title: 'The Little Dog',
      async run(S) {
        const p = S.star('Procyon'), g = S.star('Gomeisa'), b = S.star('Betelgeuse'), s = S.star('Sirius');
        S.dim(0.7, 2);
        await Promise.all([S.title('Procyon & the Unicorn', 'Canis Minor, Monoceros and the Winter Triangle', 'SkyLens Observatory presents'), S.fly({ to: [p, b, s], fov: 60, sec: 5 })]);
        await S.sayWhile('Three brilliant stars make a huge triangle on winter evenings: Betelgeuse in Orion, Sirius in the Great Dog, and Procyon in the Little Dog. This is the Winter Triangle.', S.lines('t', [[p, b], [b, s], [s, p]], { color: '#ffd166', dur: 4 }));
        S.lines('c', conSegs(S, 'CMi'), { dur: 1.5 });
        S.labels('n', [{ at: p, text: 'Procyon', sub: '11.5 light-years' }, { at: g, text: 'Gomeisa' }, { at: b, text: 'Betelgeuse' }, { at: s, text: 'Sirius' }], { stagger: 0.3, size: 15 });
        S.cards([{ icon: '🐕', title: 'Canis Minor', text: 'Just two bright stars' }, { icon: '🌅', title: '“Before the dog”', text: 'Procyon rises just before Sirius' }, { icon: '⚪', title: 'A white dwarf partner', text: 'Like Sirius, it has one' }]);
        await S.say('Canis Minor, the Little Dog, is mostly just two stars, Procyon and Gomeisa. Procyon’s name means before the dog, because from Greece it rose shortly before Sirius, the Dog Star.');
        await S.say('Procyon is one of our nearest neighbors, just eleven and a half light years away. And like Sirius, it has a tiny white dwarf companion, the burned out core of a star that died long ago.');
      },
    },
    {
      title: 'The Hidden Unicorn',
      async run(S) {
        await S.fly({ to: S.con('Mon'), fov: 55, sec: 4 });
        await S.sayWhile('Inside the Winter Triangle hides a constellation most people never notice, Monoceros, the Unicorn. Its stars are faint, but it lies right in the winter Milky Way.', S.lines('m', conSegs(S, 'Mon'), { color: '#c9a7ff', dur: 4 }));
        S.cards([{ icon: '🦄', title: 'Monoceros', text: 'Added by Petrus Plancius, 1612' }, { icon: '🌹', title: 'The Rosette Nebula', text: 'A rose of glowing gas' }]);
        await S.fly({ to: ROSETTE, fov: 8, sec: 3 });
        S.blob('ros', [{ at: ROSETTE, deg: 0.7 }], { color: 'rgba(255,120,150,0.6)' });
        S.halo('r', [ROSETTE], { color: '#ff9fb8', r: 30 }); S.labels('rl', [{ at: ROSETTE, text: 'Rosette Nebula', sub: '~5,000 light-years' }], { color: '#ffc2d2', size: 15 });
        await S.say('In the Unicorn blooms the Rosette Nebula, a huge round cloud of glowing gas with a cluster of young stars in its center, carving out a hole with their light. In long exposure photos it looks exactly like a red rose.');
      },
    },
    {
      title: 'The Light Echo',
      async run(S) {
        await S.fly({ to: V838, fov: 14, sec: 3 });
        S.halo('v', [V838], { color: '#ffd166', r: 20 }); S.labels('vl', [{ at: V838, text: 'V838 Monocerotis', sub: 'flared in 2002' }], { color: '#ffe7b0', size: 15 });
        S.cards([{ icon: '💡', title: 'January 2002', text: 'Briefly 600,000 times the Sun’s light' }, { icon: '🌊', title: 'A light echo', text: 'The flash lit up surrounding dust' }, { icon: '💥', title: 'A stellar merger?', text: 'Possibly two stars colliding' }]);
        await S.say('In 2002, an obscure star in the Unicorn suddenly flared up, for a few weeks shining with hundreds of thousands of times the light of the Sun. Then something beautiful happened. Hubble watched the flash of light travel outward through surrounding clouds of dust, lighting up shell after shell. It was a light echo, like an echo of sound bouncing through a canyon.');
        await S.say('Astronomers think the outburst may have been two stars merging into one.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Which three stars make the Winter Triangle?', options: ['Betelgeuse, Sirius, Procyon', 'Vega, Deneb, Altair', 'Castor, Pollux, Capella'], answer: 0, explain: 'From Orion and both dogs.' },
          { q: 'What does Procyon mean?', options: ['Before the dog', 'Little dog', 'White star'], answer: 0, explain: 'It rises just before Sirius.' },
          { q: 'What was seen around V838 Monocerotis?', options: ['A light echo', 'A comet tail', 'Rings'], answer: 0, explain: 'Light bouncing through dust.' },
        ]);
      },
    },
  ],
};
