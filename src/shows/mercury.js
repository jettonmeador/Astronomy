// "Mercury" observatory show.
import { planetCards } from './common.js';

const HOME = { dist: 3.6, el: 6 };

export default {
  id: 'mercury', title: 'Mercury', subtitle: 'The swift messenger', icon: '⚫', mood: 'cosmic', minutes: 7,
  related: ['Mercury'],
  outro: 'Mercury hugs the horizon in twilight. Look for it a few weeks around its greatest elongation, low in the west after sunset or east before dawn.',
  findTarget: (sky) => sky.byId.get('Mercury'),
  chapters: [
    {
      title: 'The Elusive Planet',
      async run(S) {
        const m = S.body('Mercury');
        S.dim(0.6, 2);
        await Promise.all([S.title('Mercury', 'The swift messenger', 'SkyLens Observatory presents'), S.fly({ to: m, fov: 40, sec: 5 })]);
        S.halo('h', [m], { color: '#e6d9c8', r: 24 }); S.labels('l', [{ at: m, text: 'Mercury', sub: 'right here, right now' }], { size: 17, color: '#e6d9c8' });
        S.cards(planetCards(S, m));
        await S.say('Meet Mercury, the smallest planet and the closest to the Sun. It is bright enough to see with your eyes, but it is famously hard to catch, because it never strays far from the Sun’s glare.');
        await S.say('Even Copernicus, the astronomer who put the Sun at the center, is said to have never seen it. Let’s go there.');
        S.dim(1, 1.2);
        const st = await S.stage('planet', { planet: 'Mercury' });
        S.clear();
        await st.to(HOME, 6);
      },
    },
    {
      title: 'The Smallest Planet', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mercury', instant: HOME });
        S.cards([{ icon: '📏', title: '4,880 km across', text: 'Barely bigger than our Moon' }, { icon: '🧲', title: 'A giant iron core', text: 'About 85% of its width' }, { icon: '🌑', title: 'No moons, no rings', text: 'And almost no air' }]);
        await Promise.all([st.to({ dist: 11, lookX: 2.3, el: 4 }, 3), st.showEarth(true, 1.5, 4.2)]);
        await S.say('Here is Earth, to scale. Mercury is only a little bigger than our Moon. Two of the moons of Jupiter and Saturn are actually larger than this planet.');
        await S.say('But Mercury is surprisingly heavy for its size. Inside is a gigantic iron core, filling most of the planet. Perhaps a huge collision long ago stripped away much of its rocky outer layer.');
        await st.showEarth(false);
        await st.to({ ...HOME, lookX: 0 }, 2.5);
      },
    },
    {
      title: 'Fire and Ice', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mercury', instant: HOME });
        S.cards([{ icon: '🔥', title: 'Day: 430 °C', text: 'The Sun looks up to 3× larger' }, { icon: '🥶', title: 'Night: −180 °C', text: 'No air to hold in the heat' }, { icon: '🧊', title: 'Ice at the poles', text: 'In craters that never see sunlight' }]);
        await S.say('From Mercury, the Sun can look three times bigger than it does from Earth. In the daytime the ground reaches four hundred thirty degrees Celsius.');
        await S.sayWhile('But Mercury has almost no air to hold in the heat. On the night side, temperatures plunge to one hundred eighty degrees below zero, one of the biggest swings in the solar system.', st.sunTo(150, 6));
        await S.sayWhile('Stranger still, there is water ice on Mercury. It hides in deep craters near the poles, where the floors are in permanent shadow and never feel the Sun.', st.sunTo(25, 3), st.to({ dist: 3.2, el: 60 }, 5));
        await st.to(HOME, 3);
      },
    },
    {
      title: 'The Caloris Basin', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mercury', instant: HOME });
        await Promise.all([st.spinTo(162.7, 4), st.to({ dist: 2.7, el: 18 }, 4)]);
        await st.showFeatures(['Caloris Basin']);
        S.cards([{ icon: '💥', title: '1,550 km wide', text: 'One of the largest impact basins known' }, { icon: '🌀', title: 'Weird terrain', text: 'Shock waves jumbled the far side' }]);
        await S.say('Mercury’s surface is covered in craters, like our Moon. The biggest scar is the Caloris Basin, more than fifteen hundred kilometers wide, blasted out by an asteroid billions of years ago.');
        await S.say('The impact was so violent that its shock waves raced around the planet and met on the opposite side, jumbling the ground into a chaotic landscape of hills.');
        await st.showFeatures([]);
      },
    },
    {
      title: 'Racing Around the Sun', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mercury', instant: HOME });
        st.autoSpin = true;
        S.cards([{ icon: '⚡', title: 'A year: 88 days', text: 'The fastest planet, 47 km per second' }, { icon: '🌗', title: 'Sunrise to sunrise: 176 days', text: 'Two of its years' }, { icon: '🪽', title: 'Named for a messenger', text: 'Hermes, Mercury, swift of foot' }]);
        await S.say('Mercury is the fastest planet, racing around the Sun in just eighty eight days. The Romans named it after Mercury, the swift messenger of the gods.');
        await S.say('But it spins slowly. Mercury turns three times for every two trips around the Sun. The result is bizarre: from sunrise to the next sunrise takes one hundred seventy six Earth days, two full Mercury years.');
        await S.say('Mercury’s orbit also held a clue that changed physics. It slowly shifts in a way Newton’s laws could not explain. In 1915, Einstein’s theory of general relativity explained it exactly.');
      },
    },
    {
      title: 'Visitors', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Mercury', instant: HOME });
        await st.to({ dist: 4.4, el: -15 }, 4);
        S.cards([{ icon: '🛰️', title: 'Mariner 10, 1974', text: 'First close look' }, { icon: '🗺️', title: 'MESSENGER, 2011–2015', text: 'Mapped the whole planet' }, { icon: '🇪🇺🇯🇵', title: 'BepiColombo', text: 'Europe and Japan, arriving 2026' }]);
        await S.say('Getting to Mercury is hard, because a spacecraft falls faster and faster toward the Sun and must brake. Only a few have made it.');
        await S.say('Mariner 10 flew past in 1974. NASA’s MESSENGER orbited Mercury for four years and mapped the whole planet. Now BepiColombo, a joint European and Japanese mission, is arriving to study it in more detail than ever.');
        await st.to(HOME, 3);
      },
    },
    {
      title: 'Quiz', stage: 'planet',
      async run(S) {
        await S.stage('planet', { planet: 'Mercury', instant: { dist: 4.4, el: 6 } });
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'How long is a year on Mercury?', options: ['88 days', '365 days', '12 years'], answer: 0, explain: 'The fastest planet around the Sun.' },
          { q: 'Is Mercury the hottest planet?', options: ['Yes, it is closest to the Sun', 'No, Venus is hotter'], answer: 1, explain: 'Venus’s thick air makes it hotter.' },
          { q: 'Where is there ice on Mercury?', options: ['Nowhere', 'In shadowed polar craters', 'Under its oceans'], answer: 1, explain: 'In craters that never see sunlight.' },
          { q: 'What fills most of Mercury’s insides?', options: ['An iron core', 'Water', 'Gas'], answer: 0, explain: 'A huge iron core.' },
        ]);
      },
    },
  ],
};
