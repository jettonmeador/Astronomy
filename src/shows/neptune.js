// "Neptune" observatory show.
import { planetCards } from './common.js';

const HOME = { dist: 4.2, el: 8 };

export default {
  id: 'neptune', title: 'Neptune', subtitle: 'The planet found by math', icon: '🔵', mood: 'cosmic', minutes: 7,
  related: ['Neptune'],
  outro: 'Neptune is too faint for your eyes, but a small telescope shows it as a tiny blue star. SkyLens can point you right to it.',
  findTarget: (sky) => sky.byId.get('Neptune'),
  chapters: [
    {
      title: 'The Farthest Planet',
      async run(S) {
        const n = S.body('Neptune');
        S.dim(0.6, 2);
        await Promise.all([S.title('Neptune', 'The planet found by math', 'SkyLens Observatory presents'), S.fly({ to: n, fov: 30, sec: 5 })]);
        S.halo('h', [n], { color: '#7fa8ff', r: 24 }); S.labels('l', [{ at: n, text: 'Neptune', sub: 'right here, right now' }], { size: 17, color: '#7fa8ff' });
        S.cards(planetCards(S, n));
        await S.say('Neptune is out here, the most distant planet from the Sun. It is too faint to see with your eyes, and its light takes about four hours to reach you.');
        await S.say('It is about thirty times farther from the Sun than Earth. Let’s go there.');
        S.dim(1, 1.2);
        const st = await S.stage('planet', { planet: 'Neptune' });
        S.clear();
        await st.to(HOME, 6);
      },
    },
    {
      title: 'Found With a Pencil', stage: 'planet',
      async run(S) {
        await S.stage('planet', { planet: 'Neptune', instant: HOME });
        S.cards([{ icon: '🧮', title: 'Predicted by math', text: 'Urbain Le Verrier, 1846' }, { icon: '🔭', title: 'Found in one night', text: 'Johann Galle, September 23, 1846' }, { icon: '🎯', title: 'Within 1° of the prediction', text: 'A triumph for Newton’s gravity' }]);
        await S.say('Neptune is the only planet found by mathematics before anyone saw it. Astronomers noticed that Uranus was drifting from its predicted path, as if something unseen were tugging on it.');
        await S.say('In 1846, the French mathematician Urbain Le Verrier calculated where the mystery planet must be. He sent his prediction to Johann Galle in Berlin, who pointed his telescope that very night and found Neptune within one degree of the spot.');
        await S.say('Galileo had actually seen Neptune more than two hundred years earlier, in 1612, and sketched it next to Jupiter, but he took it for a star.');
      },
    },
    {
      title: 'The Windiest World', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Neptune', instant: HOME });
        await st.to({ dist: 3.4, el: -10 }, 4);
        S.cards([{ icon: '💨', title: 'Winds of 2,000 km/h', text: 'The fastest in the solar system' }, { icon: '🌀', title: 'The Great Dark Spot', text: 'A storm the size of Earth, seen in 1989' }, { icon: '💎', title: 'Diamond rain?', text: 'Possible deep inside' }]);
        await S.say('Neptune is the windiest place in the solar system. Its winds reach two thousand kilometers an hour, faster than the speed of sound on Earth.');
        await S.say('In 1989, Voyager 2 saw a giant storm the size of Earth, called the Great Dark Spot. A few years later, the Hubble telescope looked again, and it was gone. New dark spots come and go.');
        await S.say('Deep inside, the pressure is so extreme that scientists think carbon may be squeezed into diamonds that rain down toward the core.');
        await st.to(HOME, 3);
      },
    },
    {
      title: 'The Ice Giant', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Neptune', instant: HOME });
        S.cards([{ icon: '🌍', title: '3.9 Earths wide', text: '49,528 km across' }, { icon: '⏳', title: 'A year: 165 Earth years', text: 'One lap completed in 2011' }, { icon: '🔵', title: 'Methane blue', text: 'Slightly deeper blue than Uranus' }]);
        await Promise.all([st.to({ dist: 6.5, lookX: 1.5, el: 4 }, 3), st.showEarth(true, 1.5, 3.2)]);
        await S.say('Here is Earth to scale. Neptune is almost four times wider, an ice giant like Uranus, with a slushy interior of water, ammonia and methane.');
        await S.say('Neptune is so far away that one trip around the Sun takes one hundred sixty five years. In 2011 it finally completed its first full orbit since it was discovered.');
        await st.showEarth(false);
        await st.to({ ...HOME, lookX: 0 }, 2.5);
      },
    },
    {
      title: 'Triton', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Neptune', instant: HOME });
        await Promise.all([st.to({ dist: 34, el: 20 }, 5), st.showMoons(true, 2)]);
        S.cards([{ icon: '↩️', title: 'Orbits backwards', text: 'The only big moon that does' }, { icon: '🌋', title: 'Ice geysers', text: 'Plumes 8 km high' }, { icon: '🥶', title: '−235 °C', text: 'One of the coldest surfaces known' }]);
        await S.say('Neptune’s largest moon, Triton, orbits backwards, against the planet’s spin. It is the only big moon in the solar system that does.');
        await S.say('That probably means Triton was born elsewhere, a world like Pluto from the outer solar system, captured by Neptune’s gravity.');
        await S.say('Voyager 2 found geysers on Triton shooting dark plumes eight kilometers high, on one of the coldest surfaces ever measured. Slowly, Triton is spiraling inward, and one day it may be torn apart into rings.');
        await st.showMoons(false);
        await st.to(HOME, 4);
      },
    },
    {
      title: 'Quiz', stage: 'planet',
      async run(S) {
        await S.stage('planet', { planet: 'Neptune', instant: HOME });
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'How was Neptune first found?', options: ['By accident', 'Predicted by mathematics', 'By a spacecraft'], answer: 1, explain: 'Le Verrier predicted it; Galle found it in 1846.' },
          { q: 'Which planet has the fastest winds?', options: ['Jupiter', 'Neptune', 'Earth'], answer: 1, explain: 'Up to 2,000 km per hour.' },
          { q: 'What is unusual about Triton?', options: ['It orbits backwards', 'It has rings', 'It is hotter than Earth'], answer: 0, explain: 'It was probably captured.' },
          { q: 'How long is a year on Neptune?', options: ['12 years', '84 years', '165 years'], answer: 2, explain: 'It completed its first orbit since discovery in 2011.' },
        ]);
      },
    },
  ],
};
