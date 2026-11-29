// "Saturn" observatory show. Narration lines are static literals (recorded at build time).
import { compassWord, fmtNum } from '../util.js';
import { conName } from '../info.js';

export default {
  id: 'saturn',
  title: 'Saturn',
  subtitle: 'Lord of the Rings', stage: 'saturn',
  icon: '🪐',
  mood: 'cosmic',
  minutes: 9,
  related: ['Saturn'],
  outro: 'Even a small telescope at 25× shows Saturn’s rings. Go find it tonight.',
  findTarget: (sky) => sky.byId.get('Saturn'),
  chapters: [
    {
      title: 'Tonight’s Saturn',
      async run(S) {
        const sat = S.body('Saturn'); const sky = S.sky;
        S.dim(0.6, 2);
        await Promise.all([S.title('Saturn', 'Lord of the Rings', 'SkyLens Observatory presents'), S.fly({ to: sat, fov: 40, sec: 5 })]);
        S.halo('h', [sat], { color: '#ffd166', r: 26 });
        S.labels('l', [{ at: sat, text: 'Saturn', sub: 'right here, right now' }], { size: 17, color: '#ffd166' });
        const where = sat.alt > 0 ? `${fmtNum(sat.alt, 0)}° up in the ${compassWord(sat.az)}` : 'Below your horizon right now';
        S.cards([{ icon: '📍', title: where, text: `In ${conName(sky.constellationOf(sat)) || 'the zodiac'}` }, { icon: '✨', title: `Magnitude ${fmtNum(sat.mag, 1)}`, text: 'Looks like a steady, golden star' }, { icon: '📡', title: `${fmtNum(sat.distAU * 149.6, 0)} million km away`, text: `Its light takes ${fmtNum(sat.distAU * 499 / 60, 0)} minutes to reach you` }]);
        await S.say('Meet Saturn, the sixth planet from the Sun. To your eyes it looks like a steady golden star. But it is a giant world, wrapped in the most spectacular rings in the solar system.');
        await S.say('The light you see from Saturn left it more than an hour ago, after crossing well over a billion kilometers of space. Let’s go there.');
        S.dim(1, 1.2);
        const st = await S.stage('saturn');
        S.clear();
        await st.to({ dist: 7.5, el: 14 }, 6);
      },
    },
    {
      title: 'Lord of the Rings',
      async run(S) {
        const st = await S.stage('saturn', { instant: { dist: 7.5, el: 14 } });
        await S.sayWhile('In 1610, Galileo pointed one of the first telescopes at Saturn and saw something baffling. He thought Saturn had ears, or two smaller planets stuck to its sides.', st.to({ az: 35, el: 20 }, 9));
        await S.say('Forty five years later, Christiaan Huygens solved the mystery. Saturn is surrounded by a thin, flat ring that touches the planet nowhere.');
        await Promise.all([st.fadeVal('ringLabels', 1, 1), st.to({ az: 0, el: 22, dist: 7.5 }, 3)]);
        S.cards([{ icon: '💍', title: '~270,000 km across', text: 'Main rings span about 2/3 of the Earth–Moon distance' }, { icon: '📏', title: 'As thin as 10 m', text: 'Most of the main rings are tens of meters thick' }, { icon: '🧊', title: 'Mostly water ice', text: 'Pieces from dust to house-sized' }]);
        await S.say('The main rings are about two hundred seventy thousand kilometers across, yet in most places only about ten meters thick. If you shrank them to the width of a football field, they would be thinner than a sheet of paper.');
        await S.say('They are made of countless pieces of water ice, from specks of dust to chunks as big as a house, all orbiting Saturn like tiny moons.');
        await S.say('The dark gap is the Cassini Division, discovered in 1675. It is nearly five thousand kilometers wide, and it is carved by the gravity of the moon Mimas.');
        await st.fadeVal('ringLabels', 0, 1);
      },
    },
    {
      title: 'Earth for Scale', stage: 'saturn',
      async run(S) {
        const st = await S.stage('saturn', { instant: { dist: 7.5, el: 22 } });
        await st.to({ dist: 8.5, el: 8, lookX: 0.8 }, 3);
        await st.showEarth(true);
        S.cards([{ icon: '🌍', title: '9.4 Earths wide', text: 'Equator: 120,536 km' }, { icon: '📦', title: '763 Earths inside', text: 'By volume' }, { icon: '🛟', title: 'Density 0.69', text: 'Less dense than water' }]);
        await S.say('Here is Earth, to scale. Nine Earths could line up across Saturn’s face, and more than seven hundred Earths could fit inside it.');
        await S.say('Yet Saturn is mostly hydrogen and helium. It is the only planet less dense than water. In a bathtub big enough, Saturn would float.');
        await S.say('It spins so fast, once every ten and a half hours, that it bulges at the equator. You can see that it is visibly squashed.');
        await st.showEarth(false);
        await st.to({ dist: 7.5, el: 14, lookX: 0 }, 2);
      },
    },
    {
      title: 'The Vanishing Rings', stage: 'saturn',
      async run(S) {
        const st = await S.stage('saturn', { instant: { dist: 7.5, el: 0, tilt: 26.7 } });
        await st.to({ el: 0, dist: 7 }, 1.5);
        S.year('2032 · ring tilt 27°');
        await S.say('Saturn is tilted, just like Earth. As it travels its twenty nine year orbit, we see the rings from changing angles.');
        await S.sayWhile('Twice every orbit, the rings turn exactly edge on to us. Because they are so thin, they almost disappear.', st.to({ tilt: 0 }, 7));
        S.year('March 2025 · edge-on');
        S.cards([{ icon: '🫥', title: 'Edge-on: March 23, 2025', text: 'Rings nearly vanished from Earth’s view' }, { icon: '↗️', title: 'Opening up', text: 'Widest again around 2032' }]);
        await S.say('That happened in March 2025. Galileo saw it happen too, in 1612, and wrote that the ears had vanished. Saturn had swallowed its children.');
        await S.sayWhile('Now the rings are opening up again, and they will be at their widest around 2032.', st.to({ tilt: 26.7 }, 6));
        S.year('Your turn');
        st.dragOn = true;
        await S.prompt('<b>Drag Saturn</b> to spin it and tilt the rings yourself.', 'Done');
        st.dragOn = false; S.year(null);
      },
    },
    {
      title: 'World of Moons', stage: 'saturn',
      async run(S) {
        const st = await S.stage('saturn', { instant: { dist: 7.5, el: 14 } });
        await Promise.all([st.to({ dist: 19, el: 26 }, 4), st.showMoons(true)]);
        S.cards([{ icon: '🌕', title: '274 known moons', text: 'The most of any planet (2025 count)' }, { icon: '🟠', title: 'Titan: 5,150 km', text: 'Bigger than the planet Mercury' }, { icon: '⛲', title: 'Enceladus', text: 'Ice geysers from a hidden ocean' }]);
        await S.say('Saturn has more moons than any other planet. Two hundred seventy four are known, and astronomers keep finding more.');
        await S.say('The giant is Titan, bigger than the planet Mercury. It is the only moon with a thick atmosphere, and it has lakes and seas, not of water, but of liquid methane.');
        await S.say('On January fourteenth, 2005, the Huygens probe parachuted through Titan’s orange haze and landed on its surface. It is still the most distant landing ever made.');
        await S.say('Little Enceladus is just five hundred kilometers wide, but it sprays fountains of ice into space from an ocean hidden beneath its crust. It is one of the best places to search for life beyond Earth.');
        await st.showMoons(false);
      },
    },
    {
      title: 'Cassini’s Grand Finale', stage: 'saturn',
      async run(S) {
        const st = await S.stage('saturn', { instant: { dist: 7.5, el: 14 } });
        await st.to({ dist: 6.2, el: 18 }, 2);
        S.cards([{ icon: '🛰️', title: 'Cassini: 2004–2017', text: '13 years orbiting Saturn' }, { icon: '🌀', title: '22 dives', text: 'Between the planet and its rings' }, { icon: '☄️', title: 'September 15, 2017', text: 'Final plunge into Saturn' }]);
        await S.say('The Cassini spacecraft arrived at Saturn in 2004 and explored it for thirteen years.');
        await S.sayWhile('Running low on fuel, it was sent on a daring Grand Finale: twenty two dives through the narrow gap between Saturn’s cloud tops and its innermost ring, where no spacecraft had ever gone.', st.cassini(16));
        await S.say('On September fifteenth, 2017, Cassini plunged into Saturn’s atmosphere on purpose, so it could never crash into and contaminate moons like Enceladus. It sent back data until the very end.');
      },
    },
    {
      title: 'The Hexagon', stage: 'saturn',
      async run(S) {
        const st = await S.stage('saturn', { instant: { dist: 7.5, el: 14 } });
        await st.to({ el: 60, dist: 5 }, 5);
        await st.showHex(true, 2);
        S.cards([{ icon: '⬡', title: 'A six-sided storm', text: 'Each side ~14,500 km, wider than Earth' }, { icon: '🛰️', title: 'Found by Voyager in 1981', text: 'Still there decades later' }]);
        await S.say('At Saturn’s north pole is one of the strangest sights in the solar system: a giant hexagon. It is a jet stream of wind that flows in a six sided path.');
        await S.say('Each side is longer than Earth is wide. It was first spotted by Voyager in 1981, and it is still there today.');
        await st.showHex(false, 1);
        await st.to({ el: 14, dist: 7.5 }, 4);
      },
    },
    {
      title: 'Quiz', stage: 'saturn',
      async run(S) {
        await S.stage('saturn', { instant: { dist: 9, el: 14 } });
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What would happen to Saturn in a giant bathtub?', options: ['It would sink', 'It would float', 'It would dissolve'], answer: 1, explain: 'Saturn is less dense than water.' },
          { q: 'What are Saturn’s rings mostly made of?', options: ['Rock', 'Water ice', 'Gas'], answer: 1, explain: 'Chunks of water ice, from dust to house-sized.' },
          { q: 'Which moon is bigger than the planet Mercury?', options: ['Titan', 'Enceladus', 'Mimas'], answer: 0, explain: 'Titan is about 5,150 km across.' },
          { q: 'Why did the rings seem to vanish in 2025?', options: ['They broke apart', 'We saw them edge-on', 'An eclipse'], answer: 1, explain: 'The rings are so thin they nearly disappear edge-on.' },
        ]);
      },
    },
  ],
};
