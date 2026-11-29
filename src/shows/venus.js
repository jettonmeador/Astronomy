// "Venus" observatory show.
import { planetCards } from './common.js';

const HOME = { dist: 3.6, el: 6 };

export default {
  id: 'venus', title: 'Venus', subtitle: 'Earth’s evil twin', icon: '🟡', mood: 'wonder', minutes: 8,
  related: ['Venus'],
  outro: 'Look for Venus low in the west after sunset or in the east before dawn. Nothing but the Moon outshines it.',
  findTarget: (sky) => sky.byId.get('Venus'),
  chapters: [
    {
      title: 'The Evening Star',
      async run(S) {
        const v = S.body('Venus');
        S.dim(0.6, 2);
        await Promise.all([S.title('Venus', 'Earth’s evil twin', 'SkyLens Observatory presents'), S.fly({ to: v, fov: 40, sec: 5 })]);
        S.halo('h', [v], { color: '#fff1b8', r: 26 }); S.labels('l', [{ at: v, text: 'Venus', sub: 'right here, right now' }], { size: 17, color: '#fff1b8' });
        S.cards(planetCards(S, v));
        await S.say('Meet Venus. After the Sun and the Moon, it is the brightest natural object in the sky, so bright it is often mistaken for an airplane or even a UFO.');
        await S.say('Venus never strays far from the Sun, so you only see it in the evening twilight or before dawn. For thousands of years people called it the evening star and the morning star. Let’s go there.');
        S.dim(1, 1.2);
        const st = await S.stage('planet', { planet: 'Venus' });
        S.clear();
        await st.to(HOME, 6);
      },
    },
    {
      title: 'Earth’s Twin', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Venus', instant: HOME });
        S.cards([{ icon: '🌍', title: '95% of Earth’s width', text: '12,104 km across' }, { icon: '⚖️', title: '82% of Earth’s mass', text: 'Almost the same gravity' }, { icon: '📏', title: 'Our closest planet', text: 'As near as 38 million km' }]);
        await Promise.all([st.to({ dist: 6.4, lookX: 1.25, el: 4 }, 3), st.showEarth(true, 1.5, 2.5)]);
        await S.say('Here is Earth beside it, to scale. Venus is almost exactly our size, with nearly the same gravity, and it comes closer to us than any other planet.');
        await S.say('For centuries people imagined Venus as a warm, swampy twin of Earth, maybe even full of life, hidden under its endless clouds. The truth turned out to be very different.');
        await st.showEarth(false);
        await st.to({ ...HOME, lookX: 0 }, 2.5);
      },
    },
    {
      title: 'Under the Clouds', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Venus', instant: HOME });
        await st.to({ dist: 3.0, el: 10 }, 4);
        S.cards([{ icon: '🔥', title: '465 °C at the surface', text: 'Hot enough to melt lead' }, { icon: '🫧', title: '92× Earth’s air pressure', text: 'Like 900 m under the sea' }, { icon: '☁️', title: 'Clouds of sulfuric acid', text: 'A thick carbon dioxide sky' }]);
        await S.say('Venus is the hottest planet in the solar system, hotter even than Mercury, which is much closer to the Sun. The ground is about four hundred sixty five degrees Celsius, hot enough to melt lead.');
        await S.say('The reason is its air. Venus is wrapped in a crushing blanket of carbon dioxide that traps heat, a runaway greenhouse effect. Standing on the surface would feel like being nearly a kilometer under the ocean.');
        await S.say('And the clouds are not water. They are made of droplets of sulfuric acid.');
        S.cards([{ icon: '🇷🇺', title: 'Venera 7, 1970', text: 'First landing on another planet' }, { icon: '📷', title: 'Venera 13, 1982', text: 'Color photos, survived 127 minutes' }]);
        await S.say('In 1970, the Soviet probe Venera 7 became the first spacecraft to land on another planet and radio back. In 1982, Venera 13 sent the first color pictures from the surface: flat orange rocks under a yellow sky. It survived just over two hours before the heat destroyed it.');
        await st.to(HOME, 3);
      },
    },
    {
      title: 'A Backwards Day', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Venus', instant: HOME });
        st.autoSpin = true; st.cfg = { ...st.cfg, spin: 0.35 };
        S.cards([{ icon: '🔄', title: 'Spins backwards', text: 'The Sun rises in the west' }, { icon: '🐢', title: 'One spin: 243 days', text: 'Its year is only 225 days' }]);
        await S.say('Venus also spins backwards compared with almost every other planet. On Venus, the Sun would rise in the west and set in the east.');
        await S.say('And it spins incredibly slowly. One turn takes two hundred forty three Earth days, longer than its whole year around the Sun. A day on Venus is longer than a year.');
        await S.say('Nobody knows for sure why. A giant collision long ago, or the pull of the Sun on its thick atmosphere, may have flipped it around.');
        st.cfg = { ...st.cfg, spin: 0.03 };
      },
    },
    {
      title: 'Galileo Sees a Crescent', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Venus', instant: HOME, sun: [0, 0.15, 1] });
        st.autoSpin = true;
        S.cards([{ icon: '🔭', title: 'Galileo, 1610', text: 'Venus shows phases like the Moon' }, { icon: '☀️', title: 'Proof of a Sun-centered system', text: 'A full set of phases means Venus circles the Sun' }]);
        await S.sayWhile('In 1610, Galileo pointed his new telescope at Venus and saw something astonishing. Over the months, Venus changed shape, from a small round disk to a half, to a thin crescent, just like the Moon.', st.sunTo(132, 9));
        S.year('Venus as a crescent');
        await S.say('That simple observation was a huge blow to the old idea that everything circles the Earth. A full set of phases could only happen if Venus goes around the Sun.');
        S.year(null);
        await S.sayWhile('With binoculars or a small telescope, you can watch Venus change phase yourself.', st.sunTo(0, 4));
      },
    },
    {
      title: 'Morning Star, Evening Star', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Venus', instant: HOME });
        await st.to({ dist: 4.4, el: 20 }, 4);
        S.cards([{ icon: '🌅', title: 'Phosphorus and Hesperus', text: 'Greek names for the morning and evening star' }, { icon: '🏺', title: 'Venus Tablet', text: 'Babylonians logged it 3,500 years ago' }, { icon: '⚫', title: 'Transits: 2004 and 2012', text: 'Next one in December 2117' }]);
        await S.say('The ancient Greeks thought the morning star and the evening star were two different objects, and named them Phosphorus and Hesperus. Babylonian astronomers carefully recorded Venus more than three thousand years ago, and the Maya built calendars around it.');
        await S.say('Every century or so, Venus passes directly in front of the Sun as a tiny black dot. Explorers like Captain Cook traveled the world in 1769 to time it and measure the size of the solar system. The last transits were in 2004 and 2012. The next is not until 2117.');
        await S.say('Today new missions are heading back. NASA and the European Space Agency plan to map Venus again and taste its air, to learn how Earth’s twin went so wrong.');
        await st.to(HOME, 3);
      },
    },
    {
      title: 'Quiz', stage: 'planet',
      async run(S) {
        await S.stage('planet', { planet: 'Venus', instant: { dist: 4.4, el: 6 } });
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Which is the hottest planet?', options: ['Mercury', 'Venus', 'Mars'], answer: 1, explain: 'Venus, thanks to its runaway greenhouse effect.' },
          { q: 'What are Venus’s clouds made of?', options: ['Water ice', 'Sulfuric acid', 'Ammonia'], answer: 1, explain: 'Droplets of sulfuric acid.' },
          { q: 'On Venus, which is longer?', options: ['A day', 'A year', 'They are equal'], answer: 0, explain: 'One spin takes 243 days, its year only 225.' },
          { q: 'What did Galileo see that proved Venus circles the Sun?', options: ['Its moons', 'Its rings', 'Its phases'], answer: 2, explain: 'Venus goes through phases, just like the Moon.' },
        ]);
      },
    },
  ],
};
