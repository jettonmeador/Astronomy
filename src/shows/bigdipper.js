// "The Big Dipper" observatory show.
// Narration lines are plain string literals so the build can record them (scripts/build-voice.mjs).
// Anything that depends on the viewer's location or time goes on cards, never in narration.

const NAMES = ['Alkaid', 'Mizar', 'Alioth', 'Megrez', 'Phecda', 'Merak', 'Dubhe'];

function dipper(S) {
  const s = Object.fromEntries(NAMES.map((n) => [n, S.star(n)]));
  const segs = [[s.Alkaid, s.Mizar], [s.Mizar, s.Alioth], [s.Alioth, s.Megrez], [s.Megrez, s.Dubhe], [s.Dubhe, s.Merak], [s.Merak, s.Phecda], [s.Phecda, s.Megrez]];
  return { s, segs, list: NAMES.map((n) => s[n]) };
}
const pairs = (pts) => { const out = []; for (let i = 0; i < pts.length; i += 2) out.push([pts[i], pts[i + 1]]); return out; };

export default {
  id: 'bigdipper',
  title: 'The Big Dipper',
  subtitle: 'Seven stars that guide the world',
  icon: '🥄',
  mood: 'wonder',
  minutes: 9,
  related: ['cUMa', 'Dubhe', 'Merak', 'Phecda', 'Megrez', 'Alioth', 'Mizar', 'Alkaid', 'Alcor'],
  outro: 'Look north after dark. Find the Dipper, follow the pointers to Polaris, and arc to Arcturus.',
  // Guide to Megrez (the middle of the Dipper) but call it the Big Dipper; the prototype keeps its live position.
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Megrez'), { name: { value: 'the Big Dipper' } }),
  chapters: [
    {
      title: 'Seven Stars',
      async run(S) {
        const D = dipper(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('The Big Dipper', 'Seven stars that guide the world', 'SkyLens Observatory presents'), S.fly({ to: D.list, fov: 55, sec: 5 })]);
        await S.sayWhile('Look north on almost any clear night and you will find seven bright stars in the shape of a giant ladle. This is the Big Dipper, the most recognized star pattern on Earth.',
          S.lines('dip', D.segs, { dur: 4 }));
        await S.sayWhile('Three stars make the curved handle, and four make the bowl. From the tip of the handle, their names are Alkaid, Mizar, Alioth, Megrez, Phecda, Merak and Dubhe.',
          S.labels('names', D.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.9 }));
        S.cards([{ icon: '📏', title: 'About 25° across', text: 'Roughly two hand-spans held at arm’s length' }, { icon: '⭐', title: 'Brightest: Alioth', text: 'Magnitude 1.8, in the handle' }]);
        await S.say('Here is a secret. The Big Dipper is not actually a constellation. It is an asterism, a famous pattern inside a much bigger constellation.');
      },
    },
    {
      title: 'The Great Bear',
      async run(S) {
        const D = dipper(S); const uma = S.con('UMa');
        await S.fly({ to: uma, fov: 80, sec: 3 });
        S.lines('dip', D.segs, { dur: 0.5 });
        await S.sayWhile('The Dipper is the back and tail of Ursa Major, the Great Bear, the third largest constellation in the sky.',
          S.lines('uma', pairs(uma.linePts), { color: '#6fd3ff', width: 2, dur: 4 }));
        S.text('bear', uma, 'URSA MAJOR', { size: 20 });
        S.cards([{ icon: '🐻', title: 'Ursa Major', text: '3rd largest of the 88 constellations' }, { icon: '🏛️', title: 'Ptolemy’s list', text: 'One of the 48 ancient Greek constellations' }]);
        await S.say('The ancient Greeks told of Callisto, a hunter who was turned into a bear. Years later her own son Arcas nearly hunted her, so Zeus lifted them both into the sky.');
        await S.say('Real bears have short tails. One old story says Zeus swung the bear up into the sky by its tail, and stretched it long.');
      },
    },
    {
      title: 'Find the North Star',
      async run(S) {
        const D = dipper(S); const pol = S.star('Polaris');
        S.lines('dip', D.segs, { dur: 0.5 });
        await S.fly({ to: [D.s.Merak, pol], fov: 75, sec: 3 });
        await S.say('The two stars at the end of the bowl, Merak and Dubhe, are called the Pointers. Draw a line from Merak through Dubhe, and keep going about five times as far.');
        await S.arrow('ptr', [D.s.Merak, D.s.Dubhe, pol], { dur: 3 });
        const hit = await S.askTap({ prompt: 'Follow the arrow and tap the North Star', answer: pol, radius: 55, hint: 'Keep following the arrow, past the end of it.' });
        S.halo('pol', [pol], { color: '#ffd166', r: 22 });
        S.labels('pl', [{ at: pol, text: 'Polaris', sub: 'the North Star' }], { size: 17 });
        if (hit) await S.say('You found it. That is Polaris, the North Star.'); else await S.say('Here it is. That is Polaris, the North Star.');
        await S.say('Polaris sits almost exactly above Earth’s north pole, so while every other star wheels across the sky, Polaris barely moves. Travelers have used it to find north for thousands of years.');
        const lat = S.lat();
        S.cards([{ icon: '🧭', title: `Polaris is ${Math.round(Math.max(0, lat))}° up for you`, text: lat > 0 ? 'Its height above the horizon equals your latitude' : 'It is below your horizon in the southern hemisphere' }]);
        await S.say('Here is a navigator’s trick. The height of Polaris above your horizon, in degrees, equals your latitude. Sailors used it to know how far north they were.');
        const umi = S.con('UMi');
        await S.sayWhile('Polaris is also the end of the handle of the Little Dipper, a fainter ladle that pours into the big one.', S.lines('umi', pairs(umi.linePts), { color: '#ffd166', width: 2, dur: 3 }));
      },
    },
    {
      title: 'Arc to Arcturus',
      async run(S) {
        const D = dipper(S); const arc = S.star('Arcturus'), spi = S.star('Spica');
        S.lines('dip', D.segs, { dur: 0.5 });
        await S.fly({ to: [D.s.Alioth, arc], fov: 90, sec: 3.5 });
        await S.say('The handle is a pointer too. Follow the curve of the handle away from the bowl.');
        await S.sayWhile('Arc to Arcturus! Keep the same curve and you reach Arcturus, the brightest star in the northern half of the sky, a giant orange star thirty seven light years away.',
          S.arrow('arc', [D.s.Alioth, D.s.Mizar, D.s.Alkaid, arc], { curve: 0.04, dur: 4 }));
        S.halo('a', [arc], { color: '#ffb36b', r: 20 }); S.labels('al', [{ at: arc, text: 'Arcturus', sub: '37 light-years' }], { color: '#ffcf8a' });
        await S.fly({ to: [arc, spi], fov: 90, sec: 3 });
        await S.sayWhile('Then speed on to Spica. Drive a straight spike onward and you land on Spica, the blue-white star of Virgo.',
          S.arrow('spk', [arc, spi], { color: '#6fd3ff', dur: 3 }));
        S.halo('s', [spi], { color: '#9fd0ff', r: 20 }); S.labels('sl', [{ at: spi, text: 'Spica', sub: '250 light-years' }], { color: '#9fd0ff' });
        S.cards([{ icon: '🌸', title: 'Spring evenings', text: 'Arcturus and Spica shine highest in spring and early summer' }]);
        await S.say('With the Dipper as your guide, you can hop to a whole sky full of stars.');
      },
    },
    {
      title: 'Many Skies',
      async run(S) {
        const D = dipper(S);
        await S.fly({ to: D.list, fov: 55, sec: 2.5 });
        S.lines('dip', D.segs, { dur: 1.2 });
        const card = (icon, title, text) => S.player.addCard({ icon, title, text });
        S.cards([]);
        card('🇬🇧', 'Britain: The Plough', 'A farmer’s plough');
        await S.say('Every culture under the northern sky has seen something in these seven stars. In Britain and Ireland, it is the Plough.');
        card('🇮🇳', 'India: Saptarishi', 'The Seven Great Sages');
        await S.say('In India, the stars are the Saptarishi, the seven great sages of ancient Hindu tradition.');
        card('🇨🇳', 'China: Beidou', 'The Northern Ladle');
        await S.say('In China they form the Beidou, the Northern Ladle. Its handle was used as a seasonal clock, and today China’s satellite navigation system is named after it.');
        card('🪶', 'Mi’kmaq: Bear & hunters', 'The bowl is a bear, the handle three birds');
        await S.say('For the Mi’kmaq people of eastern Canada, the bowl is a great bear and the handle stars are hunters following it. When the bear is caught in autumn, its blood colors the leaves of the forest red.');
        card('🎵', 'The Drinking Gourd', 'A folk song tied to the Underground Railroad');
        await S.say('And in America, a folk song called Follow the Drinking Gourd became linked to stories of people escaping slavery by following the Dipper north.');
      },
    },
    {
      title: 'The Eye Test',
      async run(S) {
        const D = dipper(S); const alcor = S.star('Alcor');
        S.lines('dip', D.segs, { dur: 0.5 });
        await S.fly({ to: D.s.Mizar, fov: 12, sec: 4 });
        await S.say('Now zoom into the bend of the handle, at Mizar. Look closely. Mizar has a faint companion, a star called Alcor.');
        const hit = await S.askTap({ prompt: 'Can you spot Alcor? Tap it', answer: alcor, radius: 28, hint: 'Look just beside Mizar, a little fainter.' });
        S.halo('alc', [alcor], { color: '#7cffc4', r: 14 }); S.labels('ml', [{ at: D.s.Mizar, text: 'Mizar' }, { at: alcor, text: 'Alcor' }]);
        if (hit) await S.say('Sharp eyes! Spotting Alcor next to Mizar has been called an ancient eye test.'); else await S.say('There it is. Spotting Alcor next to Mizar has been called an ancient eye test.');
        S.cards([{ icon: '🔭', title: '1617', text: 'Mizar seen as double in a telescope' }, { icon: '📷', title: '1857', text: 'First double star ever photographed' }, { icon: '🌈', title: '1889', text: 'First spectroscopic binary discovered' }]);
        await S.say('Mizar made history again and again. A telescope splits it into two stars. It was the first double star ever photographed, in 1857, and each of those stars turned out to be a double too.');
        await S.say('Altogether, Mizar and Alcor hold six stars, all moving through space together.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const D = dipper(S);
        S.lines('dip', D.segs, { dur: 0.5 });
        await S.fly({ to: D.list, fov: 55, sec: 2 });
        await S.say('From Earth, the Dipper looks flat, like dots painted on a dome. But these stars are at very different distances. Let’s fly out and see it in three dimensions.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars: D.list, segs: D.segs, highlight: ['Merak', 'Phecda', 'Megrez', 'Alioth', 'Mizar'].map((n) => D.s[n]), familyLabel: 'Family: all about 80 light-years' });
        S.remove('dip');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(80, 9, { dist: 1.7, fov: 50 });
        S.cards([{ icon: '💚', title: 'Moving group', text: 'Merak, Phecda, Megrez, Alioth, Mizar: about 80 light-years' }, { icon: '🧡', title: 'Not related', text: 'Dubhe 123 and Alkaid 104 light-years' }]);
        await S.say('Five of the seven stars, shown in green, sit about eighty light years away. They were born together from the same cloud of gas, and still travel through space as a family called the Ursa Major Moving Group.');
        await S.sayWhile('Dubhe and Alkaid, in orange, are farther away and are not part of the family. They just happen to line up from where we stand.', st.orbit(140, 8));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Time Machine',
      async run(S) {
        const D = dipper(S);
        await S.fly({ to: D.list, fov: 60, sec: 2 });
        S.lines('dip', D.segs, { dur: 0.5 }); S.dim(0.75, 1);
        await S.say('Because Dubhe and Alkaid move differently from the others, the Dipper is slowly changing shape. Let’s spin the clock.');
        S.year('Today');
        const yr = (y) => S.player.$('.sh-year') && S.year(Math.abs(y) < 1000 ? 'Today' : y < 0 ? `${Math.round(-y / 1000)},000 years ago` : `${Math.round(y / 1000)},000 years from now`);
        await S.sayWhile('One hundred thousand years ago, when early humans looked up, the stars made a different shape.', S.warp(D.list, -100000, 5), S.tween(5, (f) => yr(-100000 * f)));
        await S.wait(1200);
        await S.sayWhile('And one hundred thousand years from now, the handle will bend and the bowl will spread wide.', S.warp(D.list, 100000, 8), S.tween(8, (f) => yr(-100000 + 200000 * f)));
        await S.wait(1200);
        await Promise.all([S.warp(D.list, 0, 3), S.tween(3, (f) => { if (f > 0.97) S.year('Today'); else yr(100000 * (1 - f)); })]);
        S.unwarp();
        await S.say('Every constellation is a snapshot. The sky you see tonight belongs to our moment in history.');
        S.year(null);
      },
    },
    {
      title: 'Around the Pole',
      async run(S) {
        const D = dipper(S); const pol = S.star('Polaris');
        S.ground(true); S.dim(0.5, 1);
        await S.fly({ to: pol, fov: 105, sec: 3 });
        S.lines('dip', D.segs, { dur: 1 }); S.halo('pol', [pol], { r: 14 });
        await S.say('Over a night, the Dipper swings around Polaris like the hand of a giant clock, turning counterclockwise once a day.');
        await S.timeLapse(23.93, 14);
        S.cards([{ icon: '🌀', title: 'Never sets north of about 41°N', text: 'From there it circles the pole all night, all year' }, { icon: '🍂', title: 'Spring up, fall down', text: 'High on spring evenings, low on autumn evenings' }]);
        await S.say('From the northern United States, Canada and Europe, it never sets. Farther south, the bottom of its circle dips below the horizon.');
        await S.say('Skywatchers remember the seasons with a rhyme: spring up and fall down. On spring evenings the Dipper rides high above the pole, and on autumn evenings it skims along the northern horizon.');
        S.resetTime();
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Which two stars point to the North Star?', options: ['Mizar and Alcor', 'Merak and Dubhe', 'Alioth and Megrez'], answer: 1, explain: 'The Pointers, Merak and Dubhe, are at the end of the bowl.' },
          { q: 'The Big Dipper is part of which constellation?', options: ['Ursa Minor', 'Draco', 'Ursa Major'], answer: 2, explain: 'It is the back and tail of Ursa Major, the Great Bear.' },
          { q: 'Follow the arc of the handle and you reach…', options: ['Arcturus', 'Vega', 'Sirius'], answer: 0, explain: 'Arc to Arcturus, then speed on to Spica.' },
          { q: 'How many stars are in the Mizar and Alcor system?', options: ['Two', 'Four', 'Six'], answer: 2, explain: 'Mizar is four stars, and Alcor is two.' },
        ]);
      },
    },
  ],
};
