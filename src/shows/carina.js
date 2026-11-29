// "Carina and Vela" observatory show: the ship Argo.
import { conSegs, radec, starB } from './common.js';

const ETA = radec(161.26, -59.68), VELAPSR = radec(128.84, -45.18), SPLEIADES = radec(160.75, -64.4);

export default {
  id: 'carina', title: 'Carina & Vela', subtitle: 'The great ship Argo', icon: '⛵', mood: 'cosmic', minutes: 7,
  related: ['cCar', 'cVel', 'cPup', 'Canopus', 'Miaplacidus', 'Avior', 'Aspidiske', 'Suhail', 'Markeb'],
  outro: 'From the Southern Hemisphere, find Canopus, second only to Sirius, then follow the Milky Way to the Carina Nebula.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Canopus'), { name: { value: 'Carina' } }),
  chapters: [
    {
      title: 'The Ship Argo',
      async run(S) {
        S.dim(0.7, 2);
        await Promise.all([S.title('Carina & Vela', 'The great ship Argo', 'SkyLens Observatory presents'), S.fly({ to: [S.con('Car'), S.con('Vel')], fov: 80, sec: 5 })]);
        await S.sayWhile('In the southern Milky Way sails a great ship: Argo, the ship of Jason and the Argonauts, on their quest for the Golden Fleece.', S.lines('c', conSegs(S, 'Car'), { dur: 4 }), S.lines('v', conSegs(S, 'Vel'), { color: '#6fd3ff', dur: 4 }), S.lines('p', conSegs(S, 'Pup'), { color: '#c9a7ff', width: 2, dur: 4 }));
        S.cards([{ icon: '⛵', title: 'Argo Navis', text: 'Once the biggest constellation of all' }, { icon: '✂️', title: 'Split up in the 1750s', text: 'By Nicolas-Louis de Lacaille' }, { icon: '🌏', title: 'A southern sight', text: 'Best south of about 20° north' }]);
        await S.say('The ship was once a single constellation, so enormous that in the seventeen fifties the French astronomer Lacaille divided it into three: Carina, the keel, Vela, the sails, and Puppis, the stern.');
        await S.say('Most of Argo sails too far south for Europe and the United States, but from the Southern Hemisphere it is one of the richest regions of the whole sky.');
      },
    },
    {
      title: 'Canopus',
      async run(S) {
        const c = S.star('Canopus'), sir = S.star('Sirius');
        S.lines('c', conSegs(S, 'Car'), { dur: 0.5 });
        await S.fly({ to: [c, sir], fov: 60, sec: 3 });
        S.halo('c', [c], { color: '#fff1b8', r: 26 }); S.labels('cl', [{ at: c, text: 'Canopus', sub: 'second-brightest star' }, { at: sir, text: 'Sirius' }], { size: 16 });
        S.cards([{ icon: '🥈', title: 'Second-brightest star', text: 'Only Sirius outshines it' }, { icon: '💡', title: 'About 10,000 Suns', text: 'Roughly 310 light-years away' }, { icon: '🛰️', title: 'A spacecraft guide star', text: 'Used to keep probes pointed' }]);
        await S.say('The jewel of the keel is Canopus, the second brightest star in the night sky after Sirius. Sirius is bright because it is close. Canopus is more than thirty times farther away, and shines with the light of about ten thousand Suns.');
        await S.say('Because it is so bright and far from the Sun in the sky, many spacecraft, from Mariner to Voyager, have used Canopus as a guide star to keep themselves pointed the right way.');
      },
    },
    {
      title: 'Eta Carinae',
      async run(S) {
        S.lines('c', conSegs(S, 'Car'), { dur: 0.5 });
        await S.fly({ to: [ETA, SPLEIADES], fov: 20, sec: 3 });
        await S.say('Along the Milky Way in Carina is a glowing cloud even bigger and brighter than the Orion Nebula.');
        const hit = await S.askTap({ prompt: 'Tap the bright glowing cloud', answer: ETA, radius: 55, hint: 'A misty patch in the Milky Way, larger than any nearby star.' });
        await S.fly({ to: ETA, fov: 5, sec: 3 });
        S.halo('e', [ETA], { color: '#ff9fd0', r: 30 }); S.labels('el', [{ at: ETA, text: 'Carina Nebula', sub: 'and Eta Carinae' }], { color: '#ffc2e2', size: 16 });
        if (hit) await S.say('You found the Carina Nebula.'); else await S.say('Here it is: the Carina Nebula.');
        S.cards([{ icon: '☁️', title: 'Carina Nebula', text: '~7,500 light-years, 4× the Orion Nebula' }, { icon: '💥', title: 'The Great Eruption, 1843', text: 'Eta Carinae briefly rivaled Sirius' }, { icon: '📸', title: 'Webb’s first images, 2022', text: 'The “Cosmic Cliffs”' }]);
        await S.say('The Carina Nebula is a vast star factory, about seventy five hundred light years away. One of the first pictures from the James Webb Space Telescope, the Cosmic Cliffs, showed a wall of gas and dust here glittering with newborn stars.');
        await S.say('Inside it lives Eta Carinae, one of the most massive and unstable stars known, a hundred times the mass of the Sun. In 1843 it erupted and briefly became the second brightest star in the sky, then faded. Someday it will explode as a spectacular supernova.');
      },
    },
    {
      title: 'The Ghost of a Supernova',
      async run(S) {
        const s = S.star('Suhail'), m = S.star('Markeb');
        S.lines('v', conSegs(S, 'Vel'), { color: '#6fd3ff', dur: 0.5 });
        await S.fly({ to: [VELAPSR, s, m], fov: 30, sec: 3 });
        S.halo('p', [VELAPSR], { color: '#7cffc4', r: 18 }); S.labels('pl', [{ at: VELAPSR, text: 'Vela Pulsar', sub: 'spins 11 times a second' }], { color: '#7cffc4', size: 15 });
        S.cards([{ icon: '💥', title: '~11,000 years ago', text: 'A star exploded in Vela' }, { icon: '🌀', title: 'The Vela Pulsar', text: 'A neutron star 20 km wide' }, { icon: '✝️', title: 'The False Cross', text: 'Avior, Aspidiske, Markeb and Delta Velorum' }]);
        await S.say('About eleven thousand years ago, a star in Vela exploded. People living then would have seen a new light in the sky brighter than the half Moon. Its glowing wreckage still spreads across this part of the sky.');
        await S.say('At its center spins the Vela Pulsar, the crushed core of that star, a ball only twenty kilometers wide that turns eleven times every second, sweeping radio beams across Earth like a lighthouse.');
        S.halo('fc', [S.star('Avior'), S.star('Aspidiske'), m, starB(S, 'δ Vel')], { color: '#ffd166', r: 14 });
        await S.say('Four stars here, from Carina and Vela, make the False Cross, a larger and dimmer look alike of the Southern Cross that has fooled many a navigator.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Whose ship was Argo?', options: ['Odysseus’s', 'Jason and the Argonauts’', 'Captain Cook’s'], answer: 1, explain: 'Split into Carina, Vela and Puppis.' },
          { q: 'Which is the second-brightest star at night?', options: ['Canopus', 'Vega', 'Rigel'], answer: 0, explain: 'Only Sirius is brighter.' },
          { q: 'What happened to Eta Carinae in 1843?', options: ['It vanished', 'It erupted and briefly blazed', 'It became a planet'], answer: 1, explain: 'The Great Eruption.' },
          { q: 'What is the Vela Pulsar?', options: ['The spinning core of an exploded star', 'A comet', 'A radio station'], answer: 0, explain: 'It spins 11 times a second.' },
        ]);
      },
    },
  ],
};
