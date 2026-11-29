// "Mars" observatory show.
import { planetCards } from './common.js';

export default {
  id: 'mars', title: 'Mars', subtitle: 'The Red Planet', icon: '🔴', mood: 'cosmic', minutes: 8,
  related: ['Mars'],
  outro: 'Look for a steady orange-red “star” that doesn’t twinkle. Every 26 months Mars swings close and shines brightest.',
  findTarget: (sky) => sky.byId.get('Mars'),
  chapters: [
    {
      title: 'Tonight’s Mars',
      async run(S) {
        const m = S.body('Mars');
        S.dim(0.6, 2);
        await Promise.all([S.title('Mars', 'The Red Planet', 'SkyLens Observatory presents'), S.fly({ to: m, fov: 40, sec: 5 })]);
        S.halo('h', [m], { color: '#ff8a5c', r: 26 }); S.labels('l', [{ at: m, text: 'Mars', sub: 'right here, right now' }], { size: 17, color: '#ffb08a' });
        S.cards(planetCards(S, m));
        await S.say('Meet Mars, the Red Planet. To your eye it is a steady orange red point of light, and for thousands of years its blood red color linked it to gods of war.');
        await S.say('Every twenty six months, Earth catches up to Mars on our inside track, and Mars shines its brightest. Let’s go there.');
        S.dim(1, 1.2);
        const st = await S.stage('planet', { planet: 'Mars' });
        S.clear();
        await st.to({ dist: 3.8, el: 10 }, 6);
      },
    },
    {
      title: 'The Red Planet', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mars', instant: { dist: 3.8, el: 10 } });
        S.cards([{ icon: '🧲', title: 'Rusty red', text: 'Iron oxide dust covers the surface' }, { icon: '🌍', title: 'Half Earth’s width', text: '6,779 km across' }, { icon: '⚖️', title: '38% gravity', text: '100 lb on Earth = 38 lb on Mars' }]);
        await S.say('Mars is red because its dust is full of iron oxide. The whole planet is, quite literally, rusty.');
        await Promise.all([st.to({ dist: 10, lookX: 2, el: 6 }, 3), st.showEarth(true, 1.5, 3.2)]);
        await S.say('Here is Earth for comparison. Mars is about half as wide, and its gravity is only about a third of ours. You could jump nearly three times as high.');
        S.cards([{ icon: '⏱️', title: 'A day: 24 h 37 min', text: 'Called a “sol”' }, { icon: '📅', title: 'A year: 687 days', text: 'Almost two Earth years' }, { icon: '🌬️', title: 'Thin air', text: 'About 1% of Earth’s pressure' }]);
        await S.say('A day on Mars is just thirty seven minutes longer than ours. But a year lasts six hundred eighty seven days, and the air is so thin, mostly carbon dioxide, that you would need a spacesuit to survive.');
        await st.showEarth(false);
        await st.to({ dist: 3.8, lookX: 0, el: 10 }, 2.5);
      },
    },
    {
      title: 'Giant Volcano, Giant Canyon', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mars', instant: { dist: 3.8, el: 10 } });
        await Promise.all([st.spinTo(-134, 4), st.to({ dist: 2.8, el: 18 }, 4)]);
        await st.showFeatures(['Olympus Mons']);
        S.cards([{ icon: '🌋', title: 'Olympus Mons: ~22 km high', text: 'About 2.5 times Mount Everest' }, { icon: '📐', title: '~600 km wide', text: 'About the size of Arizona' }]);
        await S.say('This is Olympus Mons, the tallest volcano known in the solar system. It rises about twenty two kilometers, two and a half times the height of Mount Everest, and it is as wide as the state of Arizona.');
        await st.showFeatures([]);
        await st.spinTo(-70, 4);
        await st.showFeatures(['Valles Marineris']);
        S.cards([{ icon: '🏜️', title: 'Valles Marineris', text: '~4,000 km long, up to 7 km deep' }, { icon: '🇺🇸', title: 'Coast to coast', text: 'It would stretch across the United States' }]);
        await S.say('And this scar is Valles Marineris, a canyon system four thousand kilometers long and up to seven kilometers deep. On Earth, it would stretch from New York to Los Angeles. The Grand Canyon would fit inside one of its side branches.');
        await st.showFeatures([]);
      },
    },
    {
      title: 'Where Did the Water Go?', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mars', instant: { dist: 3.8, el: 10 } });
        await st.to({ el: 48, dist: 3.4 }, 4);
        await st.showFeatures(['North polar cap']);
        S.cards([{ icon: '🧊', title: 'Polar ice caps', text: 'Water ice, plus frozen carbon dioxide in winter' }, { icon: '🏞️', title: 'Ancient rivers & lakes', text: 'Dry riverbeds and deltas' }]);
        await S.say('Mars has polar ice caps made of water ice, topped in winter with frozen carbon dioxide.');
        await S.say('Long ago, Mars was warmer and wetter. Spacecraft have photographed dried up river valleys, ancient lake beds and deltas. Today, any water that is left is frozen in the ground or at the poles.');
        await S.say('As Mars lost its magnetic field, the solar wind slowly stripped away much of its air, and its water. The big question remains: did life ever begin there?');
        await st.showFeatures([]);
      },
    },
    {
      title: 'Fear and Dread', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mars', instant: { dist: 3.8, el: 10 } });
        await Promise.all([st.to({ dist: 18, el: 20 }, 4), st.showMoons(true, 2)]);
        S.cards([{ icon: '🥔', title: 'Phobos: 22 km', text: 'Shaped like a potato' }, { icon: '🪨', title: 'Deimos: 12 km', text: 'Tiny and distant' }, { icon: '🔭', title: 'Found in 1877', text: 'By Asaph Hall' }]);
        await S.say('Mars has two small moons, Phobos and Deimos, named for Fear and Dread, the sons of the war god. They were discovered in 1877 by the astronomer Asaph Hall.');
        await S.say('Phobos orbits so close and so fast that it rises in the west and sets in the east, twice a day. And it is slowly spiraling inward. In tens of millions of years, it will be torn apart into a ring or crash into Mars.');
        await st.showMoons(false);
      },
    },
    {
      title: 'A Planet of Robots', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mars', instant: { dist: 3.8, el: 10 } });
        await st.to({ dist: 3.2, el: 5, az: 40 }, 6);
        S.cards([{ icon: '🤖', title: 'Rovers since 1997', text: 'Sojourner, Spirit, Opportunity, Curiosity, Perseverance' }, { icon: '🚁', title: 'Ingenuity', text: 'First powered flight on another planet, 2021' }]);
        await S.say('Mars is the only planet we know of that is inhabited entirely by robots.');
        await S.say('Rovers have explored it since 1997. Opportunity kept driving for almost fifteen years. Curiosity has been climbing a mountain since 2012, and Perseverance is collecting rock samples from an ancient lake bed.');
        await S.say('In April 2021, a tiny helicopter called Ingenuity made the first powered, controlled flight on another planet. Someday, the first human footprints may join the robot tracks.');
      },
    },
    {
      title: 'Quiz', stage: 'planet',
      async run(S) {
        await S.stage('planet', { planet: 'Mars', instant: { dist: 4.5, el: 10 } });
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Why is Mars red?', options: ['It is very hot', 'Rusty iron oxide dust', 'Red algae'], answer: 1, explain: 'Iron oxide, the same stuff as rust.' },
          { q: 'What is Olympus Mons?', options: ['A canyon', 'An ice cap', 'The tallest volcano known'], answer: 2, explain: 'About 22 km high.' },
          { q: 'How many moons does Mars have?', options: ['None', 'Two', 'Twelve'], answer: 1, explain: 'Phobos and Deimos.' },
          { q: 'What made the first powered flight on another planet?', options: ['Ingenuity', 'Curiosity', 'Viking'], answer: 0, explain: 'The Ingenuity helicopter, in April 2021.' },
        ]);
      },
    },
  ],
};
