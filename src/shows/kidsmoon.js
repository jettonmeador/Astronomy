// Kids' corner: "Moon Explorer". Short, playful, voiced like every other show.
export default {
  id: 'kidsmoon', title: 'Moon Explorer', subtitle: 'For kids: craters, phases and footprints', icon: '🧑‍🚀', mood: 'wonder', minutes: 4, kids: true,
  related: [],
  outro: 'Tonight, wave at the Moon. Twelve astronauts have stood up there and waved back at Earth!',
  findTarget: (sky) => sky.byId.get('Moon'),
  chapters: [
    {
      title: 'Hello, Moon!',
      async run(S) {
        const m = S.body('Moon');
        S.dim(0.6, 2);
        await Promise.all([S.title('Moon Explorer', 'A trip for young astronauts', 'SkyLens Kids presents'), S.fly({ to: m, fov: 30, sec: 4 })]);
        S.halo('h', [m], { color: '#e8eefc', r: 30 }); S.labels('l', [{ at: m, text: 'The Moon', sub: 'our nearest neighbor' }], { size: 18 });
        await S.say('Hi, space explorer! See that bright ball? That is the Moon, our closest neighbor in space.');
        await S.say('The Moon is so far away that if you drove a car there, it would take about half a year without stopping. Buckle up. We are going much faster than that!');
        S.dim(1, 1.2);
        const st = await S.stage('planet', { planet: 'Moon', faceLon: 0 });
        S.clear();
        await st.to({ dist: 3.6, el: 0 }, 5);
      },
    },
    {
      title: 'Bumps and Holes', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Moon', instant: { dist: 3.6, el: 0, faceLon: 0 } });
        S.cards([{ icon: '🕳️', title: 'Craters', text: 'Holes made by space rocks' }, { icon: '🌑', title: 'Dark seas', text: 'Old lava, not water' }]);
        await S.sayWhile('Look at all those round holes. They are called craters. Long ago, space rocks crashed into the Moon and dug them out, like throwing pebbles into sand.', st.to({ dist: 2.4, el: 10 }, 6));
        await st.showFeatures(['Sea of Tranquility', 'Sea of Rains']);
        await S.say('The big dark patches are called seas, but there is no water in them. They are flat plains of old lava that cooled into rock a very long time ago.');
        await S.say('Some people see a face in the dark patches. Others see a rabbit! Next time you look at the Moon, what do you see?');
        await st.showFeatures(null); await st.to({ dist: 3.6, el: 0 }, 2);
      },
    },
    {
      title: 'The Shape-Shifter', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Moon', instant: { dist: 3.6, el: 0, faceLon: 0 } });
        S.cards([{ icon: '☀️', title: 'Sunlight', text: 'The Moon makes no light of its own' }, { icon: '📅', title: 'About a month', text: 'For all the shapes' }]);
        await S.say('Here is a magic trick. The Moon seems to change shape. But it is always round! The Sun lights up one half of it, like a flashlight shining on a ball.');
        S.year('Thin crescent'); await st.sunTo(125, 3);
        S.year('Half Moon'); await st.sunTo(90, 3);
        S.year('Full Moon');
        await S.sayWhile('As the Moon goes around Earth, we see more and more of its sunny side, until it is a big bright full Moon. Then it shrinks again. The whole show takes about a month.', st.sunTo(0, 5));
        S.year(null); await st.sunTo(-35, 2);
      },
    },
    {
      title: 'Footprints', stage: 'planet',
      async run(S) {
        const st = await S.stage('planet', { planet: 'Moon', instant: { dist: 3.6, el: 0, faceLon: 0 } });
        S.cards([{ icon: '👣', title: '12 moonwalkers', text: 'Between 1969 and 1972' }, { icon: '🪶', title: 'Feeling light', text: 'You’d weigh about a sixth as much' }]);
        await st.showFeatures(['Sea of Tranquility']);
        await S.sayWhile('In 1969, astronauts landed right here and became the first people to walk on the Moon. Twelve people have walked there so far.', st.to({ dist: 2.2, el: 12 }, 5));
        await S.say('There is no wind or rain on the Moon, so their footprints are probably still there, just as they left them!');
        await S.say('And on the Moon you would feel super light. If you jumped, you could leap much higher than on Earth, and float down slowly.');
        await st.showFeatures(null); await st.to({ dist: 3.6, el: 0 }, 2);
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Quiz time, explorer!');
        await S.quiz([
          { q: 'What made the round holes on the Moon?', options: ['Space rocks crashing', 'Giant moles', 'Rain'], answer: 0, explain: 'Space rocks crashed into the Moon and made craters.' },
          { q: 'Does the Moon really change shape?', options: ['Yes, it melts', 'No, it is always round', 'Yes, it shrinks'], answer: 1, explain: 'It is always round. We just see different amounts of its sunny side.' },
          { q: 'Why are the footprints still on the Moon?', options: ['Robots guard them', 'There is no wind or rain', 'They are glued down'], answer: 1, explain: 'With no wind or rain, nothing wipes them away.' },
        ]);
      },
    },
  ],
};
