// "Scorpius" observatory show.
import { conSegs } from './common.js';

const NAMES = ['Antares', 'Acrab', 'Dschubba', 'Sargas', 'Shaula', 'Lesath'];
function scorp(S) { const s = Object.fromEntries(NAMES.map((n) => [n, S.star(n)])); return { s, list: NAMES.map((n) => s[n]), segs: conSegs(S, 'Sco') }; }

export default {
  id: 'scorpius', title: 'Scorpius', subtitle: 'The Scorpion and its red heart', icon: '🦂', mood: 'wonder', minutes: 8,
  related: ['cSco', 'Antares', 'Shaula', 'Sargas', 'Dschubba', 'Acrab', 'Lesath', 'M4', 'M6', 'M7'],
  outro: 'On summer evenings look low in the south for a red star with a curving tail of stars below it. That is the Scorpion.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Antares'), { name: { value: 'Scorpius' } }),
  chapters: [
    {
      title: 'The Scorpion',
      async run(S) {
        const C = scorp(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Scorpius', 'The Scorpion and its red heart', 'SkyLens Observatory presents'), S.fly({ to: C.list, fov: 55, sec: 5 })]);
        await S.sayWhile('Meet Scorpius, the Scorpion, one of the few constellations that truly looks like its name. A row of claws, a glowing red heart, and a long curving tail ending in a stinger.', S.lines('c', C.segs, { dur: 4 }));
        S.labels('n', C.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.4 });
        S.cards([{ icon: '☀️', title: 'A summer constellation', text: 'Low in the south from northern latitudes' }, { icon: '🏹', title: 'Orion’s enemy', text: 'They are never in the sky together' }]);
        await S.say('In Greek myth, this is the scorpion that stung Orion the hunter. The gods put them on opposite sides of the sky, so as Scorpius rises in the east, Orion sets in the west, still fleeing.');
        await S.say('In Polynesia, the same stars are the magic fishhook of the hero Maui, who used it to pull the islands of the Pacific up from the sea.');
      },
    },
    {
      title: 'Antares, Rival of Mars',
      async run(S) {
        const C = scorp(S); const a = C.s.Antares;
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 45, sec: 2 });
        await S.say('Every scorpion needs a heart. Can you find it?');
        const hit = await S.askTap({ prompt: 'Tap the red heart of the Scorpion', answer: a, radius: 50, hint: 'The brightest star, glowing orange-red.' });
        await S.fly({ to: a, fov: 18, sec: 3 });
        S.halo('a', [a], { color: '#ff7b54', r: 26 }); S.labels('al', [{ at: a, text: 'Antares', sub: 'red supergiant' }], { color: '#ffa98a', size: 17 });
        if (hit) await S.say('Yes! That is Antares, the heart of the Scorpion.'); else await S.say('Here it is: Antares, the heart of the Scorpion.');
        S.cards([{ icon: '🔴', title: '~550 light-years', text: 'A red supergiant' }, { icon: '🪐', title: '~700× the Sun’s width', text: 'It would swallow Mars’s orbit' }, { icon: '⚔️', title: '“Rival of Mars”', text: 'Anti-Ares, in Greek' }]);
        await S.say('Its name means rival of Mars, because its fiery color rivals the red planet. And Mars often passes nearby, since Antares sits close to the path of the planets.');
        await S.say('Antares is a red supergiant, around seven hundred times wider than the Sun. Put it where the Sun is, and its surface would reach past the orbit of Mars. One day, like Betelgeuse in Orion, it will explode as a supernova.');
      },
    },
    {
      title: 'Star Clusters',
      async run(S) {
        const C = scorp(S); const m4 = S.dso('M4'), m7 = S.dso('M7'), m6 = S.dso('M6');
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: [C.s.Antares, m4], fov: 12, sec: 3 });
        S.halo('m4', [m4], { color: '#9fffe0', r: 20 }); S.labels('m4l', [{ at: m4, text: 'M4', sub: 'globular cluster' }], { color: '#9fffe0' });
        S.cards([{ icon: '🌐', title: 'M4: ~7,200 light-years', text: 'Tens of thousands of stars' }, { icon: '👴', title: '~12 billion years old', text: 'Almost as old as the universe' }]);
        await S.say('Right next to Antares is a faint smudge called M4, a ball of tens of thousands of ancient stars. It is one of the nearest globular clusters to Earth, and its stars are about twelve billion years old, almost as old as the universe.');
        await S.fly({ to: [C.s.Shaula, m7], fov: 28, sec: 3 });
        await S.say('Now look past the Scorpion’s stinger, toward the Milky Way.');
        const hit = await S.askTap({ prompt: 'Tap the bright, misty cluster beyond the stinger', answer: m7, radius: 55, hint: 'Look just beyond the two stinger stars.' });
        S.halo('m7', [m7], { color: '#9fffe0', r: 26 }); S.labels('m7l', [{ at: m7, text: 'Ptolemy’s Cluster', sub: 'M7' }, { at: m6, text: 'Butterfly Cluster', sub: 'M6' }], { color: '#9fffe0' });
        if (hit) await S.say('That’s it: Ptolemy’s Cluster.'); else await S.say('Here it is: Ptolemy’s Cluster.');
        S.cards([{ icon: '📜', title: 'Recorded around 130 AD', text: 'By the astronomer Ptolemy' }, { icon: '🦋', title: 'The Butterfly Cluster', text: 'M6, its smaller neighbor' }]);
        await S.say('The Greek astronomer Ptolemy described this cluster nearly nineteen hundred years ago, one of the earliest deep sky objects ever recorded. Next to it is the Butterfly Cluster, whose stars really do form the shape of open wings. Both are beautiful in binoculars.');
      },
    },
    {
      title: 'Heart of the Galaxy',
      async run(S) {
        const C = scorp(S);
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: [C.s.Shaula, C.s.Antares], fov: 70, sec: 3 });
        S.cards([{ icon: '🌌', title: 'Galactic center: ~26,000 ly', text: 'Just beyond the stinger, in Sagittarius' }, { icon: '🕳️', title: 'Sagittarius A*', text: 'A black hole of 4 million Suns' }, { icon: '📷', title: 'First image: 2022', text: 'By the Event Horizon Telescope' }]);
        await S.say('Scorpius lies in one of the richest parts of the sky. When you look just past its stinger, you are looking toward the center of our Milky Way galaxy, about twenty six thousand light years away.');
        await S.say('There, hidden behind thick clouds of dust, is a black hole four million times the mass of the Sun, called Sagittarius A star. In 2022, astronomers released the first picture of it, made by linking radio telescopes across the whole Earth.');
        await S.say('From a dark site in summer, this region glows with the brightest part of the Milky Way. It is worth the trip to see it.');
      },
    },
    {
      title: 'The 3D Secret',
      async run(S) {
        const C = scorp(S);
        S.lines('c', C.segs, { dur: 0.5 });
        await S.fly({ to: C.list, fov: 50, sec: 2 });
        await S.say('Unlike many constellations, many of the Scorpion’s bright stars really are related. Let’s fly out and see.');
        S.dim(1, 1.5);
        const fam = [C.s.Antares, C.s.Acrab, C.s.Dschubba, C.s.Shaula, C.s.Lesath];
        const st = await S.stage('space', { stars: C.list, segs: C.segs.filter(([a, b]) => C.list.includes(a) && C.list.includes(b)), highlight: fam, familyLabel: 'Scorpius–Centaurus family: 400–600 ly' });
        S.remove('c');
        await Promise.all([st.showLabels(true), st.showSight(true)]);
        await st.orbit(75, 9, { dist: 1.6, fov: 50 });
        S.cards([{ icon: '👪', title: 'Scorpius–Centaurus', text: 'The nearest big family of young stars' }, { icon: '🍼', title: 'Born together', text: 'About 10 to 15 million years ago' }, { icon: '📏', title: 'Sargas: ~300 ly', text: 'A foreground star' }]);
        await S.say('Antares, the claws and the stinger belong to the Scorpius Centaurus association, a huge family of hot young stars born together in the last fifteen million years, between four and six hundred light years away.');
        await S.sayWhile('Supernovas from this family have exploded within the last few million years, and some of their debris has been found in seafloor rocks here on Earth.', st.orbit(140, 8));
        await st.orbit(0, 5, { dist: 1, fov: S.player.view.fov });
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What does the name Antares mean?', options: ['Heart of fire', 'Rival of Mars', 'King star'], answer: 1, explain: 'Its red color rivals the planet Mars.' },
          { q: 'Which hunter is Scorpius never seen with?', options: ['Orion', 'Perseus', 'Hercules'], answer: 0, explain: 'One sets as the other rises.' },
          { q: 'What lies beyond the Scorpion’s stinger?', options: ['The north pole of the sky', 'The center of our galaxy', 'The Andromeda Galaxy'], answer: 1, explain: 'About 26,000 light-years away.' },
          { q: 'What is M4?', options: ['A planet', 'A globular cluster of ancient stars', 'A supernova'], answer: 1, explain: 'Its stars are about 12 billion years old.' },
        ]);
      },
    },
  ],
};
