// "Fomalhaut and the Southern Birds" observatory show.
import { conSegs } from './common.js';

export default {
  id: 'fomalhaut', title: 'Fomalhaut & the Southern Birds', subtitle: 'The lonely star of autumn', icon: '🦚', mood: 'wonder', minutes: 6,
  related: ['cPsA', 'cGru', 'cPav', 'cPhe', 'cTuc', 'Fomalhaut', 'Alnair', 'Peacock', 'Ankaa'],
  outro: 'On autumn evenings, look low in the south for one bright star alone. That is Fomalhaut, the lonely star of autumn.',
  findTarget: (sky) => sky.stars.find((s) => s.proper === 'Fomalhaut'),
  chapters: [
    {
      title: 'The Lonely Star',
      async run(S) {
        const f = S.star('Fomalhaut');
        S.dim(0.7, 2);
        await Promise.all([S.title('Fomalhaut & the Southern Birds', 'The lonely star of autumn', 'SkyLens Observatory presents'), S.fly({ to: [f, S.con('PsA')], fov: 40, sec: 5 })]);
        S.lines('p', conSegs(S, 'PsA'), { dur: 2 });
        S.halo('f', [f], { color: '#cfe6ff', r: 24 }); S.labels('fl', [{ at: f, text: 'Fomalhaut', sub: 'the mouth of the fish' }], { size: 17 });
        S.cards([{ icon: '🐟', title: 'Piscis Austrinus', text: 'The Southern Fish, drinking from Aquarius' }, { icon: '📏', title: '25 light-years', text: 'A young, hot star' }, { icon: '🌌', title: 'The lonely star', text: 'No other bright star nearby' }]);
        await S.say('On autumn evenings, one bright star shines low in the south, with no other bright stars anywhere near it. This is Fomalhaut, the lonely star of autumn.');
        await S.say('Its name means the mouth of the fish. It sits in the Southern Fish, which drinks the water poured from the jar of Aquarius. It is a young star, just twenty five light years away.');
      },
    },
    {
      title: 'The Eye of Sauron',
      async run(S) {
        const f = S.star('Fomalhaut');
        await S.fly({ to: f, fov: 8, sec: 3 });
        S.halo('f', [f], { color: '#cfe6ff', r: 34, pulse: false });
        S.cards([{ icon: '💿', title: 'A ring of dust', text: 'Like our own Kuiper Belt' }, { icon: '👁️', title: '“The Eye of Sauron”', text: 'A nickname for Hubble’s image' }, { icon: '🔍', title: 'A planet that vanished', text: 'Fomalhaut b turned out to be a dust cloud' }]);
        await S.say('Fomalhaut is surrounded by a vast ring of icy dust, like a bigger version of the belt of comets beyond Neptune in our own solar system. In Hubble’s picture, the bright ring around a dark center looked so much like a giant eye that it was nicknamed the Eye of Sauron.');
        await S.say('In 2008, astronomers announced a planet orbiting inside the ring, one of the first ever photographed directly. But it slowly faded and spread out. It was probably the cloud of debris from two icy bodies smashing together, not a planet at all.');
      },
    },
    {
      title: 'The Southern Birds',
      async run(S) {
        const al = S.star('Alnair'), pk = S.star('Peacock'), an = S.star('Ankaa'), f = S.star('Fomalhaut');
        await S.fly({ to: [f, al, pk, an], fov: 90, sec: 4 });
        await S.sayWhile('South of Fomalhaut flies a flock of birds. Grus the Crane, Pavo the Peacock, Tucana the Toucan and the Phoenix.', S.lines('g', conSegs(S, 'Gru'), { color: '#ffd166', dur: 3 }), S.lines('pv', conSegs(S, 'Pav'), { color: '#6fd3ff', dur: 3 }), S.lines('ph', conSegs(S, 'Phe'), { color: '#ff9fd0', width: 2, dur: 3 }), S.lines('tc', conSegs(S, 'Tuc'), { color: '#9fffe0', width: 2, dur: 3 }));
        S.labels('n', [{ at: al, text: 'Alnair', sub: 'the Crane' }, { at: pk, text: 'Peacock', sub: 'the Peacock' }, { at: an, text: 'Ankaa', sub: 'the Phoenix' }], { stagger: 0.4, size: 15 });
        S.cards([{ icon: '⛵', title: 'Dutch voyages, 1590s', text: 'Pieter Keyser and Frederick de Houtman' }, { icon: '🦚', title: 'Exotic new birds', text: 'Named for wonders of the voyages' }, { icon: '🔥', title: 'The Phoenix', text: 'Reborn from its own ashes' }]);
        await S.say('These constellations are newer. Ancient Greek astronomers never saw these far southern stars. They were mapped in the fifteen nineties by Dutch navigators, Pieter Keyser and Frederick de Houtman, sailing to the East Indies, and named after exotic birds and creatures seen on those voyages.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Why is Fomalhaut called the lonely star?', options: ['No other bright stars are near it', 'It has no planets', 'It is very far away'], answer: 0, explain: 'It shines alone in the autumn south.' },
          { q: 'What surrounds Fomalhaut?', options: ['A ring of icy dust', 'Rings like Saturn', 'A nebula'], answer: 0, explain: 'Nicknamed the Eye of Sauron.' },
          { q: 'Who mapped the southern bird constellations?', options: ['Dutch navigators in the 1590s', 'Ptolemy', 'NASA'], answer: 0, explain: 'Keyser and de Houtman.' },
        ]);
      },
    },
  ],
};
