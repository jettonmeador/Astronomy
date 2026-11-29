// "The Magellanic Clouds" observatory show.
import { radec } from './common.js';

const CLOUDS = (S) => S.blob('clouds', [{ at: LMC, deg: 5, squash: 0.75, rot: 0.6 }, { at: SMC, deg: 2.8, squash: 0.6, rot: -0.4 }]);
const LMC = radec(80.89, -69.76), SMC = radec(13.19, -72.83), TARANTULA = radec(84.67, -69.1), SN87 = radec(83.87, -69.27), TUC47 = radec(6.02, -72.08);

export default {
  id: 'magellanic', title: 'The Magellanic Clouds', subtitle: 'Two galaxies in the southern sky', icon: '☁️', mood: 'cosmic', minutes: 7,
  related: ['LMC', 'SMC', 'cDor', 'cTuc'],
  outro: 'From a dark site in the Southern Hemisphere, look for two misty patches, like torn-off pieces of the Milky Way. They are other galaxies.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Achernar'), { name: { value: 'the Magellanic Clouds' } }),
  chapters: [
    {
      title: 'Two Clouds',
      async run(S) {
        const ach = S.star('Achernar'), can = S.star('Canopus');
        S.dim(0.7, 2);
        await Promise.all([S.title('The Magellanic Clouds', 'Two galaxies in the southern sky', 'SkyLens Observatory presents'), S.fly({ to: [LMC, SMC, ach, can], fov: 70, sec: 5 })]);
        CLOUDS(S);
        S.labels('cl', [{ at: LMC, text: 'Large Magellanic Cloud' }, { at: SMC, text: 'Small Magellanic Cloud' }, { at: ach, text: 'Achernar' }, { at: can, text: 'Canopus' }], { stagger: 0.4, size: 15 });
        S.cards([{ icon: '🌏', title: 'Southern sky only', text: 'Too far south for most of the north' }, { icon: '⛵', title: 'Magellan’s voyage, 1519', text: 'Described by Antonio Pigafetta' }, { icon: '📜', title: 'Al-Sufi, 964 AD', text: 'Recorded the large cloud as the White Ox' }]);
        await S.say('From the Southern Hemisphere, on a dark night, two soft glowing patches float in the sky, like pieces torn from the Milky Way. These are the Magellanic Clouds.');
        await S.say('They are named after Ferdinand Magellan, whose crew described them on the first voyage around the world in 1519. But people of the south had always known them. Aboriginal Australians, Polynesian navigators and the Inca all had stories and names for them.');
      },
    },
    {
      title: 'Neighbor Galaxies',
      async run(S) {
        CLOUDS(S);
        await S.fly({ to: [LMC, SMC], fov: 45, sec: 3 });
        S.labels('cl', [{ at: LMC, text: 'Large Magellanic Cloud' }, { at: SMC, text: 'Small Magellanic Cloud' }], { size: 15 });
        S.cards([{ icon: '📏', title: 'Large Cloud: ~160,000 ly', text: 'Small Cloud: ~200,000 ly' }, { icon: '🌌', title: 'Satellite galaxies', text: 'Orbiting our Milky Way' }, { icon: '⭐', title: 'Billions of stars', text: 'Each one a whole galaxy' }]);
        await S.say('These clouds are not in our galaxy at all. They are two small galaxies of their own, each with billions of stars, orbiting our Milky Way like moons around a planet.');
        await S.say('The Large Cloud is about one hundred sixty thousand light years away, and the Small Cloud about two hundred thousand. The light you see tonight left them when early modern humans were still living only in Africa.');
        S.cards([{ icon: '👩‍🔬', title: 'Henrietta Leavitt, 1912', text: 'Studied pulsing stars in the Small Cloud' }, { icon: '📏', title: 'The key to cosmic distances', text: 'Brighter Cepheids pulse more slowly' }]);
        await S.say('In 1912, Henrietta Leavitt studied pulsing stars in the Small Cloud. Because they were all at roughly the same distance, she could see that the brighter ones pulsed more slowly. That discovery became the measuring stick for the whole universe.');
      },
    },
    {
      title: 'The Tarantula',
      async run(S) {
        CLOUDS(S); S.blob('tar', [{ at: TARANTULA, deg: 0.45 }], { color: 'rgba(255,160,205,0.85)' });
        await S.fly({ to: TARANTULA, fov: 10, sec: 3 });
        await S.say('In the Large Cloud is a glowing knot you can see with your eyes from a dark site.');
        const hit = await S.askTap({ prompt: 'Tap the brightest glowing knot in the Large Cloud', answer: TARANTULA, radius: 55, hint: 'Near the edge of the cloud’s brightest bar.' });
        await S.fly({ to: TARANTULA, fov: 4, sec: 3 });
        S.halo('t', [TARANTULA], { color: '#ff9fd0', r: 30 }); S.labels('tl', [{ at: TARANTULA, text: 'Tarantula Nebula', sub: 'the biggest star factory nearby' }], { color: '#ffc2e2', size: 16 });
        if (hit) await S.say('That’s the Tarantula Nebula.'); else await S.say('Here it is: the Tarantula Nebula.');
        S.cards([{ icon: '🕷️', title: 'The Tarantula Nebula', text: 'Visible from 160,000 light-years away' }, { icon: '💪', title: 'R136a1', text: 'One of the most massive stars known' }]);
        await S.say('The Tarantula Nebula is the most active star factory in our corner of the universe. If it were as close as the Orion Nebula, it would cast shadows at night. Inside it are some of the most massive stars ever found, each more than a hundred times the mass of the Sun.');
      },
    },
    {
      title: 'Supernova 1987A',
      async run(S) {
        CLOUDS(S); S.blob('tar', [{ at: TARANTULA, deg: 0.45 }], { color: 'rgba(255,160,205,0.85)' });
        await S.fly({ to: [TARANTULA, SN87], fov: 4, sec: 2 });
        S.halo('s', [SN87], { color: '#ffd166', r: 20 }); S.labels('sl', [{ at: SN87, text: 'Supernova 1987A', sub: 'February 1987' }], { color: '#ffe7b0', size: 15 });
        S.cards([{ icon: '💥', title: 'February 24, 1987', text: 'The nearest supernova seen in 383 years' }, { icon: '👻', title: 'Neutrinos!', text: '25 caught in detectors on Earth' }, { icon: '⭐', title: 'Neutron star found', text: 'Confirmed by Webb in 2024' }]);
        await S.say('On February twenty fourth, 1987, a star at the edge of the Tarantula exploded. Supernova 1987A became visible to the naked eye, the nearest supernova seen since Kepler’s in 1604.');
        await S.say('Hours before the light arrived, underground detectors in Japan and the United States caught a burst of ghostly particles called neutrinos, streaming out of the collapsing star. In 2024, the Webb telescope finally found evidence of the neutron star left behind.');
      },
    },
    {
      title: '47 Tucanae',
      async run(S) {
        CLOUDS(S);
        await S.fly({ to: [SMC, TUC47], fov: 12, sec: 3 });
        S.halo('t', [TUC47], { color: '#9fffe0', r: 22 }); S.labels('tl', [{ at: TUC47, text: '47 Tucanae', sub: 'globular cluster' }], { color: '#9fffe0', size: 15 });
        S.cards([{ icon: '🌐', title: 'Second-brightest globular', text: 'After Omega Centauri' }, { icon: '📏', title: '~15,000 light-years', text: 'In our own galaxy, in front of the cloud' }]);
        await S.say('Right beside the Small Cloud is a fuzzy star called 47 Tucanae. It is actually a globular cluster in our own galaxy, millions of stars in a ball, much closer than the cloud behind it. It is the second finest globular cluster in the sky, after Omega Centauri.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What are the Magellanic Clouds?', options: ['Clouds of gas in our galaxy', 'Small galaxies orbiting the Milky Way', 'Comet tails'], answer: 1, explain: 'Each with billions of stars.' },
          { q: 'What was detected from Supernova 1987A before its light?', options: ['Neutrinos', 'Radio messages', 'Meteors'], answer: 0, explain: 'Ghostly particles from the collapsing star.' },
          { q: 'Whose discovery using the Small Cloud measured the universe?', options: ['Henrietta Leavitt', 'Galileo', 'Magellan'], answer: 0, explain: 'Pulsing Cepheid stars.' },
        ]);
      },
    },
  ],
};
