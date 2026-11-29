// "Cancer" observatory show.
import { conSegs, radec } from './common.js';

const C55 = radec(133.15, 28.33);

export default {
  id: 'cancer', title: 'Cancer', subtitle: 'The Crab and the Beehive', icon: '🦀', mood: 'wonder', minutes: 6,
  related: ['cCnc', 'Acubens', 'Tarf', 'Asellus Borealis', 'Asellus Australis', 'M44', 'M67'],
  outro: 'Between Gemini and Leo, look for a dim patch of sky. Binoculars turn it into the Beehive, a swarm of stars.',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Asellus Australis'), { name: { value: 'Cancer' } }),
  chapters: [
    {
      title: 'The Faint Crab',
      async run(S) {
        const gem = S.con('Gem'), leo = S.con('Leo');
        S.dim(0.7, 2);
        await Promise.all([S.title('Cancer', 'The Crab and the Beehive', 'SkyLens Observatory presents'), S.fly({ to: [gem, S.con('Cnc'), leo], fov: 90, sec: 5 })]);
        await S.sayWhile('Meet Cancer, the Crab, the faintest constellation of the zodiac. Look between the bright Twins of Gemini and the Sickle of Leo, and you will find a dim, upside down Y of stars.', S.lines('c', conSegs(S, 'Cnc'), { dur: 4 }));
        S.cards([{ icon: '🦀', title: 'Crushed by Hercules', text: 'Sent by the goddess Hera' }, { icon: '🌍', title: 'The Tropic of Cancer', text: 'Named when the June Sun stood here' }]);
        await S.say('In myth, the goddess Hera sent a crab to nip at the heels of Hercules while he fought the Hydra. He crushed it under his foot, and Hera placed it among the stars.');
        await S.say('Two thousand years ago, the Sun stood in Cancer at the June solstice, when it is highest in the northern sky. That is why the line on Earth where the Sun can shine straight overhead is still called the Tropic of Cancer.');
      },
    },
    {
      title: 'The Beehive',
      async run(S) {
        const m44 = S.dso('M44'), n = S.star('Asellus Borealis'), so = S.star('Asellus Australis');
        S.lines('c', conSegs(S, 'Cnc'), { dur: 0.5 });
        await S.fly({ to: [n, so, m44], fov: 20, sec: 3 });
        await S.say('In the middle of the Crab, between two faint stars, is a misty patch you can see from a dark site.');
        const hit = await S.askTap({ prompt: 'Tap the misty patch in the middle of the Crab', answer: m44, radius: 50, hint: 'Just beside the two middle stars.' });
        await S.fly({ to: m44, fov: 5, sec: 3 });
        S.halo('m', [m44], { color: '#ffd166', r: 32 }); S.labels('ml', [{ at: m44, text: 'The Beehive', sub: 'Praesepe, M44' }, { at: n, text: 'Northern Donkey' }, { at: so, text: 'Southern Donkey' }], { color: '#ffe7b0', size: 15 });
        if (hit) await S.say('That’s the Beehive Cluster.'); else await S.say('Here it is: the Beehive Cluster.');
        S.cards([{ icon: '🐝', title: 'About 1,000 stars', text: '~600 light-years away' }, { icon: '🔭', title: 'Galileo, 1609', text: 'Counted 40 stars in it' }, { icon: '🫏', title: 'The two donkeys', text: 'Eating from a manger' }]);
        await S.say('It is the Beehive Cluster, a swarm of about a thousand stars, six hundred light years away. To the ancient Greeks it was a manger, with the two stars beside it as donkeys feeding from it.');
        await S.say('When Galileo turned his first telescope here in 1609, he counted forty stars in what had always been a cloud. In binoculars, it really does look like a swarm of bees.');
      },
    },
    {
      title: 'A Diamond World',
      async run(S) {
        S.lines('c', conSegs(S, 'Cnc'), { dur: 0.5 });
        await S.fly({ to: C55, fov: 18, sec: 3 });
        S.halo('p', [C55], { color: '#7cffc4', r: 18 }); S.labels('pl', [{ at: C55, text: '55 Cancri', sub: 'five known planets' }], { color: '#7cffc4', size: 15 });
        S.cards([{ icon: '🪐', title: 'Five planets', text: 'Around a Sun-like star, 41 ly away' }, { icon: '🌋', title: '55 Cancri e', text: 'A lava world, studied by Webb' }, { icon: '📻', title: '“Copernicus” and “Janssen”', text: 'Names chosen by the public' }]);
        await S.say('Just visible to the eye from a dark site is a star called 55 Cancri, forty one light years away. It has at least five planets, one of the first families of planets found around another star.');
        await S.say('The closest one, 55 Cancri e, is a scorching rocky world that circles its star in less than a day. Its surface may be an ocean of molten lava, and the James Webb telescope has found hints of an atmosphere above it.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Time for a quick quiz.');
        await S.quiz([
          { q: 'What is the Beehive?', options: ['A swarm of about 1,000 stars', 'A galaxy', 'A nebula'], answer: 0, explain: 'About 600 light-years away.' },
          { q: 'Who sent the Crab to attack Hercules?', options: ['Zeus', 'Hera', 'Athena'], answer: 1, explain: 'He crushed it under his foot.' },
          { q: 'Why is it called the Tropic of Cancer?', options: ['Crabs live there', 'The June Sun once stood in Cancer', 'It is shaped like a claw'], answer: 1, explain: 'About two thousand years ago.' },
        ]);
      },
    },
  ],
};
