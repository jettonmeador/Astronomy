// "Orion" observatory show. Narration lines are static literals (recorded at build time).
import { conSegs } from './common.js';

function hunter(S) {
  const n = ['Betelgeuse', 'Bellatrix', 'Alnitak', 'Alnilam', 'Mintaka', 'Saiph', 'Rigel'];
  const s = Object.fromEntries(n.map((k) => [k, S.star(k)])); s.Meissa = S.star('Meissa');
  const segs = [[s.Meissa, s.Betelgeuse], [s.Meissa, s.Bellatrix], [s.Betelgeuse, s.Alnitak], [s.Bellatrix, s.Mintaka], [s.Alnitak, s.Alnilam], [s.Alnilam, s.Mintaka], [s.Alnitak, s.Saiph], [s.Mintaka, s.Rigel]];
  return { s, segs, list: n.map((k) => s[k]) };
}

export default {
  id: 'orion', title: 'Orion', subtitle: 'The Hunter of the winter sky', icon: '🏹', mood: 'wonder', minutes: 9,
  related: ['cOri', 'Betelgeuse', 'Rigel', 'Bellatrix', 'Saiph', 'Alnitak', 'Alnilam', 'Mintaka', 'M42'],
  outro: 'On winter evenings, look for three stars in a row. That’s Orion’s Belt, and the Hunter is all around it.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Alnilam'), { name: { value: 'Orion' } }),
  chapters: [
    {
      title: 'The Hunter',
      async run(S) {
        const O = hunter(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Orion', 'The Hunter of the winter sky', 'SkyLens Observatory presents'), S.fly({ to: O.list, fov: 50, sec: 5 })]);
        await S.sayWhile('Meet Orion, the Hunter, maybe the most spectacular constellation in the whole sky. On winter evenings he strides across the south, easy to spot even from a bright city.', S.lines('o', O.segs, { dur: 4 }));
        await S.sayWhile('Look for his shoulders, his knees, and in the middle, three stars in a perfect row. That is Orion’s Belt.', S.labels('n', O.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.6 }));
        S.cards([{ icon: '🌍', title: 'Seen from everywhere', text: 'Orion sits on the celestial equator' }, { icon: '🙃', title: 'Upside down down under', text: 'In Australia the belt and sword form “the Saucepan”' }]);
        await S.say('Orion sits right on the celestial equator, so everyone on Earth can see him. From Australia he appears upside down, and people there call the belt and sword the Saucepan.');
      },
    },
    {
      title: 'Hunter and Scorpion',
      async run(S) {
        const O = hunter(S);
        await S.fly({ to: S.con('Ori'), fov: 70, sec: 3 });
        S.lines('o', O.segs, { dur: 0.6 });
        await S.sayWhile('The Greeks saw a giant hunter, raising a club and holding up a shield.', S.lines('full', conSegs(S, 'Ori'), { color: '#6fd3ff', width: 2, dur: 4 }));
        S.cards([{ icon: '🦂', title: 'Never together', text: 'Orion sets in the west as Scorpius rises in the east' }, { icon: '✋', title: 'Lakota: The Hand', text: 'The belt is the wrist of a giant hand' }]);
        await S.say('One story says Orion boasted he could defeat any creature on Earth. A small scorpion stung him, and the gods placed the two on opposite sides of the sky. To this day, Orion sets in the west just as the Scorpion rises in the east, so they are never seen together.');
        await S.say('Other cultures saw other shapes. For the Lakota people, the belt is the wrist of a giant hand, part of a story about the cost of selfishness. In ancient Egypt, these stars were linked to Osiris, god of the afterlife.');
      },
    },
    {
      title: 'Betelgeuse',
      async run(S) {
        const O = hunter(S); const b = O.s.Betelgeuse;
        S.lines('o', O.segs, { dur: 0.5 });
        await S.fly({ to: b, fov: 20, sec: 3.5 });
        S.halo('b', [b], { color: '#ff8a5c', r: 24 }); S.labels('bl', [{ at: b, text: 'Betelgeuse', sub: 'red supergiant' }], { color: '#ffb08a', size: 17 });
        S.cards([{ icon: '🔴', title: 'Surface ~3,500 K', text: 'Cool for a star, so it glows red' }, { icon: '🪐', title: 'Giant', text: 'At the Sun’s place it would swallow Mars’s orbit' }, { icon: '📉', title: 'The Great Dimming', text: 'Faded dramatically in 2019–2020' }]);
        await S.say('Orion’s right shoulder is Betelgeuse, a red supergiant about five hundred light years away. Its orange red glow tells you its surface is relatively cool, for a star.');
        await S.say('Betelgeuse is enormous. If it replaced our Sun, its surface would reach past the orbit of Mars and into the asteroid belt.');
        await S.say('In late 2019, Betelgeuse dimmed so much that people noticed with their own eyes. Astronomers found it had puffed out a huge cloud of dust that briefly blocked its light.');
        await S.say('Betelgeuse is near the end of its life. Sometime in the next hundred thousand years it will explode as a supernova, shining as bright as the half Moon and casting shadows at night. Don’t worry: it’s far too distant to harm us.');
      },
    },
    {
      title: 'Rigel',
      async run(S) {
        const O = hunter(S); const r = O.s.Rigel, b = O.s.Betelgeuse;
        S.lines('o', O.segs, { dur: 0.5 });
        await S.fly({ to: r, fov: 20, sec: 3 });
        S.halo('r', [r], { color: '#9fd0ff', r: 24 }); S.labels('rl', [{ at: r, text: 'Rigel', sub: 'blue supergiant' }], { color: '#bfe0ff', size: 17 });
        S.cards([{ icon: '🔵', title: 'Surface ~12,000 K', text: 'The Sun is ~5,800 K' }, { icon: '💡', title: 'Tens of thousands of Suns', text: 'In light output' }]);
        await S.say('Diagonally across the Hunter is Rigel, his left knee. Rigel is a blue supergiant, more than twice as hot on the surface as our Sun and pouring out tens of thousands of times more light.');
        await S.fly({ to: [r, b], fov: 45, sec: 3 });
        S.halo('b', [b], { color: '#ff8a5c', r: 18 });
        await S.say('Compare the two. Red Betelgeuse and blue Rigel show you a star’s color is a thermometer. Red means cooler, blue means hotter. Look for the difference yourself tonight.');
      },
    },
    {
      title: 'Signposts in the Belt',
      async run(S) {
        const O = hunter(S); const sir = S.star('Sirius'), ald = S.star('Aldebaran');
        S.lines('o', O.segs, { dur: 0.5 });
        await S.fly({ to: [O.s.Alnilam, sir], fov: 75, sec: 3 });
        S.halo('belt', [O.s.Alnitak, O.s.Alnilam, O.s.Mintaka], { color: '#7cffc4', r: 14 });
        await S.say('Orion’s Belt is a signpost to the stars around it. Follow the belt down and to the left, about eight times its length.');
        await S.arrow('toS', [O.s.Mintaka, O.s.Alnitak, sir], { dur: 3 });
        const hit = await S.askTap({ prompt: 'Follow the arrow and tap the brightest star', answer: sir, radius: 55, hint: 'Keep going past the end of the arrow.' });
        S.halo('s', [sir], { color: '#cfe6ff', r: 22 }); S.labels('sl', [{ at: sir, text: 'Sirius', sub: 'the Dog Star' }], { size: 17 });
        if (hit) await S.say('You found Sirius, the brightest star in the night sky.'); else await S.say('Here it is: Sirius, the brightest star in the night sky.');
        S.cards([{ icon: '🐕', title: 'Sirius: 8.6 light-years', text: 'One of our closest neighbors' }, { icon: '⚪', title: 'A hidden partner', text: 'Sirius B, a white dwarf' }]);
        await S.say('Sirius is only eight point six light years away, one of the Sun’s nearest neighbors. It is the nose of Orion’s faithful hunting dog, Canis Major.');
        await S.fly({ to: [O.s.Alnilam, ald], fov: 75, sec: 3 });
        await S.sayWhile('Now follow the belt the other way, up and to the right, and you reach Aldebaran, the orange eye of Taurus the Bull, the beast Orion is facing.', S.arrow('toA', [O.s.Alnitak, O.s.Mintaka, ald], { color: '#ffb36b', dur: 3 }));
        S.labels('al', [{ at: ald, text: 'Aldebaran', sub: 'eye of the Bull' }], { color: '#ffcf8a' });
      },
    },
    {
      title: 'The Orion Nebula',
      async run(S) {
        const O = hunter(S); const m42 = S.dso('M42');
        S.lines('o', O.segs, { dur: 0.5 });
        await S.fly({ to: [O.s.Alnilam, O.s.Saiph], fov: 30, sec: 3 });
        await S.say('Hanging below the belt is Orion’s sword, a short line of fainter stars. The middle one isn’t a star at all.');
        const hit = await S.askTap({ prompt: 'Tap the fuzzy “star” in Orion’s sword', answer: m42, radius: 45, hint: 'Look just below the belt, in the middle of the sword.' });
        await S.fly({ to: m42, fov: 6, sec: 3 });
        S.halo('m', [m42], { color: '#9fffe0', r: 34 }); S.labels('ml', [{ at: m42, text: 'Orion Nebula', sub: 'a star nursery' }], { color: '#9fffe0', size: 17 });
        if (hit) await S.say('That’s it! You found the Orion Nebula.'); else await S.say('Here it is: the Orion Nebula.');
        S.cards([{ icon: '☁️', title: '~1,300 light-years', text: 'About 24 light-years across' }, { icon: '👶', title: 'A star nursery', text: 'Thousands of newborn stars' }, { icon: '🔭', title: 'The Trapezium', text: 'Four young stars light it up' }]);
        await S.say('It is a vast cloud of gas and dust about thirteen hundred light years away, where new stars are being born right now. It’s the closest big star nursery to Earth.');
        await S.say('At its heart, four young stars called the Trapezium light up the whole cloud. The Hubble telescope found disks of dust around many of the newborn stars here: solar systems in the making.');
        await S.say('With just binoculars, it looks like a glowing mist. It is one of the most beautiful sights in the sky.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const O = hunter(S);
        S.lines('o', O.segs, { dur: 0.5 });
        await S.fly({ to: O.list, fov: 50, sec: 2 });
        await S.say('Orion’s stars look like they belong together. But in three dimensions, the Hunter falls apart. Let’s fly out and see.');
        S.dim(1, 1.5);
        const st = await S.stage('space', { stars: O.list, segs: O.segs.filter(([a, b]) => O.list.includes(a) && O.list.includes(b)) });
        S.remove('o');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 1.6, fov: 50 });
        S.cards([{ icon: '📏', title: 'Bellatrix: ~250 ly', text: 'The closest of the bright seven' }, { icon: '🌌', title: 'Alnilam: ~2,000 ly', text: 'The middle of the belt is the farthest' }]);
        await S.say('Bellatrix is the nearest, about two hundred fifty light years away. Rigel and the belt stars are several times farther. And Alnilam, the middle star of the belt, may be two thousand light years away.');
        await S.sayWhile('From any other star system, Orion would look like a random scatter of stars. The Hunter only exists from right here, on Earth.', st.orbit(140, 8));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Why does Betelgeuse look red?', options: ['It is cooler than other stars', 'It is moving away fast', 'It is covered in iron'], answer: 0, explain: 'Cooler stars glow red; hotter stars like Rigel glow blue.' },
          { q: 'Follow Orion’s Belt down and to the left. You reach…', options: ['Polaris', 'Sirius', 'Vega'], answer: 1, explain: 'Sirius, the brightest star in the night sky.' },
          { q: 'What is the Orion Nebula?', options: ['A dying star', 'A galaxy', 'A cloud where stars are born'], answer: 2, explain: 'It is the closest big star nursery to Earth.' },
          { q: 'Which creature is Orion never seen with in the sky?', options: ['The Bull', 'The Scorpion', 'The Dog'], answer: 1, explain: 'Orion sets as Scorpius rises.' },
        ]);
      },
    },
  ],
};
