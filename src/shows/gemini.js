// "Gemini" observatory show.
import { conSegs } from './common.js';

const NAMES = ['Castor', 'Pollux', 'Alhena', 'Wasat', 'Mebsuta', 'Tejat', 'Propus'];
function twins(S) { const s = Object.fromEntries(NAMES.map((n) => [n, S.star(n)])); return { s, list: NAMES.map((n) => s[n]), segs: conSegs(S, 'Gem') }; }

export default {
  id: 'gemini', title: 'Gemini', subtitle: 'The Twins', icon: '♊', mood: 'wonder', minutes: 7,
  related: ['cGem', 'Castor', 'Pollux', 'Alhena', 'Wasat', 'Mebsuta', 'Tejat', 'Propus', 'M35'],
  outro: 'On winter and spring evenings, look up and to the left of Orion for two bright stars side by side. Those are the Twins.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Pollux'), { name: { value: 'Gemini' } }),
  chapters: [
    {
      title: 'The Twins',
      async run(S) {
        const C = twins(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Gemini', 'The Twins', 'SkyLens Observatory presents'), S.fly({ to: C.list, fov: 50, sec: 5 })]);
        await S.sayWhile('Meet Gemini, the Twins. Two long lines of stars make two figures standing side by side, holding hands, with their heads marked by two bright stars.', S.lines('c', C.segs, { dur: 4 }));
        S.labels('n', [C.s.Castor, C.s.Pollux].map((o) => ({ at: o, text: o.proper })), { size: 17 });
        S.cards([{ icon: '👬', title: 'Castor and Pollux', text: 'Twin brothers of Greek myth' }, { icon: '⛵', title: 'Protectors of sailors', text: 'Linked to St. Elmo’s fire' }, { icon: '🚀', title: 'Project Gemini', text: 'NASA’s two-person spacecraft, 1965–66' }]);
        await S.say('In Greek myth, Castor and Pollux were twin brothers who sailed with Jason and the Argonauts. Pollux was immortal and Castor was not. When Castor died, Pollux begged to share his immortality, so Zeus placed them together in the sky.');
        await S.say('Sailors prayed to the twins for safe voyages, and the glowing electrical sparks sometimes seen on ships’ masts in storms were taken as a sign of their protection. In the 1960s NASA named its two person spacecraft Gemini, after the Twins.');
      },
    },
    {
      title: 'Not So Identical',
      async run(S) {
        const C = twins(S); const c = C.s.Castor, p = C.s.Pollux;
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: [c, p], fov: 22, sec: 3 });
        await S.say('The twin stars are not identical. One is brighter, and slightly orange.');
        const hit = await S.askTap({ prompt: 'Tap the brighter, orange twin', answer: p, radius: 45, hint: 'Compare the two heads: one is a little brighter and warmer in color.' });
        S.halo('p', [p], { color: '#ffcf8a', r: 22 }); S.halo('cc', [c], { color: '#cfe6ff', r: 22 });
        S.labels('pl', [{ at: p, text: 'Pollux', sub: 'orange giant, 34 ly' }, { at: c, text: 'Castor', sub: 'six stars in one, 51 ly' }], { size: 16 });
        if (hit) await S.say('Right, that is Pollux.'); else await S.say('This one is Pollux.');
        S.cards([{ icon: '🟠', title: 'Pollux', text: 'Orange giant with a planet, found 2006' }, { icon: '✨', title: 'Castor', text: 'Three pairs: six stars orbiting together' }]);
        await S.say('Pollux is an orange giant star thirty four light years away, and astronomers have found a giant planet orbiting it, more massive than Jupiter.');
        await S.say('Castor looks like a single star, but it is actually six stars. A telescope splits it into two, each of those is a tight pair, and a faint third pair circles them all. Six suns, dancing together.');
      },
    },
    {
      title: 'Planets Found in Gemini',
      async run(S) {
        const C = twins(S); const w = C.s.Wasat, t = C.s.Tejat;
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 45, sec: 3 });
        S.halo('w', [w], { color: '#c9a7ff', r: 20 }); S.halo('t', [t], { color: '#9ff0f0', r: 20 });
        S.labels('wl', [{ at: w, text: 'Wasat', sub: 'Pluto found nearby, 1930' }, { at: t, text: 'Tejat', sub: 'Uranus found nearby, 1781' }], { size: 15 });
        S.cards([{ icon: '🩵', title: 'Uranus, March 1781', text: 'William Herschel, near Gemini’s feet' }, { icon: '🪐', title: 'Pluto, February 1930', text: 'Clyde Tombaugh, near Wasat' }]);
        await S.say('Gemini has a special place in the history of discovery. In 1781, William Herschel was sweeping the sky near the Twins’ feet when he found Uranus, the first new planet in recorded history.');
        await S.say('And in 1930, a young astronomer named Clyde Tombaugh, comparing photographs of the sky near the star Wasat, spotted a tiny dot that moved. It was Pluto.');
      },
    },
    {
      title: 'The Geminids',
      async run(S) {
        const C = twins(S); const m35 = S.dso('M35');
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: [C.s.Castor, C.s.Pollux], fov: 60, sec: 3 });
        S.cards([{ icon: '🌠', title: 'Geminids: peak Dec 13–14', text: 'Up to 120 meteors an hour' }, { icon: '🪨', title: 'From an asteroid', text: '3200 Phaethon, not a comet' }, { icon: '🎨', title: 'Slow and colorful', text: 'Often yellow, white or green' }]);
        await S.say('Every December, Gemini hosts the best meteor shower of the year, the Geminids. On a dark night near its peak, you can see more than a hundred meteors an hour streaking away from near Castor.');
        await S.say('Most meteor showers come from the dust of comets. The Geminids are unusual: they come from a rocky asteroid named Phaethon, which sheds grit as it swings close to the Sun.');
        await S.fly({ to: [C.s.Propus, m35], fov: 12, sec: 3 });
        S.halo('m', [m35], { color: '#9fffe0', r: 20 }); S.labels('ml', [{ at: m35, text: 'M35', sub: 'star cluster' }], { color: '#9fffe0' });
        await S.say('Near the feet of Castor is M35, a cluster of hundreds of stars about twenty eight hundred light years away. In binoculars it looks like a fuzzy patch, and a telescope turns it into a field of jewels.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const C = twins(S);
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 50, sec: 2 });
        await S.say('Twins should stand side by side. Let’s fly out and check.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars: C.list, segs: C.segs.filter(([a, b]) => C.list.includes(a) && C.list.includes(b)) });
        S.remove('c');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 1.6, fov: 50 });
        S.cards([{ icon: '🟠', title: 'Pollux: 34 ly', text: 'The nearer twin' }, { icon: '⚪', title: 'Castor: 51 ly', text: 'Half again as far' }, { icon: '📏', title: 'The feet: 100 to 850 ly', text: 'Far behind the heads' }]);
        await S.sayWhile('The twin heads are fairly close to us, Pollux at thirty four light years and Castor at fifty one. But the stars at their feet lie hundreds of light years behind. The Twins are not standing up at all; they are stretched out away from us.', st.orbit(140, 9));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What are the names of the Twins?', options: ['Romulus and Remus', 'Castor and Pollux', 'Apollo and Artemis'], answer: 1, explain: 'Twin brothers of Greek myth.' },
          { q: 'How many stars make up Castor?', options: ['One', 'Two', 'Six'], answer: 2, explain: 'Three pairs, all orbiting together.' },
          { q: 'Which world was found near the star Wasat in 1930?', options: ['Pluto', 'Neptune', 'Ceres'], answer: 0, explain: 'By Clyde Tombaugh.' },
          { q: 'What makes the Geminid meteors?', options: ['A comet', 'An asteroid named Phaethon', 'Space junk'], answer: 1, explain: 'Rocky grit from 3200 Phaethon.' },
        ]);
      },
    },
  ],
};
