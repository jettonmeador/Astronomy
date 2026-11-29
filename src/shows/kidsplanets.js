// Kids' corner: "Planet Parade". A quick visit to Mars, Jupiter and Saturn.
export default {
  id: 'kidsplanets', title: 'Planet Parade', subtitle: 'For kids: a red planet, a giant and a ringed beauty', icon: '🚀', mood: 'cosmic', minutes: 5, kids: true,
  related: [],
  outro: 'Planets shine steadily, while stars twinkle. Check tonight’s list to see which planets you can spot!',
  findTarget: (sky) => ['Jupiter', 'Saturn', 'Mars', 'Venus'].map((n) => sky.byId.get(n)).find((o) => o && o.alt > 0) || sky.byId.get('Jupiter'),
  chapters: [
    {
      title: 'Blast Off!',
      async run(S) {
        S.dim(0.6, 2);
        await S.title('Planet Parade', 'Three amazing worlds', 'SkyLens Kids presents');
        await S.say('Three, two, one, blast off! Today we are visiting three planets that circle the Sun, just like Earth does.');
        await S.say('Planets don’t make their own light. They shine because sunlight bounces off them, like a mirror.');
      },
    },
    {
      title: 'Mars, the Red Planet',
      async run(S) {
        S.dim(1, 1);
        const st = await S.stage('planet', { planet: 'Mars' });
        S.cards([{ icon: '🧲', title: 'Rusty dust', text: 'That’s why it’s red' }, { icon: '🤖', title: 'Robot explorers', text: 'Rovers drive around on Mars' }]);
        await S.sayWhile('First stop, Mars! It looks red because its dirt is full of rust, the same orange stuff you find on an old bike left out in the rain.', st.to({ dist: 3.4, el: 6 }, 6));
        await st.showFeatures(['Olympus Mons']);
        await S.say('Mars has the biggest volcano we know of. It is called Olympus Mons, and it is about two and a half times taller than Mount Everest!');
        await S.say('Robots called rovers are driving around on Mars right now, taking pictures and studying rocks.');
        await st.showFeatures(null);
      },
    },
    {
      title: 'Jupiter, the Giant',
      async run(S) {
        S.dim(1, 1);
        const st = await S.stage('planet', { planet: 'Jupiter' });
        S.cards([{ icon: '🌍', title: '1,300 Earths', text: 'Could fit inside' }, { icon: '🌀', title: 'Giant storm', text: 'Bigger than Earth' }]);
        await S.sayWhile('Next stop, Jupiter, the biggest planet of all. More than a thousand Earths could fit inside it!', st.to({ dist: 4.2, el: 8 }, 6));
        await st.showFeatures(['Great Red Spot']);
        await S.say('See that red swirl? It is a storm, like a hurricane, and it is bigger than our whole planet. It has been spinning for hundreds of years.');
        await S.say('You can’t stand on Jupiter. It is made mostly of gas, with no solid ground to land on.');
        await st.showFeatures(null);
      },
    },
    {
      title: 'Saturn and Its Rings',
      async run(S) {
        S.dim(1, 1);
        const st = await S.stage('saturn');
        S.cards([{ icon: '🧊', title: 'Icy rings', text: 'Billions of chunks of ice' }, { icon: '🛁', title: 'Light as a feather?', text: 'Less dense than water' }]);
        await S.sayWhile('Last stop, Saturn! Its beautiful rings are made of billions of pieces of ice and rock, some as small as sand and some as big as a house.', st.to({ dist: 6, el: 14 }, 6));
        await S.say('Here is a funny fact. Saturn is so light for its size that if you had a bathtub big enough, it would float!');
        await S.say('Saturn also has lots of moons, more than any other planet we know.');
      },
    },
    {
      title: 'Quiz',
      async run(S) {
        S.dim(0.85, 1);
        await S.say('Quiz time, space traveler!');
        await S.quiz([
          { q: 'Why is Mars red?', options: ['It is hot', 'Its dirt is rusty', 'It is painted'], answer: 1, explain: 'Mars is covered in rusty dust.' },
          { q: 'What is the biggest planet?', options: ['Jupiter', 'Mars', 'Earth'], answer: 0, explain: 'Jupiter is the giant of the planets.' },
          { q: 'What are Saturn’s rings made of?', options: ['Rainbows', 'Ice and rock', 'Gold'], answer: 1, explain: 'Billions of chunks of ice and rock.' },
        ]);
      },
    },
  ],
};
