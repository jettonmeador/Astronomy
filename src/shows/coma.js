// "Coma Berenices and Canes Venatici" observatory show.
import { conSegs, radec } from './common.js';

const COMA_CLUSTER = radec(194.95, 27.98), MEL111 = radec(186.0, 26.0), NGP = radec(192.86, 27.13);

export default {
  id: 'coma', title: 'Berenice’s Hair', subtitle: 'Coma Berenices, the Hunting Dogs and dark matter', icon: '💇', mood: 'cosmic', minutes: 7,
  related: ['cCom', 'cCVn', 'Cor Caroli', 'Diadem', 'M51', 'M3', 'M64', 'M53'],
  outro: 'On spring evenings, look between Leo’s tail and Arcturus for a faint spray of stars. That is Berenice’s Hair.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Cor Caroli'), { name: { value: 'Coma Berenices' } }),
  chapters: [
    {
      title: 'A Queen’s Hair',
      async run(S) {
        const den = S.star('Denebola'), arc = S.star('Arcturus');
        S.dim(0.7, 2);
        await Promise.all([S.title('Berenice’s Hair', 'Coma Berenices, the Hunting Dogs and dark matter', 'SkyLens Observatory presents'), S.fly({ to: [den, MEL111, arc], fov: 60, sec: 5 })]);
        S.halo('m', [MEL111], { color: '#ffe7b0', r: 40, pulse: false }); S.labels('ml', [{ at: MEL111, text: 'Coma Star Cluster', sub: 'Berenice’s Hair' }, { at: den, text: 'Denebola' }, { at: arc, text: 'Arcturus' }], { color: '#ffe7b0', size: 15 });
        S.cards([{ icon: '👑', title: 'Queen Berenice II', text: 'Of Egypt, around 245 BC' }, { icon: '✨', title: 'The Coma Star Cluster', text: 'About 280 light-years away' }]);
        await S.say('Between the Lion’s tail and Arcturus is a faint spray of stars, like a lock of hair. This is Coma Berenices, Berenice’s Hair, one of the only constellations named after a real person.');
        await S.say('Around 245 BC, Queen Berenice of Egypt cut off her long hair and offered it to the gods for her husband’s safe return from war. When the hair vanished from the temple, the court astronomer, Conon, declared that the gods had placed it in the sky.');
      },
    },
    {
      title: 'The Hunting Dogs',
      async run(S) {
        const cc = S.star('Cor Caroli'), m51 = S.dso('M51'), alk = S.star('Alkaid');
        await S.fly({ to: [S.con('CVn'), alk], fov: 40, sec: 4 });
        S.lines('c', conSegs(S, 'CVn'), { dur: 2 });
        S.labels('cl', [{ at: cc, text: 'Cor Caroli', sub: '“Charles’s heart”' }, { at: alk, text: 'Alkaid' }], { size: 15 });
        S.cards([{ icon: '🐕', title: 'Canes Venatici', text: 'The hunting dogs of Boötes' }, { icon: '👑', title: 'Cor Caroli', text: 'Named for King Charles of England' }]);
        await S.say('Just above is Canes Venatici, the Hunting Dogs, on leashes held by Boötes the herdsman. Its brightest star, Cor Caroli, means Charles’s heart, in honor of King Charles of England.');
        await S.say('Now look just below the end of the Big Dipper’s handle.');
        const hit = await S.askTap({ prompt: 'Tap the spot just below the end of the Dipper’s handle', answer: m51, radius: 55, hint: 'A little below and to the side of Alkaid.' });
        await S.fly({ to: m51, fov: 5, sec: 3 });
        S.halo('w', [m51], { color: '#c9a7ff', r: 24 }); S.labels('wl', [{ at: m51, text: 'Whirlpool Galaxy', sub: 'M51' }], { color: '#e3d2ff', size: 16 });
        if (hit) await S.say('You found the Whirlpool Galaxy.'); else await S.say('Here it is: the Whirlpool Galaxy.');
        S.cards([{ icon: '🌀', title: 'Lord Rosse, 1845', text: 'The first spiral ever seen in a galaxy' }, { icon: '📏', title: '~31 million light-years', text: 'With a small companion galaxy' }]);
        await S.say('In 1845, Lord Rosse built the largest telescope in the world, in Ireland, and pointed it here. He saw something no one had seen before: a spiral. His sketch of the Whirlpool Galaxy was the first time anyone saw the spiral arms of a galaxy.');
      },
    },
    {
      title: 'Discovering Dark Matter',
      async run(S) {
        await S.fly({ to: [MEL111, COMA_CLUSTER, NGP], fov: 30, sec: 3 });
        S.halo('cc', [COMA_CLUSTER], { color: '#c9a7ff', r: 28 }); S.labels('ccl', [{ at: COMA_CLUSTER, text: 'Coma Cluster of galaxies', sub: '~320 million light-years' }, { at: NGP, text: 'North galactic pole' }], { color: '#e3d2ff', size: 15 });
        S.cards([{ icon: '🧭', title: 'Above the galaxy', text: 'The north galactic pole is here' }, { icon: '🌌', title: 'Over 1,000 galaxies', text: 'In the Coma Cluster' }, { icon: '🕶️', title: 'Fritz Zwicky, 1933', text: 'First evidence for dark matter' }]);
        await S.say('In Berenice’s Hair, we look straight up out of the flat disk of our galaxy, away from its dust. So this direction opens a clear window onto the distant universe, crowded with galaxies.');
        await S.say('Here lies the Coma Cluster, more than a thousand galaxies about three hundred twenty million light years away. In 1933, the astronomer Fritz Zwicky measured how fast its galaxies were moving, and found they were far too fast. The visible matter could not hold them together.');
        await S.say('He concluded that something unseen was providing the extra gravity. He called it dark matter. Today we think dark matter outweighs ordinary matter by about five to one, and we still don’t know what it is.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Coma Berenices is named after…', options: ['A real queen of Egypt', 'A goddess', 'A comet'], answer: 0, explain: 'Queen Berenice, around 245 BC.' },
          { q: 'What did Lord Rosse first see in 1845?', options: ['A spiral galaxy’s arms', 'A new planet', 'A black hole'], answer: 0, explain: 'The Whirlpool Galaxy.' },
          { q: 'What did Fritz Zwicky discover in the Coma Cluster?', options: ['Dark matter', 'A new star', 'Pulsars'], answer: 0, explain: 'In 1933.' },
        ]);
      },
    },
  ],
};
