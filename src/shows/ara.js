// "Lupus, Ara and the southern Milky Way" observatory show.
import { conSegs, radec } from './common.js';

const SN1006 = radec(225.6, -41.95), CIRCINUS_G = radec(213.29, -65.34);

export default {
  id: 'ara', title: 'The Wolf & the Altar', subtitle: 'Lupus, Ara, Norma, Circinus and the Southern Crowns', icon: '🐺', mood: 'cosmic', minutes: 7,
  related: ['cLup', 'cAra', 'cNor', 'cCir', 'cTrA', 'cCrA', 'Atria'],
  outro: 'From southern skies, look between Alpha Centauri and Scorpius’s tail. The Wolf, the Altar and the Southern Triangle are all there.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Atria'), { name: { value: 'the Southern Triangle' } }),
  chapters: [
    {
      title: 'The Wolf',
      async run(S) {
        S.dim(0.7, 2);
        await Promise.all([S.title('The Wolf & the Altar', 'Lupus, Ara, Norma, Circinus and the Southern Crowns', 'SkyLens Observatory presents'), S.fly({ to: [S.con('Lup'), S.con('Cen')], fov: 60, sec: 5 })]);
        await S.sayWhile('Between the Centaur and the Scorpion prowls Lupus, the Wolf. The ancient Greeks pictured it as an animal held on the Centaur’s spear, about to be offered at the altar nearby.', S.lines('l', conSegs(S, 'Lup'), { dur: 4 }));
        await S.fly({ to: SN1006, fov: 20, sec: 3 });
        S.halo('sn', [SN1006], { color: '#ff9f80', r: 22 }); S.labels('snl', [{ at: SN1006, text: 'Supernova 1006', sub: 'the brightest ever recorded' }], { color: '#ffb08a', size: 15 });
        S.cards([{ icon: '💥', title: 'May 1006', text: 'The brightest star ever recorded' }, { icon: '🌗', title: 'Bright as a quarter Moon', text: 'Readable by its light at night' }, { icon: '🌍', title: 'Recorded worldwide', text: 'In Egypt, Iraq, China, Japan, Switzerland' }]);
        await S.say('In the spring of 1006, a new star blazed out here, the brightest star ever recorded in history. Astronomers in Egypt, Iraq, China, Japan and Europe wrote about it. The Egyptian astronomer Ali ibn Ridwan said it was about a quarter as bright as the Moon. It was a supernova about seven thousand light years away.');
      },
    },
    {
      title: 'The Altar',
      async run(S) {
        await S.fly({ to: [S.con('Ara'), S.con('Sco')], fov: 60, sec: 4 });
        await S.sayWhile('Below the Scorpion’s tail is Ara, the Altar, upside down, with the smoky Milky Way rising from it like incense.', S.lines('a', conSegs(S, 'Ara'), { color: '#ffd166', dur: 4 }));
        S.cards([{ icon: '🔥', title: 'The altar of the gods', text: 'Where they swore allegiance before fighting the Titans' }, { icon: '📐', title: 'Norma', text: 'The carpenter’s square, by Lacaille' }, { icon: '🌀', title: 'The Norma Arm', text: 'A spiral arm of our galaxy' }]);
        await S.say('In Greek myth, the gods gathered at this altar to swear an oath before their war against the Titans. The smoke of its fire is the Milky Way.');
        await S.sayWhile('Next door is little Norma, the carpenter’s square. Looking through it, we see one of the spiral arms of our own galaxy, named the Norma Arm.', S.lines('n', conSegs(S, 'Nor'), { color: '#6fd3ff', width: 2, dur: 3 }));
      },
    },
    {
      title: 'Compass and Triangle',
      async run(S) {
        const at = S.star('Atria');
        await S.fly({ to: [S.con('TrA'), S.con('Cir'), CIRCINUS_G], fov: 30, sec: 4 });
        S.lines('tr', conSegs(S, 'TrA'), { color: '#ffd166', dur: 2 }); S.lines('ci', conSegs(S, 'Cir'), { color: '#6fd3ff', width: 2, dur: 2 });
        S.labels('al', [{ at: at, text: 'Atria', sub: 'Southern Triangle' }], { size: 15 });
        S.halo('cg', [CIRCINUS_G], { color: '#c9a7ff', r: 16 }); S.labels('cgl', [{ at: CIRCINUS_G, text: 'Circinus Galaxy', sub: 'hidden behind our Milky Way' }], { color: '#e3d2ff', size: 14 });
        S.cards([{ icon: '🔺', title: 'Triangulum Australe', text: 'A bright, neat triangle' }, { icon: '🧭', title: 'Circinus', text: 'A drafting compass' }, { icon: '🌌', title: 'The Circinus Galaxy', text: 'Overlooked until 1977' }]);
        await S.say('Near Alpha Centauri are a neat bright triangle, the Southern Triangle, and Circinus, a drafting compass. Behind the Compass, hidden by the dust of our own galaxy, is the Circinus Galaxy, one of the nearest galaxies with a feeding giant black hole. It was overlooked until 1977.');
      },
    },
    {
      title: 'The Southern Crown',
      async run(S) {
        await S.fly({ to: [S.con('CrA'), S.con('Sgr')], fov: 45, sec: 4 });
        await S.sayWhile('Below the Archer, Sagittarius, is Corona Australis, the Southern Crown, a delicate arc of faint stars, a southern match for the Northern Crown.', S.lines('cr', conSegs(S, 'CrA'), { color: '#ffd166', dur: 3 }));
        S.cards([{ icon: '👑', title: 'Corona Australis', text: 'One of Ptolemy’s 48' }, { icon: '🍼', title: 'A nearby star nursery', text: 'Only about 500 light-years away' }]);
        await S.say('This crown hides one of the closest regions where new stars are being born, a dark cloud about five hundred light years away, glowing with young stars when seen in infrared light.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What appeared in Lupus in 1006?', options: ['The brightest supernova ever recorded', 'A comet', 'A new planet'], answer: 0, explain: 'About a quarter as bright as the Moon.' },
          { q: 'What rises from Ara like smoke?', options: ['The Milky Way', 'A comet tail', 'Clouds'], answer: 0, explain: 'The smoke of the gods’ altar.' },
          { q: 'What is Norma?', options: ['A carpenter’s square', 'A queen', 'A river'], answer: 0, explain: 'Named by Lacaille.' },
        ]);
      },
    },
  ],
};
