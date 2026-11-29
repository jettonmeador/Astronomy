// Kids' corner: "The Great Bear". Find the Big Dipper and the North Star.
const NAMES = ['Alkaid', 'Mizar', 'Alioth', 'Megrez', 'Phecda', 'Merak', 'Dubhe'];
function dipper(S) {
  const s = Object.fromEntries(NAMES.map((n) => [n, S.star(n)]));
  return { s, segs: [[s.Alkaid, s.Mizar], [s.Mizar, s.Alioth], [s.Alioth, s.Megrez], [s.Megrez, s.Dubhe], [s.Dubhe, s.Merak], [s.Merak, s.Phecda], [s.Phecda, s.Megrez]], list: NAMES.map((n) => s[n]) };
}
const pairs = (pts) => { const out = []; for (let i = 0; i < pts.length; i += 2) out.push([pts[i], pts[i + 1]]); return out; };

export default {
  id: 'kidsbear', title: 'The Great Bear', subtitle: 'For kids: a giant spoon and the North Star', icon: '🧸', mood: 'wonder', minutes: 4, kids: true,
  related: [],
  outro: 'Tonight, look north for the giant spoon. Then follow the pointer stars to the North Star!',
  findTarget: (sky) => Object.create(sky.stars.find((s) => s.proper === 'Megrez'), { name: { value: 'the Big Dipper' } }),
  chapters: [
    {
      title: 'A Giant Spoon',
      async run(S) {
        const D = dipper(S);
        S.dim(0.7, 2);
        await Promise.all([S.title('The Great Bear', 'Connect the dots in the sky', 'SkyLens Kids presents'), S.fly({ to: D.list, fov: 55, sec: 4 })]);
        await S.say('Long ago, people played connect the dots with the stars. Let’s try it!');
        await S.sayWhile('Seven bright stars make a shape like a giant spoon, or a soup ladle. It is called the Big Dipper.', S.lines('dip', D.segs, { dur: 4 }));
        S.labels('l', [{ at: D.s.Megrez, text: 'The Big Dipper', sub: 'seven stars' }], { size: 17 });
        await S.say('Can you see the bowl, and the long curved handle?');
      },
    },
    {
      title: 'It’s a Bear!',
      async run(S) {
        const D = dipper(S); const uma = S.con('UMa');
        S.lines('dip', D.segs, { dur: 0.5 });
        await S.fly({ to: uma, fov: 85, sec: 3 });
        await S.sayWhile('Now let’s connect more dots. Surprise! The spoon is part of a great big bear. The handle is the bear’s tail, and the bowl is its back.', S.lines('uma', pairs(uma.linePts), { color: '#ffd166', width: 2, dur: 4 }));
        await S.say('People called it Ursa Major, which means the Great Bear. Real bears don’t have long tails, but this one does!');
      },
    },
    {
      title: 'Find the North Star',
      async run(S) {
        const D = dipper(S); const pol = S.star('Polaris');
        S.lines('dip', D.segs, { dur: 0.5 });
        await S.fly({ to: [D.s.Merak, pol], fov: 78, sec: 3 });
        await S.sayWhile('Here is a secret trick. The two stars at the end of the bowl are called the pointer stars. They point to a special star.', S.arrow('ptr', [D.s.Merak, D.s.Dubhe, pol], { dur: 3 }));
        const hit = await S.askTap({ prompt: 'Follow the arrow and tap the North Star!', answer: pol, radius: 60, hint: 'Keep going past the end of the arrow.' });
        S.halo('p', [pol], { color: '#7cffc4', r: 24 }); S.labels('pl', [{ at: pol, text: 'Polaris', sub: 'the North Star' }], { size: 17, color: '#7cffc4' });
        if (hit) await S.say('You found it! Great job!');
        await S.say('That is Polaris, the North Star. It stays in almost the same spot all night while the other stars slowly circle around it.');
        await S.say('If you face the North Star, you are facing north. Sailors and explorers used it to find their way for thousands of years.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Quiz time, star finder!');
        await S.quiz([
          { q: 'The Big Dipper looks like a…', options: ['Giant spoon', 'Rocket', 'Pizza'], answer: 0, explain: 'It looks like a big spoon, or a soup ladle.' },
          { q: 'The Big Dipper is part of which animal?', options: ['A lion', 'A bear', 'A fish'], answer: 1, explain: 'It is the back and tail of the Great Bear.' },
          { q: 'Which star helps you find north?', options: ['The Sun', 'The North Star', 'Any red star'], answer: 1, explain: 'Polaris, the North Star, shows the way north.' },
        ]);
      },
    },
  ],
};
