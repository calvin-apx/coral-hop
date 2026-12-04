/* Jelly Drift — what the Pet Nursery says about each pet, keyed by species type
 * (Creatures.SPECIES[].type).
 *
 * clue:  shown while the pet is still locked. A riddle about the real animal
 *        that never says its name.
 * home:  where it lives in the wild.
 * food:  what it eats.
 * facts: two or three short, true facts, written for kids.
 */
window.PetInfo = {
  jelly: {
    clue: 'I have no brain, no heart and no bones, and you can see four rings through my see-through body.',
    home: 'Coastal seas all around the world',
    food: 'Tiny plankton',
    facts: ['Its body is about 95% water.', 'The four rings you can see are where its eggs are made.', 'It drifts with the currents and pulses its bell to swim.'],
  },
  clownfish: {
    clue: 'I make my home among stinging tentacles that never sting me.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Algae, plankton and tiny shrimp',
    facts: ['A slimy coat protects it from the anemone it lives in.', 'All clownfish start life as boys; the biggest in a group can turn into a girl.', 'It keeps its anemone clean, and the anemone keeps it safe.'],
  },
  bluetang: {
    clue: 'I am bright blue with a yellow tail, and I carry a tiny "scalpel" by my tail.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Algae and plankton',
    facts: ['Its family is called surgeonfish because of a sharp spine near the tail.', 'It hides in cracks in the coral when it feels scared.'],
  },
  gramma: {
    clue: 'My front is purple and my back is yellow, and I like to swim upside down under rocky ledges.',
    home: 'Coral reefs of the Caribbean Sea',
    food: 'Plankton and tiny shrimp',
    facts: ['Under a ledge it keeps its belly towards the rock, so it looks upside down.', 'The dad builds a nest out of bits of seaweed.'],
  },
  firefish: {
    clue: 'My tail glows red like a flame, and I wave a tall fin on my head like a flag.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Plankton',
    facts: ['It flicks its tall front fin to talk to other firefish.', 'When danger comes, it darts into a hole in the rocks.'],
  },
  banggai: {
    clue: 'I come from a few small islands in Indonesia, and my dad carries the eggs in his mouth.',
    home: 'Only around the Banggai Islands in Indonesia',
    food: 'Plankton and tiny shrimp',
    facts: ['The dad keeps the eggs, and then the babies, safe in his mouth.', 'Young ones hide between the spines of sea urchins.', 'It lives in such a small area that it needs protecting.'],
  },
  goby: {
    clue: 'I stand guard at a burrow while my shrimp friend does all the digging.',
    home: 'Sandy reefs of the Indian and Pacific Oceans',
    food: 'Tiny worms and shrimp',
    facts: ['It shares a burrow with a pistol shrimp, who keeps it dug out.', 'The shrimp can barely see, so it keeps a feeler on the goby, which flicks its tail to warn of danger.'],
  },
  blenny: {
    clue: 'I have funny little tufts above my eyes, and I love peeking out of holes.',
    home: 'Rocky reefs and tide pools around the world',
    food: 'Algae and tiny animals',
    facts: ['The tufts on its head are called cirri.', 'It rests on rocks with its fins instead of swimming all the time.'],
  },
  mandarin: {
    clue: 'I look like swirly painted silk, and I am one of very few animals with true blue colour.',
    home: 'Coral reefs of the western Pacific Ocean',
    food: 'Tiny copepods, picked one at a time',
    facts: ['It has no scales; a bad-tasting slime keeps hungry fish away.', 'Most blue animals only look blue because of how light bounces; its blue is real colour.'],
  },
  yellowtang: {
    clue: 'I am lemon yellow, I graze on algae like a cow on grass, and many of us live around Hawaii.',
    home: 'Coral reefs of the Pacific, especially Hawaii',
    food: 'Algae',
    facts: ['Like the blue tang, it has a sharp spine near its tail.', 'At night its colour fades and a pale stripe appears on its side.'],
  },
  chromis: {
    clue: 'I am minty blue-green, and I hover in big groups over branching coral.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Plankton',
    facts: ['A whole school dives into the coral branches when danger comes.', 'It is small, only about as long as your finger.'],
  },
  pajama: {
    clue: 'I wear a polka-dot outfit, I have big orange eyes, and I come out at night.',
    home: 'Coral reefs of the western Pacific Ocean',
    food: 'Tiny shrimp and plankton',
    facts: ['Its spotty pattern looks like a pair of pyjamas.', 'Its big eyes help it hunt in the dark.', 'The dad carries the eggs in his mouth.'],
  },
  tailspot: {
    clue: 'I have a dark spot near my tail, and I rest with just my head poking out of a hole.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Algae',
    facts: ['It picks its own little hole in the rock and keeps coming back to it.', 'It nibbles algae off rocks all day long.'],
  },
  sixline: {
    clue: 'Count my stripes: there are six of them, running from my nose to my tail.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Tiny crabs, shrimp and worms',
    facts: ['It zips in and out of rubble and coral all day.', 'It is only about as long as your finger.'],
  },
  flasher: {
    clue: 'When I want to impress, I flash my fins open like a fan of colours.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Plankton',
    facts: ['The boys show off by flashing their bright fins to the girls.', 'Its "flashing" dance gives it its name.'],
  },
  flame: {
    clue: 'I am a small angelfish, as orange-red as fire, with dark stripes on my sides.',
    home: 'Coral reefs of the Pacific Ocean',
    food: 'Algae and tiny animals',
    facts: ['It belongs to a group called dwarf angelfish.', 'It hides close to the coral and rarely swims far.'],
  },
  beauty: {
    clue: 'I am a little angelfish dressed in deep blue and orange.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Algae',
    facts: ['It is a dwarf angelfish, only about as big as your hand.', 'It hides among rocks and coral to stay safe.'],
  },
  foxface: {
    clue: 'My long snout looks like a fox, and my fin spines can sting.',
    home: 'Coral reefs of the western Pacific Ocean',
    food: 'Algae',
    facts: ['It belongs to the rabbitfish family.', 'Its fin spines have venom, so other fish leave it alone.', 'At night or when scared, its colours turn dark and blotchy.'],
  },
  lionfish: {
    clue: 'My fins spread out like a lion\'s mane, and they are full of venomous spines.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Small fish and shrimp',
    facts: ['Its striped spines warn other animals to stay away.', 'It spreads its big fins to herd small fish into a corner.'],
  },
  cleaner: {
    clue: 'Fish line up at my "car wash" so I can pick them clean.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Parasites and dead skin from other fish',
    facts: ['Fish visit its cleaning station and even let it into their mouths.', 'It waves its long white feelers to say "open for business".'],
  },
  fireshrimp: {
    clue: 'I am deep red with tiny white dots, and I like dark caves.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Parasites on fish, and leftovers',
    facts: ['It is a cleaner shrimp: fish come to it to be picked clean.', 'It is shy and spends the day hiding in caves.'],
  },
  peppermint: {
    clue: 'I am striped like a candy cane, and aquarium keepers love me for eating pest anemones.',
    home: 'Reefs of the Caribbean and western Atlantic',
    food: 'Leftovers and small pest anemones',
    facts: ['Its red and white stripes look like peppermint candy.', 'It is most busy at night.'],
  },
  anemone: {
    clue: 'I am tiny, I live in an anemone, and I can\'t stop wiggling my tail in the air.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Tiny bits of food and slime from its anemone',
    facts: ['It holds its tail up high and wiggles it, like a little dance.', 'It is only about as big as a fingernail.'],
  },
  pistol: {
    clue: 'My big claw snaps so fast that it makes a bubble pop as loud as a bang.',
    home: 'Sandy reefs of the Indian and Pacific Oceans',
    food: 'Tiny animals, stunned by its snap',
    facts: ['It is one of the loudest animals in the sea.', 'It digs the burrow it shares with a goby, who keeps watch.'],
  },
  angel: {
    clue: 'When I am young I wear blue and white circles, but as a grown-up I change into yellow and blue stripes.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Sponges and algae',
    facts: ['Young and grown-up ones look so different they were once thought to be two kinds of fish.', 'A grown-up can be about 40 cm long, bigger than a school ruler.'],
  },
  seahorse: {
    clue: 'I swim standing up, and in my family it is the dad who carries the babies.',
    home: 'Seagrass beds and reefs in warm seas',
    food: 'Tiny shrimp',
    facts: ['The dad carries the eggs in a pouch on his belly.', 'Its curly tail holds on to seagrass so it is not swept away.', 'Each eye can look in a different direction.'],
  },
  crab: {
    clue: 'I walk sideways and wear my skeleton on the outside.',
    home: 'Coral reefs in warm seas',
    food: 'Algae, small animals and leftovers',
    facts: ['To grow, it climbs out of its old shell and grows a new one.', 'It uses its claws to grab food and to say "back off".'],
  },
  upsidedown: {
    clue: 'I lie on the sandy bottom with my tentacles pointing up at the sun.',
    home: 'Warm, shallow lagoons and mangroves',
    food: 'Sunlight (with help from tiny algae) and plankton',
    facts: ['Tiny algae living in its arms make food from sunlight and share it.', 'It lies upside down so the sun can reach those algae.'],
  },
  blubber: {
    clue: 'I am a chunky jellyfish from Australia, and I often come in shades of blue.',
    home: 'Bays and coasts of eastern Australia',
    food: 'Plankton',
    facts: ['Its colour depends on where it lives: blue, brown or creamy white.', 'It has frilly arms instead of long, trailing tentacles.'],
  },
  nettle: {
    clue: 'My bell is golden-orange, and my long tentacles trail behind me in the Pacific.',
    home: 'The north Pacific Ocean, from California to Alaska',
    food: 'Plankton, fish eggs and small jellies',
    facts: ['Its tentacles can trail several metres behind it.', 'It catches food with stinging tentacles and passes it up its frilly arms.'],
  },
  puffer: {
    clue: 'When I am scared, I gulp water and blow up like a ball.',
    home: 'Warm seas around the world',
    food: 'Shellfish, crabs and urchins',
    facts: ['Puffing up makes it too big and round for most fish to swallow.', 'Its teeth are joined into a strong beak that cracks shells.', 'Many pufferfish are poisonous to eat.'],
  },
  boxfish: {
    clue: 'My body is a hard little box, and when I am young I am bright yellow with black dots.',
    home: 'Coral reefs of the Indian and Pacific Oceans',
    food: 'Algae and tiny animals',
    facts: ['Its body is covered in hard plates, like armour.', 'It swims by buzzing its small fins, like a little boat.', 'Its bright colours warn fish that it tastes bad.'],
  },
  coralband: {
    clue: 'I am a pale shrimp with bright red bands, long white feelers and long claws.',
    home: 'Coral reefs in warm seas around the world',
    food: 'Leftover food, and tiny pests it picks off fish',
    facts: ['Its third pair of legs ends in big claws, much longer than the rest.', 'Pairs often live together and stay partners for a long time.', 'Fish visit it to have their skin cleaned.'],
  },
  bumblebee: {
    clue: 'I am a tiny shrimp with dark and yellow stripes, just like a bee.',
    home: 'Shallow, warm reefs, hiding under rocks',
    food: 'The tiny tube feet of sea urchins and starfish',
    facts: ['A grown-up is only about 2 centimetres long.', 'It is shy and spends a lot of time hiding.'],
  },
  friedegg: {
    clue: 'From above I look just like a fried egg: white all round, with a yellow dome in the middle.',
    home: 'The Mediterranean Sea',
    food: 'Plankton, plus food made by tiny algae living inside it',
    facts: ['Its sting is so weak that it is harmless to people.', 'Little fish often swim under its bell for shelter.'],
  },
  lagoon: {
    clue: 'I am a brown jellyfish covered in white spots, and I love the sunshine.',
    home: 'Warm lagoons of the western Pacific, like Palau',
    food: 'Plankton, and food made by tiny algae in its body',
    facts: ['Tiny algae live inside it and make food from sunlight.', 'In Jellyfish Lake in Palau, millions of them follow the sun across the lake every day.'],
  },
  purplestripe: {
    clue: 'My pale bell has purple stripes spreading out like the spokes of a wheel.',
    home: 'The Pacific coast of California',
    food: 'Plankton, fish eggs and other jellies',
    facts: ['Its bell can grow to about 70 centimetres across.', 'Young crabs sometimes ride along on its bell.'],
  },
  flowerhat: {
    clue: 'Colourful curly tentacles stick out all over my bell, like flowers on a hat.',
    home: 'Coastal waters off Brazil, Argentina and southern Japan',
    food: 'Small fish',
    facts: ['It rests near the sea floor in the day and swims up at night.', 'Its tentacles are tipped with bright pink and green.'],
  },
  idol: {
    clue: "I have yellow and black stripes, a long snout and a long white streamer on my back.",
    home: "Coral reefs of the Indian and Pacific Oceans",
    food: "Sponges and small sea animals",
    facts: ["Its long snout reaches into cracks in the reef for food.", "It often swims in pairs or small groups."],
  },
  trigger: {
    clue: "My dark belly has big white spots, and my back looks like a leopard.",
    home: "Coral reefs of the Indian and Pacific Oceans",
    food: "Crabs, shellfish and sea urchins",
    facts: ["It can lock a spine on its back upright to wedge itself into a hiding hole.", "Its strong teeth crunch through shells."],
  },
  squat: {
    clue: "I am a little orange shrimp with white spots, and I wiggle my tail up in the air.",
    home: "Sea anemones and corals on warm reefs around the world",
    food: "Bits of food and slime from its anemone",
    facts: ["It dances by waving its raised tail up and down.", "It lives safely among an anemone's stinging arms."],
  },
  marble: {
    clue: "I am a green shrimp with brown marbles and hairy tufts on my back.",
    home: "Rocky reefs of the Indian and Pacific Oceans",
    food: "Small scraps it finds at night",
    facts: ["Grown-up males have very long thin front claws.", "It hides in cracks by day and comes out at night."],
  },
  camel: {
    clue: "I am a red shrimp with white stripes and a bump on my back, like a camel.",
    home: "Rocky reefs of the Indian Ocean",
    food: "Leftover food and small sea creatures",
    facts: ["Its nose can tip up and down on a hinge.", "It often hides in groups in rocky caves."],
  },
  peacock: {
    clue: "I am a rainbow-coloured shrimp with a super-fast punch.",
    home: "Reefs of the Indian and Pacific Oceans",
    food: "Snails, crabs and clams",
    facts: ["Its club claws punch so fast they crack snail shells.", "Its eyes can see more colours than ours can."],
  },
  lionsmane: {
    clue: "I have a big red-orange bell and a huge mane of tentacles, like a lion.",
    home: "Cold northern seas",
    food: "Fish, plankton and other jellies",
    facts: ["It is one of the biggest jellyfish in the world.", "Its tentacles can grow longer than a blue whale."],
  },
  crystal: {
    clue: "I am clear like glass, with a ring of glowing green round my edge.",
    home: "The Pacific coast of North America",
    food: "Plankton and other jellies",
    facts: ["It glows green when it is touched.", "Scientists studied its glowing protein to learn how cells work."],
  },
  comb: {
    clue: "I am clear like jelly, and rows of tiny combs on my body flash rainbow colours.",
    home: "Oceans all around the world",
    food: "Plankton",
    facts: ["It is not a true jellyfish, and it does not sting.", "The rainbow colours come from light bouncing off its beating combs."],
  },
  boxjelly: {
    clue: "My bell is shaped like a box, with tentacles hanging from every corner.",
    home: "Warm coastal waters, like northern Australia",
    food: "Small fish and shrimp",
    facts: ["It has 24 eyes on its bell.", "Unlike most jellyfish, it can swim fast and steer."],
  },
};
