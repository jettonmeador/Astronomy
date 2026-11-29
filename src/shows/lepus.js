// "Lepus and Columba" observatory show.
import { conSegs, radec } from './common.js';

const HIND = radec(74.95, -14.81), MUCOL = radec(86.5, -32.31), AEAUR = radec(79.08, 34.31);

export default {
  id: 'lepus', title: 'Lepus & Columba', subtitle: 'The Hare and the Dove at Orion’s feet', icon: '🐇', mood: 'wonder', minutes: 6,
  related: ['cLep', 'cCol', 'Arneb', 'Nihal', 'Phact', 'Wazn', 'M79'],
  outro: 'On winter evenings, look just below Orion’s feet for the little Hare, and below it the Dove.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Arneb'), { name: { value: 'Lepus' } }),
  chapters: [
    {
      title: 'The Hare',
      async run(S) {
        const ar = S.star('Arneb'), rig = S.star('Rigel');
        S.dim(0.7, 2);
        await Promise.all([S.title('Lepus & Columba', 'The Hare and the Dove at Orion’s feet', 'SkyLens Observatory presents'), S.fly({ to: [S.con('Lep'), rig], fov: 55, sec: 5 })]);
        await S.sayWhile('Crouching just below Orion’s feet is Lepus, the Hare, hiding from the hunter and his dogs.', S.lines('l', conSegs(S, 'Lep'), { dur: 4 }));
        S.labels('n', [{ at: ar, text: 'Arneb', sub: 'the hare' }, { at: rig, text: 'Rigel' }], { stagger: 0.4, size: 15 });
        S.cards([{ icon: '🐇', title: 'Orion’s quarry', text: 'Chased by Canis Major' }, { icon: '💡', title: 'Arneb: ~2,200 ly', text: 'A supergiant, thousands of Suns bright' }]);
        await S.say('Its brightest star, Arneb, looks ordinary, but it is a supergiant more than two thousand light years away, shining with the light of thousands of Suns.');
      },
    },
    {
      title: 'Hind’s Crimson Star',
      async run(S) {
        S.lines('l', conSegs(S, 'Lep'), { dur: 0.5 });
        await S.fly({ to: HIND, fov: 18, sec: 3 });
        S.halo('h', [HIND], { color: '#ff4d3a', r: 20 }); S.labels('hl', [{ at: HIND, text: 'Hind’s Crimson Star', sub: 'R Leporis' }], { color: '#ff8a7a', size: 15 });
        S.cards([{ icon: '🩸', title: 'Like a drop of blood', text: 'Described by J. R. Hind in 1845' }, { icon: '⚫', title: 'A carbon star', text: 'Soot in its air filters out blue light' }, { icon: '📈', title: 'Varies over ~14 months', text: 'From binocular-visible to faint' }]);
        await S.say('Hiding in the Hare is one of the reddest stars in the sky, Hind’s Crimson Star. When the astronomer John Russell Hind saw it in 1845, he described it as like a drop of blood on a black field.');
        await S.say('It is a carbon star: its air is full of sooty carbon, which filters out blue light and leaves a deep red glow. It also slowly brightens and fades over about fourteen months.');
      },
    },
    {
      title: 'The Dove and the Runaways',
      async run(S) {
        const ph = S.star('Phact'), m42 = S.dso('M42');
        await S.fly({ to: [S.con('Col'), m42], fov: 75, sec: 4 });
        S.lines('c', conSegs(S, 'Col'), { color: '#6fd3ff', dur: 3 });
        S.labels('n', [{ at: ph, text: 'Phact' }], { size: 15 });
        S.cards([{ icon: '🕊️', title: 'Columba, the Dove', text: 'Named in 1592 by Petrus Plancius' }, { icon: '🏃', title: 'Runaway stars', text: 'Flung apart about 2.5 million years ago' }]);
        await S.say('Below the Hare flies Columba, the Dove, added to the sky in the fifteen nineties. It represents the dove Noah sent out from the ark to find dry land.');
        S.halo('r', [MUCOL, AEAUR], { color: '#ffd166', r: 16 }); S.labels('rl', [{ at: MUCOL, text: 'Mu Columbae' }, { at: AEAUR, text: 'AE Aurigae' }], { color: '#ffe7b0', size: 14 });
        await S.arrow('run1', [m42, MUCOL], { dur: 2.5 }); await S.arrow('run2', [m42, AEAUR], { dur: 2.5 });
        await S.say('The Dove holds a remarkable runaway. Trace the motions of the star Mu Columbae and the star AE Aurigae backward, and they meet near the Orion Nebula, about two and a half million years ago. A close encounter between stars there flung them out in opposite directions, and they are still flying apart today.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Where is Lepus the Hare?', options: ['At Orion’s feet', 'In the Milky Way’s center', 'Near Polaris'], answer: 0, explain: 'Hiding from the hunter.' },
          { q: 'Why is Hind’s Crimson Star so red?', options: ['Carbon soot filters its light', 'It is very close', 'It is a planet'], answer: 0, explain: 'It is a carbon star.' },
          { q: 'Where did Mu Columbae come from?', options: ['The Orion Nebula region', 'Another galaxy', 'The Moon'], answer: 0, explain: 'Flung out with AE Aurigae.' },
        ]);
      },
    },
  ],
};
