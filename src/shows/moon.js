// "The Moon" observatory show.
import { whereCard } from './common.js';
import { fmtNum } from '../util.js';

const NEAR = { faceLon: 0 };

export default {
  id: 'moon', title: 'The Moon', subtitle: 'Our companion in space', icon: '🌙', mood: 'wonder', minutes: 8,
  related: ['Moon'],
  outro: 'Tonight, look at the Moon’s dark seas, the lava plains you just explored. Binoculars make the craters pop.',
  findTarget: (sky) => sky.byId.get('Moon'),
  chapters: [
    {
      title: 'Tonight’s Moon',
      async run(S) {
        const m = S.body('Moon'); const mi = S.sky.moonInfo();
        S.dim(0.6, 2);
        await Promise.all([S.title('The Moon', 'Our companion in space', 'SkyLens Observatory presents'), S.fly({ to: m, fov: 30, sec: 5 })]);
        S.halo('h', [m], { color: '#e8eefc', r: 30 }); S.labels('l', [{ at: m, text: 'The Moon', sub: mi.name }], { size: 17 });
        const full = mi.next['Full Moon'];
        S.cards([whereCard(S, m), { icon: '🌗', title: `${mi.name}`, text: `${fmtNum((m.phase || 0) * 100, 0)}% lit · ${fmtNum(mi.age, 1)} days since new` },
          { icon: '🌕', title: 'Next full moon', text: full ? full.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }) : '' }]);
        await S.say('Meet the Moon, Earth’s only natural satellite, and the only other world humans have ever walked on.');
        await S.say('It is about three hundred eighty four thousand kilometers away. Light makes the trip in just over a second. Let’s go there.');
        S.dim(1, 1.2);
        const st = await S.stage('planet', { planet: 'Moon', faceLon: 0 });
        S.clear();
        await st.to({ dist: 3.6, el: 0 }, 6);
      },
    },
    {
      title: 'Why the Moon Has Phases', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Moon', instant: { dist: 3.6, el: 0, ...NEAR } });
        S.cards([{ icon: '☀️', title: 'Always half lit', text: 'Sunlight lights the side facing the Sun' }, { icon: '🔄', title: '29.5 days', text: 'From new moon to new moon' }]);
        await S.sayWhile('The Moon makes no light of its own. The Sun always lights up half of it, the half facing the Sun.', st.sunTo(170, 3));
        S.year('New Moon');
        await S.say('When the Moon is between us and the Sun, the lit half faces away. That is a new moon, and we can barely see it.');
        S.year('Waxing crescent'); await st.sunTo(125, 3);
        S.year('First quarter'); await st.sunTo(90, 3);
        S.year('Waxing gibbous'); await st.sunTo(45, 3);
        S.year('Full Moon');
        await S.sayWhile('As the Moon travels around Earth, we see more and more of its sunlit side, until it is full, opposite the Sun in our sky. Then the light shrinks again.', st.sunTo(0, 4));
        S.year('Waning…');
        await S.sayWhile('One full cycle of phases takes about twenty nine and a half days. That cycle gave us the idea of a month.', st.sunTo(-120, 6));
        S.year(null); await st.sunTo(-35, 2);
      },
    },
    {
      title: 'The Same Face', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Moon', instant: { dist: 3.6, el: 0, ...NEAR }, sun: [0.6, 0.2, 1] });
        S.cards([{ icon: '🔒', title: 'Tidally locked', text: 'One spin per orbit: 27.3 days' }, { icon: '🛰️', title: 'Far side first seen 1959', text: 'Photographed by Luna 3' }]);
        await S.say('Here is something curious. We always see the same face of the Moon. It does spin, but exactly once for every trip around Earth, so the same side always faces us.');
        await S.sayWhile('The side we never see is called the far side. It is not dark, it gets just as much sunlight, but no human saw it until a Soviet spacecraft photographed it in 1959.', st.spinTo(180, 7));
        await S.say('The far side looks completely different: almost no dark seas, just craters on top of craters.');
        await st.spinTo(0, 5);
      },
    },
    {
      title: 'Seas of Lava', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Moon', instant: { dist: 3.2, el: 0, ...NEAR }, sun: [0.6, 0.2, 1] });
        await st.showFeatures(['Sea of Tranquility', 'Sea of Rains', 'Ocean of Storms', 'Sea of Crises']);
        S.cards([{ icon: '🌋', title: 'Maria = “seas”', text: 'Plains of hardened lava, over 3 billion years old' }, { icon: '☄️', title: 'Craters', text: 'Scars from impacts' }]);
        await S.say('The dark patches are called maria, Latin for seas. Early astronomers thought they were oceans. They are actually huge plains of dark lava that flooded giant impact basins more than three billion years ago.');
        await st.showFeatures([]);
        await st.showFeatures(['Tycho', 'Copernicus']);
        await S.say('The bright regions are older highlands, covered in craters. Tycho, near the bottom, is a young crater whose bright rays of splashed rock stretch across much of the Moon.');
        await S.say('There is no air or rain on the Moon, so almost nothing wears these features away. The astronauts’ footprints could last for millions of years.');
        await st.showFeatures([]);
      },
    },
    {
      title: 'Born from a Collision', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Moon', instant: { dist: 3.6, el: 0, ...NEAR }, sun: [0.6, 0.2, 1] });
        await Promise.all([st.to({ dist: 16, lookX: -2.8, el: 4 }, 3), st.showEarth(true, 1.5, -5.6)]);
        S.cards([{ icon: '💥', title: 'Giant impact', text: 'A Mars-sized world called Theia' }, { icon: '📏', title: 'Moving away', text: 'About 3.8 cm per year' }, { icon: '🌊', title: 'Tides', text: 'The Moon’s pull raises our ocean tides' }]);
        await S.say('Here is Earth beside the Moon, to scale. Most scientists think the Moon formed about four and a half billion years ago, when a planet the size of Mars smashed into the young Earth. The debris came together to form the Moon.');
        await S.say('Back then the Moon was much closer, and it is still slowly drifting away, about three point eight centimeters every year. We know because we bounce lasers off mirrors that astronauts left on its surface.');
        await S.say('The Moon’s gravity pulls on our oceans, raising the tides, and it steadies the tilt of Earth’s axis, which keeps our seasons stable.');
        await st.showEarth(false);
        await st.to({ dist: 3.6, lookX: 0, el: 0 }, 2.5);
      },
    },
    {
      title: 'Footsteps', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Moon', instant: { dist: 3.6, el: 0, ...NEAR }, sun: [0.6, 0.2, 1] });
        await Promise.all([st.spinTo(25, 3), st.to({ dist: 2.6, el: 6 }, 3)]);
        await st.showFeatures(['Sea of Tranquility']);
        S.cards([{ icon: '👨‍🚀', title: 'July 20, 1969', text: 'Apollo 11 lands' }, { icon: '👣', title: '12 moonwalkers', text: 'Six landings, 1969–1972' }, { icon: '🪨', title: '382 kg of Moon rock', text: 'Brought back to Earth' }]);
        await S.say('On July twentieth, 1969, Apollo 11 landed in the Sea of Tranquility. Neil Armstrong and Buzz Aldrin became the first humans to walk on another world.');
        await S.say('Twelve astronauts walked on the Moon between 1969 and 1972, and they brought back three hundred eighty two kilograms of Moon rock that scientists still study today.');
        await S.say('Now, with NASA’s Artemis program, astronauts are preparing to return, this time to stay longer and explore the Moon’s south pole.');
        await st.showFeatures([]);
      },
    },
    {
      title: 'Quiz', stage: 'planet',
      async run(S) {
        await S.stage('planet', { planet: 'Moon', instant: { dist: 4, el: 0, ...NEAR }, sun: [0.6, 0.2, 1] });
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What causes the Moon’s phases?', options: ['Earth’s shadow', 'How much of its sunlit half we see', 'Clouds on the Moon'], answer: 1, explain: 'The Sun always lights half; we see changing amounts of it.' },
          { q: 'Why do we always see the same side of the Moon?', options: ['It doesn’t spin', 'It spins once per orbit', 'The far side is dark'], answer: 1, explain: 'It is tidally locked.' },
          { q: 'What are the dark “seas” on the Moon?', options: ['Dried oceans', 'Shadows', 'Ancient lava plains'], answer: 2, explain: 'Lava that flooded huge basins billions of years ago.' },
          { q: 'Where did Apollo 11 land?', options: ['Sea of Tranquility', 'Ocean of Storms', 'Tycho crater'], answer: 0, explain: 'July 20, 1969.' },
        ]);
      },
    },
  ],
};
