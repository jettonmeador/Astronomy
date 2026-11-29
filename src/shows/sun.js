// "The Sun" observatory show.
import { whereCard } from './common.js';
import { fmtNum } from '../util.js';

const HOME = { dist: 3.6, el: 6 };

export default {
  id: 'sun', title: 'The Sun', subtitle: 'The star we live with', icon: '☀️', mood: 'wonder', minutes: 8,
  related: ['Sun'],
  outro: 'Never look straight at the Sun. Use certified eclipse glasses or a projection, and you can watch sunspots drift across its face.',
  findTarget: (sky) => sky.byId.get('Sun'),
  chapters: [
    {
      title: 'Our Star',
      async run(S) {
        const sun = S.body('Sun');
        S.dim(0.6, 2);
        await Promise.all([S.title('The Sun', 'The star we live with', 'SkyLens Observatory presents'), S.fly({ to: sun, fov: 40, sec: 5 })]);
        S.halo('h', [sun], { color: '#ffd166', r: 30 }); S.labels('l', [{ at: sun, text: 'The Sun', sub: 'right here, right now' }], { size: 17, color: '#ffd166' });
        S.cards([whereCard(S, sun), { icon: '📡', title: `${fmtNum(sun.distAU * 149.6, 1)} million km away`, text: 'Light takes about 8 minutes 20 seconds' }, { icon: '⚠️', title: 'Never look directly at it', text: 'Use certified eclipse glasses' }]);
        await S.say('Meet the most important star in the sky, the one we live beside. The Sun is an ordinary star, one of hundreds of billions in our galaxy. It only looks special because we are so close.');
        await S.say('Its light takes about eight minutes to reach us, so you always see the Sun as it was eight minutes ago. And one important warning: never look straight at the Sun, even for a moment, without proper eclipse glasses. Here, we can fly there safely.');
        S.dim(1, 1.2);
        const st = await S.stage('planet', { planet: 'Sun' });
        S.clear();
        await st.to(HOME, 6);
      },
    },
    {
      title: 'Unimaginably Big', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Sun', instant: HOME });
        S.cards([{ icon: '🌍', title: '109 Earths wide', text: '1.39 million km across' }, { icon: '📦', title: '1.3 million Earths inside', text: 'By volume' }, { icon: '⚖️', title: '99.8% of the solar system', text: 'Of all its mass' }]);
        await Promise.all([st.to({ dist: 1.6, lookX: 1.3, el: 0 }, 3), st.showEarth(true, 1.5, 1.3)]);
        await S.say('See that tiny dot? That is Earth, to scale. One hundred nine Earths could line up across the face of the Sun, and about one point three million Earths could fit inside it.');
        await S.say('The Sun holds more than ninety nine point eight percent of all the mass in the solar system. Every planet, moon, asteroid and comet together is just a rounding error.');
        await st.showEarth(false);
        await st.to({ ...HOME, lookX: 0 }, 2.5);
      },
    },
    {
      title: 'The Engine', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Sun', instant: HOME });
        await st.to({ dist: 2.4, el: 10 }, 4);
        S.cards([{ icon: '⚛️', title: 'Nuclear fusion', text: 'Hydrogen fuses into helium in the core' }, { icon: '🌡️', title: 'Core: 15 million °C', text: 'Surface: about 5,500 °C' }, { icon: '⚖️', title: '4 million tonnes a second', text: 'Of mass turned into energy' }]);
        await S.say('The Sun is a giant ball of hot gas, mostly hydrogen and helium. In its core, at fifteen million degrees, hydrogen atoms smash together and fuse into helium, releasing enormous energy.');
        await S.say('Every second, the Sun turns about four million tonnes of its own mass into pure energy. Einstein’s famous equation, E equals m c squared, explains how.');
        await S.say('Here is something amazing. The energy made in the core takes tens of thousands of years, maybe much longer, to work its way out to the surface. Then it crosses to Earth in just eight minutes. The sunlight warming you today began its journey before the first cities were built.');
        await st.to(HOME, 3);
      },
    },
    {
      title: 'Sunspots', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Sun', instant: HOME });
        await Promise.all([st.spinTo(-5, 4), st.to({ dist: 2.9, el: 0 }, 4)]);
        await st.showFeatures(['Sunspots', 'Sunspot group']);
        S.cards([{ icon: '🔭', title: 'Galileo, 1612', text: 'Tracked spots to show the Sun rotates' }, { icon: '🧲', title: 'Magnetic knots', text: 'About 1,500 °C cooler than around them' }, { icon: '🔁', title: 'An 11-year cycle', text: 'From quiet to stormy and back' }]);
        await S.say('These dark patches are sunspots. They are not holes, but cooler regions where tangled magnetic fields hold back the heat. They only look dark next to the blazing surface around them, and many are bigger than Earth.');
        await S.say('Galileo tracked sunspots in 1612 and used them to show that the Sun spins, about once a month.');
        await S.say('The number of sunspots rises and falls in a cycle of about eleven years. The Sun just passed the peak of its latest cycle, in 2024 and 2025.');
        await st.showFeatures([]);
      },
    },
    {
      title: 'Solar Storms', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Sun', instant: HOME });
        await st.to({ dist: 4.6, el: 12 }, 4);
        S.cards([{ icon: '⚡', title: 'The Carrington Event, 1859', text: 'Telegraph wires sparked' }, { icon: '🌌', title: 'May 2024 auroras', text: 'Seen as far south as Mexico' }, { icon: '🛰️', title: 'Parker Solar Probe', text: '6.1 million km from the Sun, Dec 2024' }]);
        await S.say('The Sun also blows a constant wind of particles into space, and sometimes it erupts. A huge cloud of magnetized gas can blast toward Earth, and when it hits our magnetic field, the sky lights up with auroras.');
        await S.say('In 1859, the biggest solar storm on record made telegraph wires spark and lit up auroras as far south as the Caribbean. In May 2024, millions of people saw the northern lights from places that almost never see them.');
        await S.say('In December 2024, NASA’s Parker Solar Probe flew just six million kilometers above the Sun’s surface, closer than anything humans have built, and became the fastest object ever made.');
        await st.to(HOME, 3);
      },
    },
    {
      title: 'Eclipses and the Future', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Sun', instant: HOME });
        S.cards([{ icon: '🌑', title: '400× wider, 400× farther', text: 'Why the Moon can exactly cover the Sun' }, { icon: '⏳', title: '4.6 billion years old', text: 'About halfway through its life' }, { icon: '🔴', title: 'A red giant, someday', text: 'In about 5 billion years' }]);
        await S.say('Here is a wonderful coincidence. The Sun is about four hundred times wider than the Moon, and also about four hundred times farther away. So in our sky they look the same size, and during a total eclipse the Moon fits over the Sun almost perfectly, revealing its glowing outer atmosphere, the corona.');
        await S.say('The Sun is about four point six billion years old, roughly halfway through its life. In about five billion years it will swell into a red giant, then shrink into a small, cooling white dwarf. But for billions of years to come, it will keep shining, steady and warm.');
        await st.to({ dist: 6, el: 6 }, 5);
      },
    },
    {
      title: 'Quiz', stage: 'planet',
      async run(S) {
        await S.stage('planet', { planet: 'Sun', instant: { dist: 4.4, el: 6 } });
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'How long does sunlight take to reach Earth?', options: ['8 seconds', 'About 8 minutes', 'About 8 hours'], answer: 1, explain: 'About eight minutes and twenty seconds.' },
          { q: 'What powers the Sun?', options: ['Burning coal', 'Nuclear fusion', 'Lightning'], answer: 1, explain: 'Hydrogen fusing into helium in the core.' },
          { q: 'Why do sunspots look dark?', options: ['They are holes', 'They are cooler than around them', 'They are shadows of planets'], answer: 1, explain: 'Magnetic fields hold back the heat.' },
          { q: 'How many Earths fit across the Sun?', options: ['About 10', 'About 109', 'About 1,000'], answer: 1, explain: 'One hundred nine Earths wide.' },
        ]);
      },
    },
  ],
};
