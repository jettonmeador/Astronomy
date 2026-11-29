// "Perseus" observatory show.
import { conSegs } from './common.js';
import { D2R } from '../util.js';

const radec = (ra, dec) => { const r = ra * D2R, d = dec * D2R; return [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)]; };
const H = radec(34.75, 57.13), CHI = radec(35.58, 57.14); // NGC 869 and NGC 884, the Double Cluster
const DC = radec(35.15, 57.14);

function hero(S) { const s = { Mirfak: S.star('Mirfak'), Algol: S.star('Algol') }; return { s, segs: conSegs(S, 'Per'), list: [s.Mirfak, s.Algol] }; }

export default {
  id: 'perseus', title: 'Perseus', subtitle: 'The Hero and the Demon Star', icon: '🗡️', mood: 'wonder', minutes: 7,
  related: ['cPer', 'Mirfak', 'Algol', 'M34'],
  outro: 'Watch Algol for a few nights. Every 2 days and 21 hours it fades for a few hours, as its dim companion passes in front.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Mirfak'), { name: { value: 'Perseus' } }),
  chapters: [
    {
      title: 'The Hero',
      async run(S) {
        const P = hero(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('Perseus', 'The Hero and the Demon Star', 'SkyLens Observatory presents'), S.fly({ to: S.con('Per'), fov: 50, sec: 5 })]);
        await S.sayWhile('Meet Perseus, the hero of one of the greatest Greek adventures. His stars stand in the Milky Way between Cassiopeia and the Pleiades.', S.lines('c', P.segs, { dur: 4 }));
        S.labels('n', P.list.map((o) => ({ at: o, text: o.proper })), { stagger: 0.4, size: 16 });
        S.cards([{ icon: '🐍', title: 'Medusa', text: 'A gorgon whose gaze turned people to stone' }, { icon: '🪽', title: 'Winged sandals', text: 'And a polished shield as a mirror' }]);
        await S.say('Perseus was sent to bring back the head of Medusa, a monster whose gaze turned anyone to stone. With winged sandals and a polished shield, he looked only at her reflection, and cut off her head.');
        await S.say('Flying home, he spotted princess Andromeda chained to a rock, about to be eaten by a sea monster. He rescued her, and the whole cast of the story was placed in the sky together.');
      },
    },
    {
      title: 'Algol, the Demon Star',
      async run(S) {
        const P = hero(S); const a = P.s.Algol;
        S.lines('c', P.segs, { dur: 0.5 });
        await S.fly({ to: a, fov: 18, sec: 3 });
        S.halo('a', [a], { color: '#ff9f80', r: 24 }); S.labels('al', [{ at: a, text: 'Algol', sub: 'the head of Medusa' }], { color: '#ffb08a', size: 17 });
        S.cards([{ icon: '👹', title: '“The Demon’s Head”', text: 'Its name in Arabic' }, { icon: '⏱️', title: 'Every 2 days 21 hours', text: 'It fades to a third of its light' }, { icon: '🧑‍🎓', title: 'John Goodricke, 1783', text: 'Explained it at age 18' }]);
        await S.say('In the hero’s hand is the head of Medusa, marked by the star Algol, whose name means the demon’s head. And this star really does something eerie: every two days and twenty one hours, it fades, losing about two thirds of its light for a few hours, then brightens again.');
        S.year('Algol fading…');
        await S.tween(4, (f) => { const l = S.player.layers.get('a'); if (l) l.alpha = 1 - 0.8 * Math.sin(f * Math.PI); });
        S.year(null);
        await S.say('In 1783, an eighteen year old astronomer named John Goodricke, who could neither hear nor speak, timed the dimming precisely and proposed why: a darker companion star passes in front of the bright one, eclipsing it. He was right.');
        await S.say('Algol was the first eclipsing binary star ever explained. Today, astronomers use the same trick to find planets: watching for a tiny dip when a planet crosses its star.');
      },
    },
    {
      title: 'Mirfak’s Family',
      async run(S) {
        const P = hero(S); const m = P.s.Mirfak;
        S.lines('c', P.segs, { dur: 0.5 });
        await S.fly({ to: m, fov: 12, sec: 3 });
        S.halo('m', [m], { color: '#fff1b8', r: 26 }); S.labels('ml', [{ at: m, text: 'Mirfak', sub: 'a yellow-white supergiant' }], { color: '#fff1b8', size: 17 });
        S.cards([{ icon: '👨‍👩‍👧', title: 'Alpha Persei Cluster', text: 'About 100 young stars' }, { icon: '🔭', title: 'Best in binoculars', text: 'Too spread out for a telescope' }]);
        await S.say('Perseus’s brightest star is Mirfak, a supergiant about five hundred light years away. Look around it with binoculars and you’ll see a scattering of bright blue white stars. Mirfak is the leader of a real family, the Alpha Persei Cluster, all born together about fifty million years ago.');
      },
    },
    {
      title: 'The Double Cluster',
      async run(S) {
        const P = hero(S); const cas = S.con('Cas');
        S.lines('c', P.segs, { dur: 0.5 });
        await S.fly({ to: [P.s.Mirfak, DC, cas], fov: 45, sec: 3 });
        await S.say('Between Perseus and Cassiopeia lies one of the finest sights for binoculars.');
        const hit = await S.askTap({ prompt: 'Tap the misty patch between Perseus and Cassiopeia', answer: DC, radius: 55, hint: 'Look along the Milky Way, toward the W of Cassiopeia.' });
        await S.fly({ to: DC, fov: 5, sec: 3 });
        S.halo('dc', [H, CHI], { color: '#9fffe0', r: 22 });
        S.labels('dcl', [{ at: H, text: 'h Persei' }, { at: CHI, text: 'χ Persei' }], { color: '#9fffe0', size: 15 });
        if (hit) await S.say('That’s it: the Double Cluster.'); else await S.say('Here it is: the Double Cluster.');
        S.cards([{ icon: '👯', title: 'Two clusters side by side', text: 'Each with hundreds of stars' }, { icon: '📏', title: '~7,500 light-years', text: 'And only about 14 million years old' }, { icon: '📜', title: 'Seen by Hipparchus', text: 'Around 130 BC' }]);
        await S.say('Two glittering clusters, side by side, each with hundreds of stars, about seventy five hundred light years away. The Greek astronomer Hipparchus noted this misty patch more than two thousand years ago. In binoculars, it is breathtaking.');
      },
    },
    {
      title: 'The Perseids',
      async run(S) {
        const P = hero(S);
        S.lines('c', P.segs, { dur: 0.5 });
        await S.fly({ to: S.con('Per'), fov: 100, sec: 3 });
        S.cards([{ icon: '🌠', title: 'Peak: August 12–13', text: 'Up to 100 meteors an hour' }, { icon: '☄️', title: 'Comet Swift–Tuttle', text: 'Its dust, hitting our air at 59 km/s' }, { icon: '🔥', title: 'The Tears of St. Lawrence', text: 'An old European name' }]);
        await S.say('Every August, the sky rains meteors that seem to fly out of Perseus. These are the Perseids, one of the best loved meteor showers of the year, with up to a hundred meteors an hour on warm summer nights.');
        await S.say('Each meteor is a speck of dust from Comet Swift Tuttle, no bigger than a grain of sand, burning up as it slams into our air at fifty nine kilometers per second. You don’t need to look at Perseus to see them; just lie back and watch the whole sky.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Which monster did Perseus defeat?', options: ['The Minotaur', 'Medusa', 'The Hydra'], answer: 1, explain: 'Looking only at her reflection.' },
          { q: 'Why does Algol fade every few days?', options: ['It is dying', 'A companion star eclipses it', 'Clouds pass in front'], answer: 1, explain: 'It is an eclipsing binary.' },
          { q: 'What makes the Perseid meteors?', options: ['Dust from Comet Swift–Tuttle', 'Falling stars', 'Old satellites'], answer: 0, explain: 'Grains of comet dust burning up.' },
          { q: 'What is the Double Cluster?', options: ['Two galaxies', 'Two star clusters side by side', 'A double star'], answer: 1, explain: 'About 7,500 light-years away.' },
        ]);
      },
    },
  ],
};
