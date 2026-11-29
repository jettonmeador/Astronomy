// "Scutum and Serpens" observatory show: the Eagle Nebula and the Wild Duck.
import { conSegs } from './common.js';

export default {
  id: 'scutum', title: 'Pillars of Creation', subtitle: 'Serpens, Scutum and the Eagle Nebula', icon: '🦅', mood: 'cosmic', minutes: 6,
  related: ['cSct', 'cSer', 'M16', 'M11', 'M17', 'M26', 'M5'],
  outro: 'On summer evenings, sweep the Milky Way below Altair with binoculars. The Shield’s star clouds and the Wild Duck are waiting.',
  findTarget: (sky) => Object.create(sky.byId.get('M16'), { name: { value: 'the Eagle Nebula' } }),
  chapters: [
    {
      title: 'The Shield',
      async run(S) {
        const alt = S.star('Altair'), m11 = S.dso('M11');
        S.dim(0.7, 2);
        await Promise.all([S.title('Pillars of Creation', 'Serpens, Scutum and the Eagle Nebula', 'SkyLens Observatory presents'), S.fly({ to: [S.con('Sct'), alt], fov: 50, sec: 5 })]);
        await S.sayWhile('Below the Eagle, Aquila, sits a tiny constellation called Scutum, the Shield, in one of the brightest patches of the Milky Way.', S.lines('s', conSegs(S, 'Sct'), { dur: 3 }));
        S.cards([{ icon: '🛡️', title: 'Sobieski’s Shield', text: 'Named by Johannes Hevelius in 1684' }, { icon: '☁️', title: 'The Scutum Star Cloud', text: 'A window into the Milky Way' }]);
        await S.say('The astronomer Johannes Hevelius created it in 1684 to honor the Polish king John the Third Sobieski, who defeated an army at the gates of Vienna.');
        await S.fly({ to: m11, fov: 6, sec: 3 });
        S.halo('m', [m11], { color: '#9fffe0', r: 22 }); S.labels('ml', [{ at: m11, text: 'Wild Duck Cluster', sub: 'M11' }], { color: '#9fffe0', size: 15 });
        await S.say('Inside it is the Wild Duck Cluster, nearly three thousand stars packed tightly together. In a telescope, its brightest stars form a V, like a flock of ducks in flight.');
      },
    },
    {
      title: 'The Eagle Nebula',
      async run(S) {
        const m16 = S.dso('M16'), m17 = S.dso('M17');
        await S.fly({ to: [S.con('Sct'), m16], fov: 30, sec: 3 });
        S.lines('sc', conSegs(S, 'Ser'), { color: '#6fd3ff', width: 2, dur: 3 });
        await S.say('Just to the west, in the tail of the serpent, Serpens, is a glowing cloud you can spot in binoculars.');
        const hit = await S.askTap({ prompt: 'Tap the faint glowing patch in the Serpent’s tail', answer: m16, radius: 55, hint: 'Look along the Milky Way, west of the Shield.' });
        await S.fly({ to: [m16, m17], fov: 6, sec: 3 });
        S.halo('m', [m16], { color: '#ff9fd0', r: 26 }); S.labels('ml', [{ at: m16, text: 'Eagle Nebula', sub: 'M16' }, { at: m17, text: 'Omega Nebula', sub: 'M17' }], { color: '#ffc2e2', size: 15 });
        if (hit) await S.say('You found the Eagle Nebula.'); else await S.say('Here it is: the Eagle Nebula.');
        S.cards([{ icon: '🏛️', title: 'Pillars of Creation', text: 'Hubble, April 1995' }, { icon: '📏', title: '~6,500 light-years', text: 'Pillars about 4 light-years tall' }, { icon: '🔴', title: 'Seen again by Webb, 2022', text: 'In infrared, full of newborn stars' }]);
        await S.say('This is the Eagle Nebula. In 1995, the Hubble Space Telescope photographed three towering columns of gas and dust inside it, and the picture became one of the most famous images in history: the Pillars of Creation.');
        await S.say('Each pillar is several light years tall, and inside them new stars are forming. In 2022, the Webb telescope looked again in infrared light, peering through the dust to reveal hundreds of newborn stars glowing within.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What are the Pillars of Creation?', options: ['Columns of gas where stars are born', 'Rock towers on Mars', 'Jets from a black hole'], answer: 0, explain: 'In the Eagle Nebula.' },
          { q: 'Which telescope took the famous 1995 picture?', options: ['Hubble', 'Webb', 'Galileo’s'], answer: 0, explain: 'Webb looked again in 2022.' },
          { q: 'Why is M11 called the Wild Duck Cluster?', options: ['Its stars form a V like flying ducks', 'It was found by a hunter', 'It quacks'], answer: 0, explain: 'A flock in flight.' },
        ]);
      },
    },
  ],
};
