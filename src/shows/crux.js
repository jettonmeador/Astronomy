// "The Southern Cross" observatory show: Crux and Centaurus.
import { conSegs } from './common.js';
import { D2R } from '../util.js';

const radec = (ra, dec) => { const r = ra * D2R, d = dec * D2R; return [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)]; };
const COALSACK = radec(191.25, -62.5), JEWEL = radec(193.4, -60.36), OMEGA = radec(201.7, -47.48), PROXIMA = radec(217.43, -62.68);

function cross(S) {
  const s = Object.fromEntries(['Acrux', 'Mimosa', 'Gacrux', 'Imai', 'Rigil Kentaurus', 'Hadar'].map((n) => [n, S.star(n)]));
  return { s, list: [s.Acrux, s.Mimosa, s.Gacrux, s.Imai], segs: [[s.Gacrux, s.Acrux], [s.Mimosa, s.Imai]], pointers: [s['Rigil Kentaurus'], s.Hadar] };
}

export default {
  id: 'crux', title: 'The Southern Cross', subtitle: 'Crux, the Pointers and our nearest star', icon: '✝️', mood: 'wonder', minutes: 8,
  related: ['cCru', 'cCen', 'Acrux', 'Mimosa', 'Gacrux', 'Imai', 'Rigil Kentaurus', 'Hadar', 'Toliman', 'Menkent'],
  outro: 'From the Southern Hemisphere, find the Cross and its two Pointers. From the north, it is a reason to travel south one day.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Acrux'), { name: { value: 'the Southern Cross' } }),
  chapters: [
    {
      title: 'The Southern Cross',
      async run(S) {
        const C = cross(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('The Southern Cross', 'Crux, the Pointers and our nearest star', 'SkyLens Observatory presents'), S.fly({ to: [...C.list, ...C.pointers], fov: 45, sec: 5 })]);
        await S.sayWhile('Meet Crux, the Southern Cross, the smallest of all eighty eight constellations, and one of the most famous. Four bright stars make a little cross, the great signpost of the southern sky.', S.lines('c', C.segs, { color: '#ffd166', dur: 4 }));
        S.labels('n', C.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.4 });
        S.cards([{ icon: '🏳️', title: 'On five national flags', text: 'Australia, New Zealand, Brazil, Papua New Guinea, Samoa' }, { icon: '🌎', title: 'Best from the south', text: 'Visible south of about 25° north' }, { icon: '📏', title: 'The smallest constellation', text: 'Of all 88' }]);
        await S.say('The Southern Cross appears on the flags of Australia, New Zealand, Brazil, Papua New Guinea and Samoa. It is so far south that from most of the United States and Europe it never rises at all.');
        await S.say('Ancient Greeks in the Mediterranean could see it low on the horizon. But Earth’s slow wobble carried it out of their sky, and it was rediscovered by European sailors in the fifteen hundreds.');
      },
    },
    {
      title: 'Finding South',
      async run(S) {
        const C = cross(S);
        S.lines('c', C.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [C.s.Gacrux, C.s.Acrux], fov: 70, sec: 3 });
        S.cards([{ icon: '🧭', title: 'No south pole star', text: 'The south celestial pole has no bright star' }, { icon: '📐', title: 'Four and a half lengths', text: 'Extend the long bar of the cross' }]);
        await S.say('There is no bright south pole star, so southern navigators use the Cross. Extend the long bar of the cross, from Gacrux through Acrux, about four and a half times its length.');
        await S.arrow('pole', [C.s.Gacrux, C.s.Acrux], { dur: 3 });
        await S.say('That brings you near the south celestial pole. Drop straight down to the horizon, and you are facing due south.');
        await S.fly({ to: [...C.list, ...C.pointers], fov: 45, sec: 3 });
        S.halo('pt', C.pointers, { color: '#ffd166', r: 18 }); S.labels('ptl', [{ at: C.s['Rigil Kentaurus'], text: 'Alpha Centauri' }, { at: C.s.Hadar, text: 'Hadar' }], { color: '#ffe7b0', size: 15 });
        await S.say('Two brilliant stars beside the Cross are called the Pointers. They point to it, which helps you tell the real Southern Cross from the False Cross, a larger and dimmer look alike nearby.');
      },
    },
    {
      title: 'Our Nearest Neighbor',
      async run(S) {
        const C = cross(S); const a = C.s['Rigil Kentaurus'];
        await S.fly({ to: a, fov: 14, sec: 3 });
        S.halo('a', [a], { color: '#fff1b8', r: 26 }); S.halo('px', [PROXIMA], { color: '#ff7b54', r: 16 });
        S.labels('al', [{ at: a, text: 'Alpha Centauri A & B', sub: '4.37 light-years' }, { at: PROXIMA, text: 'Proxima Centauri', sub: '4.24 light-years' }], { size: 15 });
        S.cards([{ icon: '🏠', title: 'The nearest stars to the Sun', text: 'A triple system' }, { icon: '🔴', title: 'Proxima Centauri', text: 'A tiny red dwarf, too faint to see' }, { icon: '🪐', title: 'Proxima b, 2016', text: 'A planet in the habitable zone' }]);
        await S.say('The brighter Pointer is Alpha Centauri, the closest star system to the Sun, just over four light years away. To your eyes it is one star, the third brightest in the sky, but a telescope shows two Sun like stars orbiting each other.');
        await S.say('A third member, Proxima Centauri, is a small red dwarf, the single nearest star to us, but far too faint to see without a telescope. In 2016 astronomers found a planet orbiting it, at a distance where liquid water might be possible.');
        await S.say('Even so, it is unimaginably far. Our fastest spacecraft would need thousands of years to get there.');
      },
    },
    {
      title: 'The Coalsack and the Jewel Box',
      async run(S) {
        const C = cross(S);
        S.lines('c', C.segs, { color: '#ffd166', dur: 0.5 });
        await S.fly({ to: [C.s.Acrux, C.s.Mimosa, COALSACK], fov: 20, sec: 3 });
        S.halo('cs', [COALSACK], { color: '#9fd0ff', r: 40, pulse: false }); S.labels('csl', [{ at: COALSACK, text: 'The Coalsack', sub: 'a dark cloud of dust' }], { color: '#bfe0ff', size: 16 });
        S.cards([{ icon: '⚫', title: 'The Coalsack', text: 'A dust cloud ~600 light-years away' }, { icon: '🦤', title: 'The Emu in the Sky', text: 'Its head, in Aboriginal astronomy' }, { icon: '💎', title: 'The Jewel Box', text: 'A cluster of colorful stars' }]);
        await S.say('Next to the Cross is a dark patch where the Milky Way seems to have a hole. It is the Coalsack, a cloud of dust about six hundred light years away, blocking the light of the stars behind it.');
        await S.say('Aboriginal Australians see the dark clouds of the Milky Way as a giant emu, stretching across the sky, with the Coalsack as its head. It is one of the oldest star stories on Earth.');
        S.halo('jb', [JEWEL], { color: '#9fffe0', r: 16 }); S.labels('jbl', [{ at: JEWEL, text: 'Jewel Box', sub: 'star cluster' }], { color: '#9fffe0', size: 14 });
        await S.say('Right beside Mimosa is the Jewel Box, a little cluster of blue white stars with one bright orange gem in the middle. The astronomer John Herschel called it a casket of variously colored precious stones.');
      },
    },
    {
      title: 'Omega Centauri',
      async run(S) {
        const C = cross(S);
        await S.fly({ to: [C.s.Hadar, OMEGA], fov: 40, sec: 3 });
        await S.say('Now look up from the Pointers. There’s a fuzzy star here that Ptolemy cataloged as a star nearly two thousand years ago.');
        const hit = await S.askTap({ prompt: 'Tap the fuzzy “star” above the Pointers', answer: OMEGA, radius: 55, hint: 'A misty spot in Centaurus, above Hadar.' });
        await S.fly({ to: OMEGA, fov: 5, sec: 3 });
        S.halo('om', [OMEGA], { color: '#9fffe0', r: 30 }); S.labels('oml', [{ at: OMEGA, text: 'Omega Centauri', sub: 'about 10 million stars' }], { color: '#9fffe0', size: 16 });
        if (hit) await S.say('You found Omega Centauri.'); else await S.say('Here it is: Omega Centauri.');
        S.cards([{ icon: '🌐', title: 'About 10 million stars', text: 'The biggest globular cluster of our galaxy' }, { icon: '📏', title: '~17,000 light-years', text: '150 light-years across' }, { icon: '🕳️', title: 'A hidden black hole', text: 'Evidence found in 2024' }]);
        await S.say('It is no star. Omega Centauri is the largest globular cluster in our galaxy, a ball of about ten million stars. It may be the leftover core of a small galaxy that the Milky Way swallowed long ago.');
        await S.say('In 2024, astronomers found stars racing around its center so fast that something unseen must be holding them: a black hole of at least eight thousand Suns.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Which is the smallest of the 88 constellations?', options: ['Crux', 'Lyra', 'Ursa Minor'], answer: 0, explain: 'The Southern Cross.' },
          { q: 'What is the nearest star system to the Sun?', options: ['Sirius', 'Alpha Centauri', 'Vega'], answer: 1, explain: 'Just over four light-years away.' },
          { q: 'What is the Coalsack?', options: ['A black hole', 'A dark cloud of dust', 'An empty hole in space'], answer: 1, explain: 'It blocks the stars behind it.' },
          { q: 'How do the Pointers help?', options: ['They show the real Southern Cross', 'They point north', 'They mark the Moon’s path'], answer: 0, explain: 'And not the dimmer False Cross.' },
        ]);
      },
    },
  ],
};
