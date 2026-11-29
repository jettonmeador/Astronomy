// "The South Pole of the Sky" observatory show: Octans, Mensa, Chamaeleon, Musca, Apus, Hydrus, Volans, Indus.
import { conSegs, radec } from './common.js';

const SIGOCT = radec(317.19, -88.96), SCP = radec(0, -90), EPSIND = radec(330.84, -56.79), LMC = radec(80.89, -69.76);

export default {
  id: 'octans', title: 'The South Pole of the Sky', subtitle: 'Octans and the far-southern constellations', icon: '🧭', mood: 'cosmic', minutes: 6,
  related: ['cOct', 'cMen', 'cCha', 'cMus', 'cAps', 'cHyi', 'cVol', 'cInd'],
  outro: 'From the Southern Hemisphere, extend the long bar of the Southern Cross to find the pole, then look for dim Sigma Octantis.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Acrux'), { name: { value: 'the Southern Cross, pointing to the pole' } }),
  chapters: [
    {
      title: 'No South Star',
      async run(S) {
        S.dim(0.7, 2);
        await Promise.all([S.title('The South Pole of the Sky', 'Octans and the far-southern constellations', 'SkyLens Observatory presents'), S.fly({ to: [SCP, S.con('Oct')], fov: 40, sec: 5 })]);
        S.lines('o', conSegs(S, 'Oct'), { dur: 3 });
        S.halo('p', [SCP], { color: '#7cffc4', r: 14 }); S.halo('s', [SIGOCT], { color: '#fff1b8', r: 18 });
        S.labels('pl', [{ at: SCP, text: 'South celestial pole' }, { at: SIGOCT, text: 'Sigma Octantis', sub: 'the dim south pole star' }], { size: 15 });
        S.cards([{ icon: '🧭', title: 'Sigma Octantis', text: 'Magnitude 5.4, barely visible' }, { icon: '⛵', title: 'Octans', text: 'A navigator’s octant, by Lacaille' }, { icon: '✝️', title: 'Use the Southern Cross', text: 'And the Pointers, to find the pole' }]);
        await S.say('The north has Polaris, but the south has no bright pole star. The closest naked eye star to the south celestial pole is Sigma Octantis, so faint that you need a dark sky just to see it.');
        await S.say('It sits in Octans, named by Lacaille after the octant, a navigation instrument that sailors used to measure the angles of stars above the horizon. Southern navigators find the pole using the Southern Cross instead.');
      },
    },
    {
      title: 'The Table Mountain',
      async run(S) {
        await S.fly({ to: [S.con('Men'), LMC], fov: 35, sec: 4 });
        S.blob('lmc', [{ at: LMC, deg: 5, squash: 0.75, rot: 0.6 }]);
        S.lines('m', conSegs(S, 'Men'), { color: '#ffd166', dur: 2 });
        S.cards([{ icon: '⛰️', title: 'Mensa', text: 'Table Mountain above Cape Town' }, { icon: '☁️', title: 'A cloud on the table', text: 'Part of the Large Magellanic Cloud' }]);
        await S.say('Mensa, the Table, is the faintest constellation of all. Lacaille named it after Table Mountain, which rises above Cape Town where he made his observations. On that real mountain, a white blanket of cloud often spills over the top, called the tablecloth.');
        await S.say('In the sky, Mensa has its own tablecloth: part of the Large Magellanic Cloud drifts across its border.');
      },
    },
    {
      title: 'Exotic Creatures',
      async run(S) {
        await S.fly({ to: [S.con('Cha'), S.con('Mus'), S.con('Aps'), S.con('Vol'), S.con('Hyi')], fov: 80, sec: 4 });
        await S.sayWhile('Around the pole is a menagerie, added by Dutch navigators in the fifteen nineties from creatures they saw on their voyages.', S.lines('ch', conSegs(S, 'Cha'), { dur: 3 }), S.lines('mu', conSegs(S, 'Mus'), { color: '#ffd166', dur: 3 }), S.lines('ap', conSegs(S, 'Aps'), { color: '#ff9fd0', dur: 3 }), S.lines('vo', conSegs(S, 'Vol'), { color: '#6fd3ff', dur: 3 }), S.lines('hy', conSegs(S, 'Hyi'), { color: '#c9a7ff', dur: 3 }));
        S.cards([{ icon: '🦎', title: 'Chamaeleon', text: 'The chameleon' }, { icon: '🪰', title: 'Musca', text: 'The fly, below the Southern Cross' }, { icon: '🐦', title: 'Apus', text: 'The bird of paradise, “without feet”' }, { icon: '🐟', title: 'Volans and Hydrus', text: 'A flying fish and a water snake' }]);
        await S.say('There is a chameleon, a fly, a flying fish, a little water snake, and Apus, the bird of paradise. Its name means without feet, because the first bird of paradise skins brought to Europe had their feet removed, and people believed these birds never landed.');
      },
    },
    {
      title: 'A Neighbor With Company',
      async run(S) {
        await S.fly({ to: [S.con('Ind'), EPSIND], fov: 30, sec: 4 });
        S.lines('in', conSegs(S, 'Ind'), { dur: 2 });
        S.halo('e', [EPSIND], { color: '#ffcf8a', r: 18 }); S.labels('el', [{ at: EPSIND, text: 'Epsilon Indi', sub: '11.9 light-years' }], { color: '#ffcf8a', size: 15 });
        S.cards([{ icon: '🪶', title: 'Indus', text: 'The Indian' }, { icon: '🟤', title: 'Two brown dwarfs', text: 'Failed stars orbiting together' }, { icon: '📸', title: 'A cold giant planet', text: 'Photographed by Webb, 2024' }]);
        await S.say('In Indus is Epsilon Indi, one of the closest stars to the Sun, just under twelve light years away. It has a remarkable family: a pair of brown dwarfs, objects too small to shine as true stars, and a cold giant planet that the Webb telescope photographed directly in 2024.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'Is there a bright south pole star?', options: ['Yes, Sirius', 'No, only dim Sigma Octantis', 'Yes, Canopus'], answer: 1, explain: 'Navigators use the Southern Cross.' },
          { q: 'What is Mensa named after?', options: ['Table Mountain in Cape Town', 'A dinner table', 'A king'], answer: 0, explain: 'With a tablecloth of cloud.' },
          { q: 'What does Apus mean?', options: ['Without feet', 'Beautiful bird', 'Flying fish'], answer: 0, explain: 'The bird of paradise.' },
        ]);
      },
    },
  ],
};
