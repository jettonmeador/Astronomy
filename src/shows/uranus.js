// "Uranus" observatory show.
import { planetCards } from './common.js';

const HOME = { dist: 4.4, el: 8, az: 55 };

export default {
  id: 'uranus', title: 'Uranus', subtitle: 'The sideways planet', icon: '🩵', mood: 'cosmic', minutes: 7,
  related: ['Uranus'],
  outro: 'Uranus is just at the edge of naked-eye visibility under dark skies. With binoculars and a good chart, it is a pale blue-green dot.',
  findTarget: (sky) => sky.byId.get('Uranus'),
  chapters: [
    {
      title: 'A Planet Hiding in Plain Sight',
      async run(S) {
        const u = S.body('Uranus');
        S.dim(0.6, 2);
        await Promise.all([S.title('Uranus', 'The sideways planet', 'SkyLens Observatory presents'), S.fly({ to: u, fov: 30, sec: 5 })]);
        S.halo('h', [u], { color: '#9ff0f0', r: 24 }); S.labels('l', [{ at: u, text: 'Uranus', sub: 'right here, right now' }], { size: 17, color: '#9ff0f0' });
        S.cards(planetCards(S, u));
        await S.say('Somewhere here is Uranus, the seventh planet. It is just bright enough to see with your eyes from a very dark site, but it looks like a faint star, and it moves so slowly that for thousands of years no one noticed it was a planet.');
        await S.say('Its light takes more than two and a half hours to reach you. Let’s go there.');
        S.dim(1, 1.2);
        const st = await S.stage('planet', { planet: 'Uranus' });
        S.clear();
        await st.to(HOME, 6);
      },
    },
    {
      title: 'Herschel’s Discovery', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Uranus', instant: HOME });
        S.cards([{ icon: '🔭', title: 'March 13, 1781', text: 'Found by William Herschel' }, { icon: '👑', title: '“George’s Star”', text: 'Herschel named it for King George III' }, { icon: '🎵', title: 'Musician turned astronomer', text: 'With his sister, Caroline' }]);
        await S.say('On March 13, 1781, William Herschel, a musician who built his own telescopes in his garden in England, spotted a little disk that was not a star. It was the first planet ever discovered with a telescope.');
        await S.say('Overnight it doubled the size of the known solar system. Herschel wanted to name it George’s Star after his king, but astronomers chose Uranus, the Greek god of the sky.');
        await S.say('Herschel worked alongside his sister Caroline, who became a great astronomer in her own right, discovering comets and becoming the first woman paid as a scientist in Britain.');
      },
    },
    {
      title: 'Rolling on Its Side', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Uranus', instant: HOME });
        await st.to({ dist: 5.2, el: 4, az: 68 }, 4);
        S.cards([{ icon: '↪️', title: 'Tilted 98°', text: 'It orbits on its side' }, { icon: '🌗', title: '42 years of daylight', text: 'Then 42 years of night, at each pole' }, { icon: '💥', title: 'A giant impact?', text: 'The likely reason for the tilt' }]);
        await S.say('Uranus has the strangest tilt of any planet. It is knocked over on its side, tilted ninety eight degrees, so it rolls around the Sun like a ball.');
        await S.say('One Uranus year lasts eighty four Earth years. Each pole gets about forty two years of continuous sunlight, followed by forty two years of darkness.');
        await S.say('Astronomers think something enormous, perhaps a planet several times the size of Earth, slammed into Uranus long ago and tipped it over.');
        await st.to(HOME, 3);
      },
    },
    {
      title: 'An Ice Giant', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Uranus', instant: HOME });
        S.cards([{ icon: '🌍', title: '4 Earths wide', text: '51,118 km across' }, { icon: '🧊', title: 'An ice giant', text: 'Water, ammonia and methane inside' }, { icon: '🥶', title: '−224 °C', text: 'The coldest air of any planet' }]);
        await Promise.all([st.to({ dist: 7, lookX: 1.4, el: 4, az: 55 }, 3), st.showEarth(true, 1.5, 2.9)]);
        await S.say('Here is Earth to scale. Uranus is four times wider. It is called an ice giant: beneath its hazy air is a deep, hot slush of water, ammonia and methane.');
        await S.say('The methane in its atmosphere absorbs red light, giving Uranus its soft blue green color. And it has the coldest air ever measured on a planet, colder even than distant Neptune.');
        await st.showEarth(false);
        await st.to(HOME, 2.5);
      },
    },
    {
      title: 'Rings and Moons', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Uranus', instant: HOME });
        await Promise.all([st.to({ dist: 64, el: 8, az: 12 }, 5), st.showMoons(true, 2)]);
        S.cards([{ icon: '💍', title: '13 dark rings', text: 'Discovered in 1977' }, { icon: '🎭', title: 'Named for Shakespeare', text: 'Titania, Oberon, Miranda, Ariel…' }, { icon: '🌑', title: '29 known moons', text: 'The latest found in 2025' }]);
        await S.say('Uranus has thin, dark rings, discovered in 1977 when the planet passed in front of a star and the starlight flickered on and off.');
        await S.say('Its moons are named after characters from Shakespeare and Alexander Pope: Titania and Oberon, the fairy queen and king, Ariel, Umbriel, and little Miranda.');
        await S.say('Miranda is one of the weirdest worlds we know, a patchwork of grooves and cliffs. One cliff, Verona Rupes, may be the tallest in the solar system, about twenty kilometers high.');
        await st.showMoons(false);
        await st.to(HOME, 4);
      },
    },
    {
      title: 'One Visit', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Uranus', instant: HOME });
        S.cards([{ icon: '🛰️', title: 'Voyager 2, January 1986', text: 'The only spacecraft to visit' }, { icon: '🚀', title: 'Next: a Uranus orbiter', text: 'A top priority for NASA' }]);
        await S.say('Only one spacecraft has ever visited Uranus. Voyager 2 flew past in January 1986, on its grand tour of the outer planets, and in a few hours found ten new moons and two new rings.');
        await S.say('Scientists have made a Uranus orbiter one of their top priorities, to finally explore the sideways planet properly.');
      },
    },
    {
      title: 'Quiz', stage: 'planet',
      async run(S) {
        await S.stage('planet', { planet: 'Uranus', instant: HOME });
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Who discovered Uranus?', options: ['Galileo', 'William Herschel', 'Isaac Newton'], answer: 1, explain: 'William Herschel, in 1781.' },
          { q: 'What is strange about Uranus’s tilt?', options: ['It has none', 'It is tipped on its side', 'It flips every year'], answer: 1, explain: 'It is tilted 98 degrees.' },
          { q: 'What gives Uranus its blue-green color?', options: ['Methane', 'Oceans', 'Copper'], answer: 0, explain: 'Methane absorbs red light.' },
          { q: 'Uranus’s moons are named after characters from…', options: ['Greek myths', 'Shakespeare and Pope', 'Norse sagas'], answer: 1, explain: 'Like Titania, Oberon and Miranda.' },
        ]);
      },
    },
  ],
};
