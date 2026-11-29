// "Jupiter" observatory show.
import { planetCards } from './common.js';

export default {
  id: 'jupiter', title: 'Jupiter', subtitle: 'King of the Planets', icon: '🟠', mood: 'cosmic', minutes: 8,
  related: ['Jupiter'],
  outro: 'Steady binoculars show Jupiter’s four big moons. Check again the next night: they will have moved.',
  findTarget: (sky) => sky.byId.get('Jupiter'),
  chapters: [
    {
      title: 'Tonight’s Jupiter',
      async run(S) {
        const j = S.body('Jupiter');
        S.dim(0.6, 2);
        await Promise.all([S.title('Jupiter', 'King of the Planets', 'SkyLens Observatory presents'), S.fly({ to: j, fov: 40, sec: 5 })]);
        S.halo('h', [j], { color: '#ffd166', r: 26 }); S.labels('l', [{ at: j, text: 'Jupiter', sub: 'right here, right now' }], { size: 17, color: '#ffd166' });
        S.cards(planetCards(S, j));
        await S.say('Meet Jupiter. After the Moon and Venus, it is usually the brightest thing in the night sky, a brilliant cream colored point that does not twinkle like a star.');
        await S.say('It is the giant of our solar system, and its light has traveled more than half an hour to reach you. Let’s go there.');
        S.dim(1, 1.2);
        const st = await S.stage('planet', { planet: 'Jupiter' });
        S.clear();
        await st.to({ dist: 4.2, el: 8 }, 6);
      },
    },
    {
      title: 'King of the Planets', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Jupiter', instant: { dist: 4.2, el: 8 } });
        S.cards([{ icon: '🌍', title: '11 Earths wide', text: '139,820 km across' }, { icon: '📦', title: '1,300 Earths inside', text: 'By volume' }, { icon: '⚖️', title: '2.5× all other planets', text: 'Combined, by mass' }]);
        await S.say('Jupiter is gigantic. Eleven Earths could line up across its face, and more than thirteen hundred Earths could fit inside it.');
        await Promise.all([st.to({ dist: 5.2, lookX: 0.9, el: 5 }, 3), st.showEarth(true, 1.5, 1.35)]);
        await S.say('Here is Earth, to scale. Jupiter has more than twice the mass of all the other planets put together.');
        await S.say('Yet there is nowhere to stand. Jupiter is made mostly of hydrogen and helium, like the Sun. Its colorful stripes are clouds of ammonia and water, racing around the planet in bands of wind.');
        await st.showEarth(false);
        await st.to({ dist: 4.2, lookX: 0, el: 8 }, 2.5);
      },
    },
    {
      title: 'The Great Red Spot', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Jupiter', instant: { dist: 4.2, el: 8 } });
        await Promise.all([st.spinTo(-47, 4), st.to({ dist: 2.8, el: -12 }, 4)]);
        await st.showFeatures(['Great Red Spot']);
        S.cards([{ icon: '🌀', title: 'Wider than Earth', text: 'About 1.3 Earths across today' }, { icon: '📅', title: 'Watched since the 1800s', text: 'Possibly seen as early as 1665' }, { icon: '💨', title: 'Winds over 400 km/h', text: 'Faster than any hurricane on Earth' }]);
        await S.say('This is the Great Red Spot, a storm wider than our entire planet. Its winds blow faster than any hurricane on Earth.');
        await S.say('Astronomers have watched it continuously since the eighteen hundreds, and it may have been seen as early as 1665. It has been shrinking over the last century, and no one knows exactly how long it will last.');
        await st.showFeatures([]);
      },
    },
    {
      title: 'A Ten-Hour Day', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Jupiter', instant: { dist: 4.2, el: 8 } });
        st.autoSpin = true; st.cfg = { ...st.cfg, spin: 0.6 };
        S.cards([{ icon: '⏱️', title: 'A day: 9 h 56 min', text: 'The shortest day of any planet' }, { icon: '🥚', title: 'Squashed', text: 'Its fast spin makes the equator bulge' }]);
        await S.say('Despite its size, Jupiter spins faster than any other planet. A day there lasts less than ten hours.');
        await S.say('That spin is so fast that Jupiter bulges at its equator and is visibly squashed, and it stretches the clouds into the stripes you see.');
        st.cfg = { ...st.cfg, spin: 0.1 };
      },
    },
    {
      title: 'Galileo’s Moons', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Jupiter', instant: { dist: 4.2, el: 8 } });
        await Promise.all([st.to({ dist: 62, el: 14 }, 5), st.showMoons(true, 2)]);
        S.cards([{ icon: '🔭', title: 'January 1610', text: 'Galileo discovers four moons' }, { icon: '🌋', title: 'Io', text: 'Hundreds of active volcanoes' }, { icon: '🧊', title: 'Europa', text: 'An ocean under its ice' }, { icon: '🥇', title: 'Ganymede', text: 'The largest moon in the solar system' }]);
        await S.say('In January 1610, Galileo turned his telescope to Jupiter and saw four tiny stars beside it that moved from night to night. They were moons, the first ever found circling another world. It proved that not everything in the heavens circles the Earth.');
        await S.say('Io, the closest, is the most volcanic place in the solar system, squeezed and heated by Jupiter’s gravity.');
        await S.say('Europa hides a global ocean beneath its icy crust, with more water than all of Earth’s oceans. NASA’s Europa Clipper spacecraft is on its way to explore it.');
        await S.say('Ganymede is the largest moon in the solar system, bigger than the planet Mercury. And Callisto, the outermost, is one of the most heavily cratered worlds we know.');
        await S.say('Altogether, Jupiter has more than ninety known moons, and four of them you can see yourself with binoculars.');
        await st.showMoons(false);
      },
    },
    {
      title: 'Guardian of the Planets', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Jupiter', instant: { dist: 4.2, el: 8 } });
        await st.to({ dist: 3.6, el: 60 }, 5);
        S.cards([{ icon: '☄️', title: 'July 1994', text: 'Comet Shoemaker–Levy 9 hits Jupiter' }, { icon: '🛰️', title: 'Juno, since 2016', text: 'Orbiting over Jupiter’s poles' }]);
        await S.say('Jupiter’s huge gravity captures or flings away many comets and asteroids. In July 1994, the world watched as the fragments of a comet called Shoemaker Levy nine slammed into Jupiter, leaving dark scars bigger than Earth.');
        await S.say('Since 2016, NASA’s Juno spacecraft has been swooping over Jupiter’s poles. It found something no one expected: clusters of giant cyclones, arranged in geometric patterns around each pole.');
        await st.to({ dist: 4.2, el: 8 }, 4);
      },
    },
    {
      title: 'Quiz', stage: 'planet',
      async run(S) {
        await S.stage('planet', { planet: 'Jupiter', instant: { dist: 5, el: 8 } });
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What is the Great Red Spot?', options: ['A volcano', 'A giant storm', 'A crater'], answer: 1, explain: 'A storm wider than Earth.' },
          { q: 'Who discovered Jupiter’s four biggest moons?', options: ['Galileo', 'Newton', 'Copernicus'], answer: 0, explain: 'Galileo, in January 1610.' },
          { q: 'Which moon of Jupiter has an ocean under its ice?', options: ['Io', 'Callisto', 'Europa'], answer: 2, explain: 'Europa, and a NASA spacecraft is on the way.' },
          { q: 'How long is a day on Jupiter?', options: ['About 10 hours', 'About 24 hours', 'About 12 years'], answer: 0, explain: 'The shortest day of any planet.' },
        ]);
      },
    },
  ],
};
