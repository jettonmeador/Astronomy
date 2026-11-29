// "Canis Major" observatory show.
import { conSegs } from './common.js';

const NAMES = ['Sirius', 'Mirzam', 'Adhara', 'Wezen', 'Aludra', 'Furud'];
function dog(S) { const s = Object.fromEntries(NAMES.map((n) => [n, S.star(n)])); return { s, list: NAMES.map((n) => s[n]), segs: conSegs(S, 'CMa') }; }

export default {
  id: 'canismajor', title: 'Canis Major', subtitle: 'The Great Dog and Sirius', icon: '🐕', mood: 'wonder', minutes: 7,
  related: ['cCMa', 'Sirius', 'Mirzam', 'Adhara', 'Wezen', 'Aludra', 'Furud', 'M41'],
  outro: 'On winter evenings, follow Orion’s Belt down and to the left. The dazzling star you reach is Sirius, the Dog Star.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Sirius'), { name: { value: 'Canis Major' } }),
  chapters: [
    {
      title: 'The Great Dog',
      async run(S) {
        const C = dog(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Canis Major', 'The Great Dog and Sirius', 'SkyLens Observatory presents'), S.fly({ to: C.list, fov: 50, sec: 5 })]);
        await S.sayWhile('Meet Canis Major, the Great Dog, faithful companion of Orion the hunter. It trots at Orion’s heels across the winter sky.', S.lines('c', C.segs, { dur: 4 }));
        S.labels('n', C.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.4 });
        S.cards([{ icon: '🏹', title: 'Orion’s hunting dog', text: 'Chasing Lepus the Hare' }, { icon: '❄️', title: 'A winter constellation', text: 'Low in the south from the north' }]);
        await S.say('At its nose, or perhaps its collar, blazes Sirius, the brightest star in the night sky. Only the Moon and a few planets outshine it.');
        await S.say('Some say the dog is chasing Lepus, the Hare, crouching at Orion’s feet. Others tell of Laelaps, a dog so fast that no prey could ever escape it.');
      },
    },
    {
      title: 'Sirius, the Dog Star',
      async run(S) {
        const C = dog(S); const s = C.s.Sirius;
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: s, fov: 18, sec: 3 });
        S.halo('s', [s], { color: '#cfe6ff', r: 28 }); S.labels('sl', [{ at: s, text: 'Sirius', sub: 'the Dog Star' }], { size: 17 });
        S.cards([{ icon: '📏', title: '8.6 light-years', text: 'One of our nearest neighbors' }, { icon: '💡', title: '25× the Sun’s light', text: 'Twice its mass' }, { icon: '🌈', title: 'Flashes of color', text: 'When low, it twinkles in rainbow hues' }]);
        await S.say('Sirius is brilliant for two reasons. It really is a powerful star, about twenty five times brighter than the Sun, and it is very close, only eight point six light years away.');
        await S.say('When Sirius is low on the horizon, our turbulent air makes it twinkle wildly, flashing red, green and blue. It is often reported as a UFO.');
        S.cards([{ icon: '🌊', title: 'Sothis in Egypt', text: 'Its dawn rising foretold the Nile flood' }, { icon: '🥵', title: '“Dog days” of summer', text: 'When Sirius rose with the Sun' }]);
        await S.say('In ancient Egypt, Sirius was called Sothis. When it first reappeared in the dawn sky each summer, it signaled that the Nile was about to flood and bring life to the fields, and it marked the start of the Egyptian new year.');
        await S.say('The Greeks and Romans blamed the hot, sultry days of late summer on Sirius rising with the Sun. We still call them the dog days of summer.');
      },
    },
    {
      title: 'The Pup',
      async run(S) {
        const C = dog(S); const s = C.s.Sirius;
        await S.fly({ to: s, fov: 6, sec: 3 });
        S.halo('s', [s], { color: '#cfe6ff', r: 30 });
        S.labels('pl', [{ at: s, text: 'Sirius A and B', sub: 'a star and a white dwarf' }], { size: 16 });
        S.cards([{ icon: '🧮', title: 'Predicted in 1844', text: 'Bessel saw Sirius wobble' }, { icon: '🔭', title: 'Seen in 1862', text: 'By Alvan Graham Clark' }, { icon: '🥄', title: 'Incredibly dense', text: 'A teaspoon would weigh tonnes' }]);
        await S.say('In 1844, the astronomer Friedrich Bessel noticed that Sirius wobbles as it moves across the sky, as if an unseen partner were pulling on it.');
        await S.say('In 1862, a telescope maker named Alvan Graham Clark, testing a new lens, spotted it: a faint companion star, nicknamed the Pup.');
        await S.say('Sirius B turned out to be a white dwarf, the collapsed core of a dead star. It packs about the mass of our Sun into a ball the size of Earth. A teaspoon of it would weigh several tonnes. It was one of the first white dwarfs ever discovered.');
      },
    },
    {
      title: 'The Hidden Giants',
      async run(S) {
        const C = dog(S); const m41 = S.dso('M41');
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 45, sec: 3 });
        S.halo('g', [C.s.Wezen, C.s.Aludra, C.s.Adhara], { color: '#ffd166', r: 18 });
        S.cards([{ icon: '💡', title: 'Wezen: ~50,000 Suns', text: 'A yellow-white supergiant' }, { icon: '⏪', title: 'Adhara, long ago', text: 'Brightest star in our sky 4.7 million years ago' }]);
        await S.say('The rest of the Dog’s stars look modest next to Sirius, but they hide a surprise. Wezen and Aludra are supergiants, each shining with tens of thousands of Suns. They only look dim because they are about two hundred times farther away than Sirius.');
        await S.say('And Adhara, the Dog’s hind leg, was once the brightest star in our sky. About four and a half million years ago, as our early human ancestors walked in Africa, it passed just thirty four light years from the Sun and shone even brighter than Sirius does today.');
        await S.fly({ to: [C.s.Sirius, m41], fov: 16, sec: 3 });
        await S.say('Now look just below Sirius.');
        const hit = await S.askTap({ prompt: 'Tap the fuzzy cluster just below Sirius', answer: m41, radius: 50, hint: 'About four degrees south of Sirius, a few finger-widths.' });
        S.halo('m', [m41], { color: '#9fffe0', r: 22 }); S.labels('ml', [{ at: m41, text: 'M41', sub: 'star cluster' }], { color: '#9fffe0' });
        if (hit) await S.say('Nice: that is M41.'); else await S.say('Here it is: M41.');
        await S.say('M41 is a cluster of about a hundred stars, twenty three hundred light years away. Aristotle may have noted it back in 325 BC, making it one of the faintest objects recorded in ancient times.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const C = dog(S);
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 50, sec: 2 });
        await S.say('Let’s fly out and see the Dog in three dimensions.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars: C.list, segs: C.segs.filter(([a, b]) => C.list.includes(a) && C.list.includes(b)) });
        S.remove('c');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 1.6, fov: 50 });
        S.cards([{ icon: '🐕', title: 'Sirius: 8.6 ly', text: 'Right on our doorstep' }, { icon: '📏', title: 'Mirzam & Adhara: ~400–500 ly', text: 'Mid-distance' }, { icon: '🌌', title: 'Wezen & Aludra: 1,600–2,000 ly', text: 'Far, powerful giants' }]);
        await S.sayWhile('Sirius is practically next door, while the Dog’s body stretches back for two thousand light years. From the side, there is no dog at all: just one close, bright star and a scattering of distant giants.', st.orbit(140, 9));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What is the brightest star in the night sky?', options: ['Polaris', 'Sirius', 'Betelgeuse'], answer: 1, explain: 'Sirius, the Dog Star.' },
          { q: 'What is the Pup?', options: ['A white dwarf circling Sirius', 'A small constellation', 'A comet'], answer: 0, explain: 'Sirius B, the size of Earth.' },
          { q: 'In Egypt, the rising of Sirius announced…', options: ['Winter', 'The Nile flood', 'An eclipse'], answer: 1, explain: 'And the Egyptian new year.' },
          { q: 'Why do Wezen and Aludra look faint?', options: ['They are small', 'They are very far away', 'They are dying'], answer: 1, explain: 'They are supergiants far behind Sirius.' },
        ]);
      },
    },
  ],
};
