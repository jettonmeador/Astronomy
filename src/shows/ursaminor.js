// "The Little Dipper and Polaris" observatory show.
import { conSegs } from './common.js';

const NAMES = ['Polaris', 'Yildun', 'Kochab', 'Pherkad'];
function little(S) { const s = Object.fromEntries(NAMES.map((n) => [n, S.star(n)])); return { s, list: NAMES.map((n) => s[n]), segs: conSegs(S, 'UMi') }; }

export default {
  id: 'ursaminor', title: 'The Little Dipper', subtitle: 'Polaris and the turning sky', icon: '🧭', mood: 'wonder', minutes: 7,
  related: ['cUMi', 'Polaris', 'Kochab', 'Pherkad', 'Yildun'],
  outro: 'Face north and find Polaris. Its height above your horizon in degrees is your latitude on Earth.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Polaris'), { name: { value: 'the Little Dipper' } }),
  chapters: [
    {
      title: 'The Little Dipper',
      async run(S) {
        const C = little(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('The Little Dipper', 'Polaris and the turning sky', 'SkyLens Observatory presents'), S.fly({ to: C.list, fov: 45, sec: 5 })]);
        await S.sayWhile('Meet Ursa Minor, the Little Bear, better known as the Little Dipper. Seven stars make a small dipper, with its handle curving away from the bowl.', S.lines('c', C.segs, { dur: 4 }));
        S.labels('n', C.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.4 });
        S.cards([{ icon: '🌃', title: 'Needs dark skies', text: 'Only Polaris and the bowl’s end are bright' }, { icon: '🛡️', title: 'Guardians of the Pole', text: 'Kochab and Pherkad' }]);
        await S.say('From a city you may see only three of its stars: Polaris at the end of the handle, and Kochab and Pherkad at the end of the bowl, nicknamed the Guardians of the Pole, because they circle it all night like sentries.');
        await S.say('In Greek myth, the Little Bear is Arcas, son of the nymph Callisto, the Great Bear. Zeus placed mother and son together near the top of the sky.');
      },
    },
    {
      title: 'Polaris, the North Star',
      async run(S) {
        const C = little(S); const p = C.s.Polaris;
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: p, fov: 20, sec: 3 });
        S.halo('p', [p], { color: '#fff1b8', r: 26 }); S.labels('pl', [{ at: p, text: 'Polaris', sub: 'the North Star' }], { color: '#fff1b8', size: 17 });
        S.cards([{ icon: '📍', title: `Your latitude: ${Math.round(Math.abs(S.lat()))}°`, text: S.lat() >= 0 ? 'Polaris stands that many degrees up' : 'Polaris is below your horizon' }, { icon: '✨', title: 'Not the brightest star', text: 'About 48th brightest' }, { icon: '📏', title: '~430 light-years', text: 'A yellow supergiant' }]);
        await S.say('Here is Polaris, the North Star. Many people think it is the brightest star in the sky. It isn’t; it is only about forty eighth. What makes it special is where it sits: almost exactly above Earth’s north pole.');
        await S.say('That makes it a natural compass. Face Polaris and you face north. And its height above your horizon, in degrees, is equal to your latitude. Sailors have navigated by it for centuries.');
        await S.say('Polaris is a yellow supergiant about four hundred thirty light years away, a pulsing star that slowly brightens and dims, with two smaller companion stars.');
      },
    },
    {
      title: 'The Turning Sky',
      async run(S) {
        const C = little(S); const p = C.s.Polaris;
        S.lines('c', C.segs, { dur: 0.5 }); S.halo('p', [p], { color: '#fff1b8', r: 20 });
        await S.fly({ to: p, fov: 90, sec: 3 });
        S.cards([{ icon: '🌍', title: 'It’s Earth that turns', text: 'Once every 23 hours 56 minutes' }, { icon: '📷', title: 'Star trails', text: 'Long-exposure photos show circles' }]);
        await S.sayWhile('Watch what happens over twelve hours. Every star wheels around Polaris, while Polaris itself barely moves. Of course it is really Earth turning beneath the sky.', S.timeLapse(12, 14));
        await S.say('Long exposure photographs of the northern sky show the stars drawing circles, with Polaris near the center.');
        S.resetTime();
      },
    },
    {
      title: 'Pole Stars Change',
      async run(S) {
        const C = little(S); const v = S.star('Vega'), th = S.star('Thuban');
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: [C.s.Polaris, th, v], fov: 100, sec: 3 });
        S.halo('ps', [th, v, C.s.Kochab], { color: '#c9a7ff', r: 18 });
        S.labels('pl', [{ at: th, text: 'Thuban', sub: 'pole star of the pyramid builders' }, { at: v, text: 'Vega', sub: 'pole star around 13,700 AD' }, { at: C.s.Kochab, text: 'Kochab', sub: 'near the pole around 1000 BC' }], { color: '#e3d2ff' });
        S.cards([{ icon: '🌀', title: 'A 26,000-year wobble', text: 'Earth’s axis traces a slow circle' }, { icon: '🔺', title: 'Thuban, ~2700 BC', text: 'The pole star when the pyramids rose' }, { icon: '🎯', title: 'Closest in 2100', text: 'Polaris will be under half a degree away' }]);
        await S.say('Polaris has not always been the North Star. Earth’s axis wobbles like a slowing top, tracing a big circle every twenty six thousand years.');
        await S.say('When the Egyptians built the great pyramids, the pole star was Thuban, in the constellation Draco. Around a thousand BC, Kochab was the nearest bright star to the pole. Polaris will come closest around the year 2100, and in about twelve thousand years, brilliant Vega will take its turn.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const C = little(S);
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 45, sec: 2 });
        await S.say('Let’s fly out and see the Little Dipper in three dimensions.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars: C.list, segs: [] });
        S.remove('c');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 2.3, fov: 55 });
        S.cards([{ icon: '🟠', title: 'Kochab: ~130 ly', text: 'The nearest of these four' }, { icon: '⭐', title: 'Polaris: ~430 ly', text: 'A distant supergiant' }, { icon: '⚪', title: 'Pherkad: ~490 ly', text: 'The farthest' }]);
        await S.sayWhile('Kochab, the orange Guardian, is the closest. Polaris and its neighbor Pherkad are more than three times farther away. The little dipper shape is pure coincidence of our point of view.', st.orbit(140, 9));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Is Polaris the brightest star in the sky?', options: ['Yes', 'No, it is about 48th'], answer: 1, explain: 'It is special because of where it sits, not how bright it is.' },
          { q: 'Polaris’s height above your horizon equals…', options: ['Your longitude', 'Your latitude', 'The time of night'], answer: 1, explain: 'Handy for navigation.' },
          { q: 'Why do pole stars change over thousands of years?', options: ['Stars move fast', 'Earth’s axis slowly wobbles', 'The Sun pulls them'], answer: 1, explain: 'A wobble every 26,000 years.' },
          { q: 'Which star will be the pole star in about 12,000 years?', options: ['Vega', 'Sirius', 'Kochab'], answer: 0, explain: 'Brilliant Vega, in Lyra.' },
        ]);
      },
    },
  ],
};
