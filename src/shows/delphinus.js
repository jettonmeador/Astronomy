// "Delphinus, Sagitta and Vulpecula" observatory show.
import { conSegs, radec } from './common.js';

const PSR = radec(290.44, 21.88), COATHANGER = radec(291.3, 20.18);

export default {
  id: 'delphinus', title: 'The Dolphin, the Arrow & the Fox', subtitle: 'Little gems of the summer sky', icon: '🐬', mood: 'wonder', minutes: 6,
  related: ['cDel', 'cSge', 'cVul', 'Sualocin', 'Rotanev', 'Sham', 'M27', 'M71'],
  outro: 'Inside and beside the Summer Triangle, look for the little Dolphin leaping and the Arrow in flight. Binoculars show the Coathanger.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Sualocin'), { name: { value: 'Delphinus' } }),
  chapters: [
    {
      title: 'The Leaping Dolphin',
      async run(S) {
        const su = S.star('Sualocin'), ro = S.star('Rotanev'), alt = S.star('Altair');
        S.dim(0.7, 2);
        await Promise.all([S.title('The Dolphin, the Arrow & the Fox', 'Little gems of the summer sky', 'SkyLens Observatory presents'), S.fly({ to: [S.con('Del'), alt], fov: 40, sec: 5 })]);
        await S.sayWhile('Just east of Altair, a tiny constellation leaps across the summer sky: Delphinus, the Dolphin. Its four main stars make a little diamond, nicknamed Job’s Coffin.', S.lines('d', conSegs(S, 'Del'), { dur: 3 }));
        S.labels('n', [{ at: su, text: 'Sualocin' }, { at: ro, text: 'Rotanev' }, { at: alt, text: 'Altair' }], { stagger: 0.4, size: 15 });
        S.cards([{ icon: '🐬', title: 'Poseidon’s messenger', text: 'Or the dolphin that saved the poet Arion' }, { icon: '🃏', title: 'A sneaky joke', text: 'Sualocin Rotanev = Nicolaus Venator, backwards' }]);
        await S.say('In Greek myth, a dolphin rescued the musician Arion after he was thrown overboard by pirates. Two of its stars have very odd names: Sualocin and Rotanev. They first appeared in a star catalog in 1814.');
        await S.say('For decades nobody knew where the names came from. Then someone spelled them backwards: Nicolaus Venator, the Latin version of the name of Niccolò Cacciatore, an assistant at the observatory that made the catalog. He had quietly named the stars after himself.');
      },
    },
    {
      title: 'The Arrow and the Dumbbell',
      async run(S) {
        const m27 = S.dso('M27'), m71 = S.dso('M71');
        await S.fly({ to: [S.con('Sge'), m27], fov: 25, sec: 4 });
        await S.sayWhile('Just above is Sagitta, the Arrow, one of the smallest constellations, but it really does look like an arrow in flight.', S.lines('s', conSegs(S, 'Sge'), { color: '#ffd166', dur: 3 }));
        S.halo('m71', [m71], { color: '#9fffe0', r: 14 });
        S.cards([{ icon: '🏹', title: 'Sagitta', text: 'Third-smallest constellation' }, { icon: '🔔', title: 'The Dumbbell Nebula', text: 'Found by Messier in 1764' }, { icon: '☁️', title: 'The first of its kind', text: 'The first planetary nebula discovered' }]);
        S.halo('m', [m27], { color: '#9fffe0', r: 20 }); S.labels('ml', [{ at: m27, text: 'Dumbbell Nebula', sub: 'M27' }, { at: m71, text: 'M71' }], { color: '#9fffe0', size: 15 });
        await S.say('Just above the arrowhead, in the constellation of the Fox, floats the Dumbbell Nebula, the cast off outer layers of a dying star. When Charles Messier found it in 1764, it was the first nebula of its kind ever discovered. It is bright enough to spot in binoculars.');
      },
    },
    {
      title: 'The Little Green Men Signal',
      async run(S) {
        await S.fly({ to: [PSR, COATHANGER], fov: 14, sec: 3 });
        S.halo('p', [PSR], { color: '#7cffc4', r: 16 }); S.labels('pl', [{ at: PSR, text: 'The first pulsar', sub: 'discovered 1967' }], { color: '#7cffc4', size: 15 });
        S.cards([{ icon: '👩‍🔬', title: 'Jocelyn Bell Burnell', text: 'Spotted it as a graduate student' }, { icon: '👽', title: '“LGM-1”', text: 'Little Green Men, as a joke' }, { icon: '⏱️', title: 'A pulse every 1.34 s', text: 'From a spinning neutron star' }]);
        await S.say('In 1967, a graduate student named Jocelyn Bell Burnell noticed a strange signal from this spot in Vulpecula, the Fox: radio pulses arriving exactly every one point three seconds, as regular as a clock.');
        await S.say('It was so regular that her team half jokingly labeled it LGM one, for Little Green Men. It turned out to be the first pulsar ever found: a spinning neutron star, the crushed core of a dead star, sweeping a beam across Earth like a lighthouse.');
        S.halo('c', [COATHANGER], { color: '#ffd166', r: 24 }); S.labels('cl', [{ at: COATHANGER, text: 'The Coathanger', sub: 'Brocchi’s Cluster' }], { color: '#ffe7b0', size: 15 });
        await S.say('Close by is a favorite binocular sight: a line of stars with a little hook, shaped exactly like an upside down coat hanger.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Where did the names Sualocin and Rotanev come from?', options: ['An astronomer’s name spelled backwards', 'Ancient Greek', 'Arabic'], answer: 0, explain: 'Nicolaus Venator, reversed.' },
          { q: 'Who discovered the first pulsar?', options: ['Jocelyn Bell Burnell', 'Edwin Hubble', 'Caroline Herschel'], answer: 0, explain: 'In 1967.' },
          { q: 'What is the Dumbbell Nebula?', options: ['Layers shed by a dying star', 'A galaxy', 'A comet'], answer: 0, explain: 'The first planetary nebula found.' },
        ]);
      },
    },
  ],
};
