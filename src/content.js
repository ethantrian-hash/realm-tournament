// Realm Tournament — story, words, numbers. Everything here is original.

export const SPELL_ORDER = ['starburst', 'moonstep', 'bramble', 'echo', 'lullaby', 'remember'];

export const SPELLS = {
  starburst: {
    id: 'starburst', name: 'Starburst', icon: 'sunburst', color: '#ffd166', cost: 18,
    desc: 'A hot little constellation. It hurts what means you harm and wakes every lantern it can see.',
    combat: 'Damage', explore: 'Lights lanterns',
    hint: 'Light candles, lanterns and moonflowers. Auto-aims at the nearest trouble.'
  },
  moonstep: {
    id: 'moonstep', name: 'Moonstep', icon: 'moonstep', color: '#8fb7ff', cost: 16,
    desc: 'A short step sideways through the night. Near a moon-rune, it carries you across any gap.',
    combat: 'Short teleport', explore: 'Crosses gaps',
    hint: 'Near a glowing moon-rune, cast it to cross the gap. Otherwise you slip forward a little.'
  },
  bramble: {
    id: 'bramble', name: 'Bramble', icon: 'bramble', color: '#b8ff38', cost: 22,
    desc: 'Polite thorns. They hold a foe still for a while, and they grow where something needs climbing.',
    combat: 'Traps enemies', explore: 'Grows ladders',
    hint: 'Traps and scratches a foe. Near a bramble knot, it grows a ladder at once.'
  },
  echo: {
    id: 'echo', name: 'Echo', icon: 'echo', color: '#dfb8ff', cost: 12,
    desc: 'The last spell, said again in a slightly different voice. Near a listening horn, it repeats what you heard.',
    combat: 'Repeats last spell', explore: 'Replays past sounds',
    hint: 'Repeats your last spell. Find a singing crystal, then Echo it into the horn of the same colour.'
  },
  lullaby: {
    id: 'lullaby', name: 'Lullaby', icon: 'lullaby', color: '#9ff2d2', cost: 28,
    desc: 'A tune with no words. Enemies within reach forget the fight and go to sleep on their feet.',
    combat: 'Calms enemies', explore: 'Quiets hungry plants',
    hint: 'Calms nearby enemies without hurting them. Also soothes Screaming Blooms and frightened seedlings.'
  },
  remember: {
    id: 'remember', name: 'Remember', icon: 'remember', color: '#ffc0cf', cost: 26,
    desc: 'The oldest spell: a name held up to the light. It breaks illusions and gives lost things back their edges.',
    combat: 'Breaks illusions', explore: 'Restores lost things',
    hint: 'Dispels the Moon\'s illusions and restores faded memories. Cast it near faded things.'
  }
};

export const DIFFICULTIES = {
  story: {
    id: 'story', name: 'Story', short: 'A gentle dream',
    desc: 'Foes hit softly and tire quickly. For the story, with tea.',
    hpMul: 0.65, dmgMul: 0.5, windupMul: 1.16, cooldownMul: 1.2, regenMul: 1.35, aggroMul: 0.82
  },
  adventure: {
    id: 'adventure', name: 'Adventure', short: 'The intended dream',
    desc: 'A fair duel. Warnings are clear and every foe can be soothed.',
    hpMul: 1.0, dmgMul: 1.0, windupMul: 1.0, cooldownMul: 1.0, regenMul: 1.0, aggroMul: 1.0
  },
  nightmare: {
    id: 'nightmare', name: 'Nightmare', short: 'The Moon stops smiling',
    desc: 'Harder hits, less patience, quicker tricks. You can still talk your way through.',
    hpMul: 1.5, dmgMul: 1.7, windupMul: 0.86, cooldownMul: 0.8, regenMul: 0.9, aggroMul: 1.15
  }
};

export const CHAPTERS = {
  interior: { kicker: 'Prologue', title: 'The Crooked House', sub: 'A crooked house. Two cups. One small bed nobody remembers making.', theme: 'prologue' },
  hubPrologue: { kicker: 'Prologue', title: 'The Crooked House', sub: 'The door is at your back. The tournament is at your feet.', theme: 'hub' },
  hub: { kicker: 'Between Dreams', title: 'The Crooked House', sub: 'It grew another room while you were away. It always does.', theme: 'hub' },
  realm1: { kicker: 'Realm I', title: 'Moonflower Meadows', sub: 'Where the lanterns are polite and the moths are not.', theme: 'realm1' },
  realm2: { kicker: 'Realm II', title: "The Witch's Kitchen", sub: 'Mind the soup. It remembers you.', theme: 'realm2' },
  realm3: { kicker: 'Realm III', title: 'The Bone Orchestra', sub: 'The fourth movement is new. Nobody knows who wrote it.', theme: 'realm3' },
  realm4: { kicker: 'Realm IV', title: 'The Biting Garden', sub: 'Every flower here has a mother. Be careful where you step.', theme: 'realm4' },
  realm5: { kicker: 'Realm V', title: 'Pinewood Night Market', sub: 'Everything is for sale. Some things are only for remembering.', theme: 'realm5' },
  finale: { kicker: 'Finale', title: 'The Face of the Moon', sub: 'Every champion gets one wish. Nobody remembers a past winner.', theme: 'finale' }
};

export const HATS = [
  { id: 'bedcap', name: 'Bedcap of Small Hours', icon: 'hat', color: '#3947b8', accent: '#ffd166', source: 'The Crooked House', effect: '+10 health. It still smells of a dream.', short: '+10 health' },
  { id: 'dandelion', name: 'Dandelion Crown', icon: 'hat', color: '#93c534', accent: '#fff1a8', source: 'The Crooked House garden', effect: 'You walk 12% faster. Pollen follows you like a small parade.', short: '+12% speed' },
  { id: 'lamplighter', name: "Lamplighter's Cap", icon: 'hat', color: '#d9862f', accent: '#ffe9a8', source: 'A hidden islet in Moonflower Meadows', effect: 'Starburst costs 25% less magic.', short: 'Starburst costs 25% less' },
  { id: 'mothkeeper', name: "Moth-Keeper's Hood", icon: 'hat', color: '#8d68cf', accent: '#f0d5ff', source: 'A favour for Mottle', effect: '+12 maximum magic. Soft enough for moths to land on.', short: '+12 magic' },
  { id: 'souffle', name: 'Soufflé Crown', icon: 'hat', color: '#f0c98e', accent: '#c9506b', source: 'A favour for Barmy', effect: 'Red potions also restore 18 magic.', short: 'Red potions feed magic' },
  { id: 'potlid', name: 'Copper Pot Lid', icon: 'hat', color: '#b96b3f', accent: '#ffd166', source: 'High pantry in the Witch\'s Kitchen', effect: 'Charged staff shots deal 30% more damage.', short: 'Charged shots +30%' },
  { id: 'conductor', name: "Conductor's Tricorne", icon: 'hat', color: '#262657', accent: '#ffd166', source: 'A favour for Tibby', effect: 'Echo costs 40% less magic.', short: 'Echo costs 40% less' },
  { id: 'bonechina', name: 'Bone China Bow', icon: 'hat', color: '#efe3ca', accent: '#c92f4a', source: 'Behind the organ in the Bone Orchestra', effect: '+10 maximum magic, and a very faint clinking when you nod.', short: '+10 magic' },
  { id: 'gardenparty', name: 'Garden Party Hat', icon: 'hat', color: '#d64b64', accent: '#b8ff38', source: 'A favour for Radish', effect: 'Lullaby reaches 3 metres farther.', short: 'Lullaby +3m' },
  { id: 'beesbonnet', name: "Bee's Bonnet", icon: 'hat', color: '#e6b52f', accent: '#2a1a0c', source: 'Deep in the Biting Garden', effect: 'Bramble holds enemies 2 seconds longer.', short: 'Bramble lasts longer' },
  { id: 'maskedmask', name: 'Masked Mask', icon: 'hat', color: '#6c3eb8', accent: '#9ff2d2', source: 'A favour for Madame Moss', effect: 'You earn 20% more moon tokens from every purse.', short: '+20% moon tokens' },
  { id: 'nightcap', name: 'Night Market Nightcap', icon: 'hat', color: '#1c2557', accent: '#ff6a7f', source: 'The broken pier in Pinewood', effect: "Nib's prices are another 10% lower. He insists he does not know why.", short: "Nib's prices -10%" },
  { id: 'remembering', name: 'Remembering Ribbon', icon: 'hat', color: '#f29ab5', accent: '#ffe9a8', source: 'A quiet corner of the Moon', effect: 'Remember costs 30% less magic.', short: 'Remember costs 30% less' },
  { id: 'wrenscarf', name: "Wren's Spare Scarf", icon: 'hat', color: '#c23b3b', accent: '#ffd166', source: 'The path to the Moon', effect: '+18 maximum health. One end is frayed. The other is tied in a very serious knot.', short: '+18 health' },
  { id: 'merchantscap', name: "Merchant's Spare Cap", icon: 'hat', color: '#9a2f45', accent: '#ffd166', source: "Nib's stall", effect: 'Magic returns 20% faster.', short: '+20% magic recovery' }
];

export const DRAWINGS = [
  {
    id: 'drawing1', realm: 'realm1', title: 'The House That Held Us',
    caption: 'A crooked house with smoke coming out sideways like a question mark. Two stick figures stand in the doorway, one tall with a wonky hat, one small with stars in her pockets. In the window, a second, smaller bed. Under it, in careful pencil: “Pip says he only needs one. I am keeping mine here anyway.”',
    sign: 'Wren, aged 9¾ (and a bit)'
  },
  {
    id: 'drawing2', realm: 'realm2', title: 'Soup for Two',
    caption: 'A table with two bowls and one enormous pot. A small figure in a tall hat is ladling soup into the air, where a third, emptier chair sits. Someone has written along the tablecloth: “He always sets three places now. I think he forgets who the third one is. I don’t.”',
    sign: 'Wren, after supper'
  },
  {
    id: 'drawing3', realm: 'realm3', title: 'The Wizard’s Recital',
    caption: 'A stage made of rib bones. The tall-hatted wizard conducts a flock of stars with his crooked staff while an orchestra of skeletons tries not to giggle. One violinist at the front is smiling so hard his jaw has come loose. “That is Uncle Rosin,” an arrow says. “He plays the part where I come in.”',
    sign: 'Wren, with three stars'
  },
  {
    id: 'drawing4', realm: 'realm4', title: 'Where the Stars Grow',
    caption: 'A garden of enormous flowers, every one with neat little teeth. A tiny figure in a red scarf waters one seedling with a thimble. Beneath, in green crayon: “The Queen says forgotten things grow here. I planted a star so it would not be forgotten. Please water it, Pip. Not too much.”',
    sign: 'Wren, gardener (temporary)'
  },
  {
    id: 'drawing5', realm: 'realm5', title: 'Remember Me on Tuesday',
    caption: 'A night market under a huge moon with green cat eyes. Two figures hold hands beneath the lanterns: an old wizard and a girl whose pockets are full of light. At the bottom, pressed hard enough to tear the paper: “It is all right if you forget for a while. But remember me on Tuesday. I will keep the star warm.”',
    sign: 'Wren. Always Wren.'
  }
];

export const CHARACTERS = {
  nib: {
    name: 'Nib', title: 'Goblin Merchant', color: '#f28f4a', sigil: '☽',
    want: 'To buy something nobody has ever put a price on.',
    secret: 'He remembers every winner of the tournament. Pip is his best customer, and he has been keeping the same spare cap warm for years.',
    cursed: '“You have got that look again. The one where your eyes shine like a lamp with no oil. I can do you a discount. I will not do you a cure.”',
    ambient: '“Honest prices! Everything is exactly worth what I say it is.”',
    talks: [
      {
        minStage: 0,
        lines: [
          ['Nib', 'Pip Ambercap! My favourite customer. Do not look so surprised. You are everybody\'s favourite customer eventually.'],
          ['Pip', 'Do I owe you money, Nib?'],
          ['Nib', 'You owe me a story. But I never lie, so I will say only this: you always buy the blue one, you always haggle badly, and you always come back.']
        ]
      },
      {
        minStage: 1,
        lines: [
          ['Nib', 'A new room on the house already? They do grow up fast when you are not looking.'],
          ['Pip', 'I do not remember building it.'],
          ['Nib', 'I never said you built it. I said it grew. There is a difference, and I am leaving half of it out.']
        ]
      },
      {
        minStage: 3,
        lines: [
          ['Nib', 'A girl used to set up a stall beside mine. Sold drawings. Terrible business sense. Gave most of them away.'],
          ['Pip', 'What was her name?'],
          ['Nib', '...I have taken an oath not to say things people are not ready to hear. It is very inconvenient for a merchant. Her drawings were signed, anyhow.']
        ]
      }
    ]
  },
  vael: {
    name: 'Sir Vael', title: 'The Silver Knight', color: '#c9d4ec', sigil: '⚔',
    want: 'To go home.',
    secret: 'He has lost the tournament so many times that home has forgotten his face. He keeps fighting because he is afraid that stopping means he was never there at all.',
    cursed: '“Your eyes are doing the glowing thing, wizard. I have seen it before. It is usually followed by a very long night.”',
    ambient: '“I am polishing my armour. It is the only thing that still fits.”',
    talks: [
      {
        minStage: 1,
        lines: [
          ['Sir Vael', 'You fight the same way every time. Left foot first, staff a little crooked, apologising with your eyebrows.'],
          ['Pip', 'Every time?'],
          ['Sir Vael', 'Do not make me count. It is a large number, and it makes my helmet feel tight.']
        ]
      },
      {
        minStage: 3,
        lines: [
          ['Sir Vael', 'I had a house once. White stones, a red door, a pear tree that hated me. I cannot remember the road back. The Moon keeps my chair warm instead.'],
          ['Pip', 'That is kind of it.'],
          ['Sir Vael', 'It is not. Kindness lets you leave.']
        ]
      },
      {
        minStage: 5,
        lines: [
          ['Sir Vael', 'I found a return ticket once, you know. A little cardboard thing. One way. Do you know what I did with it?'],
          ['Pip', 'You used it?'],
          ['Sir Vael', 'I put it in my helmet and pretended not to see it. If I go home and nobody knows me, I would rather stay here and be beaten by you. At least here it is personal.']
        ]
      }
    ]
  },
  brindle: {
    name: 'Mother Brindle', title: 'The Yellow-Eyed Witch', color: '#ffd84a', sigil: '✹',
    want: 'To cook her lost child back to life.',
    secret: 'Her recipe calls for a memory, not a list of ingredients. She knows it will not bring Ada back. She cooks it anyway, because stopping would mean the kitchen goes quiet.',
    cursed: '“Sit down, duck. You have that hollow look. I could make you soup for it, but you would only forget to eat it.”',
    ambient: '“Mind the pot. It bites back when the broth is shy.”',
    talks: [
      {
        minStage: 2,
        lines: [
          ['Mother Brindle', 'Back again, Pip Ambercap. You were late for supper last time too. Sat right there and let my soup go cold.'],
          ['Pip', 'I have never sat at this table.'],
          ['Mother Brindle', 'Not this table. The one before. Tuesdays. You always took two bowls and never explained the second one.']
        ]
      },
      {
        minStage: 3,
        lines: [
          ['Mother Brindle', 'My Ada loved soup with too much pepper. I have been trying to cook her back to life for longer than I can count.'],
          ['Pip', 'Does it work?'],
          ['Mother Brindle', 'The broth remembers her. The chair does not. I keep stirring because the day I stop, the kitchen goes quiet, and I do not like quiet kitchens.']
        ]
      },
      {
        minStage: 4,
        lines: [
          ['Mother Brindle', 'You have lost someone, duck. I can smell it on you, like burnt sugar.'],
          ['Pip', 'I do not remember losing anyone.'],
          ['Mother Brindle', 'That is the worst way to lose someone. You keep reaching for a cup that is not on the shelf.']
        ]
      }
    ]
  },
  fiddler: {
    name: 'The Fiddler', title: 'A Cheerful Skeleton', color: '#b8ff38', sigil: '♪',
    want: 'To finish the song.',
    secret: 'His name is Aubrey. Wren called him Uncle Rosin. He keeps playing because the last note is a rest, and he is afraid of what he will hear in it.',
    cursed: '“Oho! There is a green tune in your ribs, friend! I can hear it from here. Careful, or it will learn the words.”',
    ambient: '“Doo-dle-oo! That one was for you. The next one is also for you. They are all for you, really.”',
    talks: [
      {
        minStage: 3,
        lines: [
          ['The Fiddler', 'You came back! You always come back! I wrote you a jig about it. It is mostly in the key of “oh no”.'],
          ['Pip', 'Have we met?'],
          ['The Fiddler', 'Met? You requested the same song seventeen times! I do not mind. It is a good song. It has a rest at the end. I never play the rest.']
        ]
      },
      {
        minStage: 4,
        lines: [
          ['The Fiddler', 'Do you know why I rattle so, wizard? Bones are only a rhythm with opinions.'],
          ['Pip', 'And the song?'],
          ['The Fiddler', 'If I stop playing, I will have to hear who is not clapping. I am not ready for that much quiet.']
        ]
      },
      {
        minStage: 5,
        lines: [
          ['The Fiddler', 'A small critic used to sit on my music stand. Called me Uncle Rosin. Drew stars in the margins of my sheet music.'],
          ['Pip', 'What happened to her?'],
          ['The Fiddler', 'She asked me to teach her the rest at the end. I said I did not know how. I am still working on it, Pip. I am still working on it.']
        ]
      }
    ]
  },
  rootqueen: {
    name: 'The Root Queen', title: 'Mother of the Skull Flowers', color: '#ff7b8e', sigil: '✿',
    want: 'To keep her seedlings safe.',
    secret: 'Her flowers grow from things people forgot. Wren planted the very first seedling and asked the Queen to keep it watered.',
    cursed: '“Your roots are showing, little wizard. They are tangled. Something down there is trying to grow back.”',
    ambient: '“Shh. The seedlings are dreaming. They dream of whoever planted them.”',
    talks: [
      {
        minStage: 4,
        lines: [
          ['The Root Queen', 'You walk through my garden as if you have done it before. You have. You stepped over that root the same way. Twice.'],
          ['Pip', 'I am sorry about the flowers.'],
          ['The Root Queen', 'You did not hurt them. You only woke them. They bite because they are frightened. Everything small bites when it is frightened.']
        ]
      },
      {
        minStage: 5,
        lines: [
          ['The Root Queen', 'Every seed here is a forgotten thing. A name. A Tuesday. A song someone could not bear to finish. I do not attack travellers, wizard. I stand in front of my children.'],
          ['Pip', 'What do they grow into?'],
          ['The Root Queen', 'Whatever the person who remembers them decides. Usually flowers. Sometimes stars.']
        ]
      },
      {
        minStage: 5,
        lines: [
          ['The Root Queen', 'The first seedling was brought to me by a girl with starry pockets. She asked me to keep it safe until someone came back for it.'],
          ['Pip', 'Did someone come back?'],
          ['The Root Queen', 'You are standing on his foot.']
        ]
      }
    ]
  },
  moon: {
    name: 'The Moon', title: 'Host of the Tournament', color: '#a6ff7a', sigil: '☾',
    want: 'A champion who stays. A story it has not heard before.',
    secret: 'It is lonely. It cannot make sorrow of its own, so it built a tournament to keep Pip coming back to the edge of remembering Wren. It thinks this is the same thing as being loved.',
    cursed: '“Oh, little champion. Your eyes are catching my light. I do like it when you shine. It means you are nearly empty again.”',
    ambient: '“Every night, a champion. Every night, a wish. Do stay a while.”',
    talks: [
      {
        minStage: 0,
        lines: [
          ['The Moon', 'You never look up first. You always look at your boots, then the lanterns, then me. Then you say: “Oh. It is you.”'],
          ['Pip', 'It is you.'],
          ['The Moon', 'There! Word for word. I could set my tides by you.']
        ]
      },
      {
        minStage: 0,
        lines: [
          ['The Moon', 'Do you know what I like best about champions? Hope. It is so warm and so easy to forget.'],
          ['Pip', 'What do you give them?'],
          ['The Moon', 'One wish. Exactly one. And then, my dear Pip, I give them the next tournament.']
        ]
      },
      {
        minStage: 0,
        lines: [
          ['The Moon', 'You wished for forgetting. It was such a large wish, it took all night. I ate every crumb of the sorrow you left behind, and I have saved you a place every night since.'],
          ['Pip', 'That is not a gift.'],
          ['The Moon', 'It is the only gift I know how to keep.']
        ]
      }
    ]
  },
  wren: {
    name: 'Wren', title: 'The Apprentice', color: '#ffd166', sigil: '✦',
    want: 'To stay with Pip. To be remembered.',
    secret: 'She made the Moon promise to keep Pip safe, and asked it not to tell him. She became the smallest star in the sky so that he would always have someone to wish on.',
    cursed: '“Your eyes look like the Moon\'s when you drink those. I do not think she likes sharing the shine.”',
    ambient: '“I kept the star warm, Pip. I told you I would.”',
    talks: [
      {
        minStage: 0,
        lines: [
          ['Wren', 'You are late, you know. I have been holding this star for simply ages. It is heavy. It has your name on it.'],
          ['Pip', 'Wren...'],
          ['Wren', 'You made the bed in the morning and forgot it by lunch. That is all right. I made the smaller one. I knew you would want somewhere to put me.']
        ]
      },
      {
        minStage: 0,
        lines: [
          ['Wren', 'The Moon asked what I wanted. I said I wanted to stay. She said staying was very expensive. So I said: make me a star then, and I will stay for free.'],
          ['Pip', 'That was not a good bargain.'],
          ['Wren', 'It was a brilliant bargain. Stars get to watch everything. I saw you win four times. You always look surprised.']
        ]
      },
      {
        minStage: 0,
        lines: [
          ['Wren', 'I am not cross about the forgetting. You were so sad your beard went grey overnight, and it was already grey.'],
          ['Pip', 'I wished to forget you.'],
          ['Wren', 'You wished to stop hurting. That is different. I only wish you had let me do some of the hurting with you. I was very good at it.']
        ]
      }
    ]
  }
};

export const QUESTS = {
  mottle: {
    npc: 'Mottle', realm: 'realm1', title: 'The Lost Moth', itemName: 'Mottle\'s Tin Bell', itemPos: [-7.2, 14.6, 1.0], npcPos: [5.4, 12.0],
    want: 'Her tin bell, lost by the pond. It went “tink” and then it went away.',
    start: [
      ['Mottle', 'Oh! Oh. You are a wizard, are you not? You have the hat. And the beard. And the look of someone who has lost something.'],
      ['Pip', 'How can you tell?'],
      ['Mottle', 'You are patting your pockets. I lost my tin bell by the pond. It went “tink”, and then it went away. Will you look?']
    ],
    remind: [['Mottle', 'It went “tink” by the pond. West side. I would come too, but my wings are shy.']],
    found: [['Mottle', 'My bell! Oh, it still says “tink”! You are exactly the wizard I hoped you were.']],
    done: [['Mottle', 'I shall ring it whenever the moon is late. It is never late, but it is nice to be ready.']]
  },
  barmy: {
    npc: 'Barmy', realm: 'realm2', title: 'A Warm Something', itemName: 'Warm Milk', itemPos: [-11.4, 5.6, 1.0], npcPos: [7.8, 9.0],
    want: 'A cup of warm milk. Being a sourdough starter is drafty work.',
    start: [
      ['Barmy', 'Psst. Down here. In the crock. I am a sourdough starter and I am extremely cold, and Mother Brindle has been cooking the same soup for years.'],
      ['Pip', 'Do you want to be baked?'],
      ['Barmy', 'Good heavens, no. I want a cup of warm milk. There is a bottle on the west spice shelf. Then I want a nap. Then maybe a second nap.']
    ],
    remind: [['Barmy', 'Warm milk. West spice shelf. I can feel myself going flat just talking about it.']],
    found: [['Barmy', 'Milk! Warm milk! Oh, I am rising. I am rising, Pip! Do not tell the oven.']],
    done: [['Barmy', 'I have decided to live here on this counter. A starter must have a purpose. Mine is to be warm.']]
  },
  tibby: {
    npc: 'Tibby', realm: 'realm3', title: 'A Small Lump of Rosin', itemName: 'Lump of Rosin', itemPos: [-8.2, 12.1, 1.0], npcPos: [6.5, 9.6],
    want: 'Her rosin. The Fiddler cannot play without it, and she has a solo coming up in approximately four hundred years.',
    start: [
      ['Tibby', 'Psst, wizard! I am Tibby. I am a page. A musical page. I turn pages, mostly, when the wind is helpful.'],
      ['Pip', 'You seem worried, Tibby.'],
      ['Tibby', 'I lost the Fiddler\'s rosin. It is a little lump of tree gum. He gets squeaky without it. I left it near the tall pillar on the west side.']
    ],
    remind: [['Tibby', 'West pillar. Small lump of tree gum. It looks like a raisin that has made poor choices.']],
    found: [['Tibby', 'That is it! Oh, thank the orchestra. You are very kind for someone with such a tall hat. May I borrow some?']],
    done: [['Tibby', 'The next movement goes “scritch, scritch, squeak, WHEE”. I am very nervous. I have never been a whole movement before.']]
  },
  radish: {
    npc: 'Radish', realm: 'realm4', title: 'The Very Shy Radish', itemName: 'Soft Leaf Blanket', itemPos: [-10.1, 8.6, 1.0], npcPos: [5.8, 10.5],
    want: 'A soft leaf blanket. The other vegetables keep looking at it.',
    start: [
      ['Radish', 'Oh! Do not eat me. I am Radish. I am mostly radish. There is a bit of turnip in there somewhere, on my mother\'s side.'],
      ['Pip', 'I will not eat you. I am Pip.'],
      ['Radish', 'Pip! The flowers said a wizard would come and stand on them. Not you, surely? You have kind knees. Could you fetch me a soft leaf blanket? There is one under the west fern. The other vegetables keep looking at me.']
    ],
    remind: [['Radish', 'Under the west fern. It is big and green and smells of nap. I would go myself, but I am frightened of the flowers. They have teeth, Pip.']],
    found: [['Radish', 'A blanket! Oh, it is so soft. I am going to be so brave under this. Thank you, Pip.']],
    done: [['Radish', 'I have named the blanket Sir Soft. We are going to open a very small restaurant for vegetables who do not wish to be in soup.']]
  },
  moss: {
    npc: 'Madame Moss', realm: 'realm5', title: 'A Button, A Small Emergency', itemName: 'Loose Button', itemPos: [-10.6, 4.6, 1.0], npcPos: [8.0, 8.2],
    want: 'A spare button. One of her thousand masks has lost its smile button.',
    start: [
      ['Madame Moss', 'Cherie! Stand still. Your face is almost a mask already. Do not take that as a compliment; I sell masks.'],
      ['Pip', 'I am looking for the Night Auction.'],
      ['Madame Moss', 'And I am looking for a button. Midnight blue, about the size of a lentil. It fell off my smiling mask. It rolled west, toward the pickled onion stall. Fetch it and I shall tell you something useful.']
    ],
    remind: [['Madame Moss', 'A button, cherie. Midnight blue. West side, near the pickled things. It is the only thing in this market that is not for sale.']],
    found: [['Madame Moss', 'There it is! Oh, you darling dusty wizard. Hold still. I am putting a hat on you. No arguments. It suits you terribly.']],
    done: [['Madame Moss', 'The Auctioneer has no face at all, and he collects other people\'s. When you face him, remember: a mask is only a door you can open from the inside.']]
  }
};

export const SHOP_ITEMS = [
  { id: 'red', name: 'Red Potion', kind: 'potion', potion: 'red', base: 2, icon: 'potion', color: '#ff5d6f', desc: 'Restores health. Each sip borrows a little warmth from somewhere else.' },
  { id: 'blue', name: 'Blue Potion', kind: 'potion', potion: 'blue', base: 2, icon: 'potion', color: '#6fb8ff', desc: 'Restores magic. Tastes of cold lightning and pennies.' },
  { id: 'green', name: 'Green Potion', kind: 'potion', potion: 'green', base: 3, icon: 'potion', color: '#a9f23c', desc: 'Green things glow for a while. The nearest secrets whisper where they are.' },
  { id: 'merchantscap', name: "Merchant's Spare Cap", kind: 'hat', base: 7, icon: 'hat', color: '#ffd166', desc: 'A very good hat Nib has been saving for you. Magic returns 20% faster.' },
  { id: 'moonthread', name: 'Moon Thread', kind: 'charm', base: 6, icon: 'star', color: '#c8b2ff', desc: 'Sewn inside your sleeve: +12 maximum magic, permanently.' },
  { id: 'luckybutton', name: 'Lucky Button', kind: 'charm', base: 5, icon: 'heart', color: '#ff8b9a', desc: 'It is just a button. You feel luckier. +10 maximum health, permanently.' },
  { id: 'counterfeit_map', name: 'Counterfeit Map', kind: 'map', base: 4, icon: 'scroll', color: '#a9f23c', desc: 'Badly drawn, but helpful. The nearest secrets glow green for 45 seconds.' }
];

export const ENEMY_CONFIGS = {
  mothkin: {
    name: 'Mothkin', model: 'mothkin', hp: 44, poise: 3, dmg: 10, speed: 2.5, windup: 1.15, kind: 'lob', radius: 1.65, range: 6.2, aggro: 8.5, scale: 0.82,
    alt: { kind: 'volley', chance: 0.4, count: 2, color: '#d9b8ff' },
    calm: 'You dust its wings and point at the Moon. It decides to follow that instead.'
  },
  thornling: {
    name: 'Thornling', model: 'thornling', hp: 56, poise: 3, dmg: 12, speed: 2.1, windup: 1.08, kind: 'slam', radius: 2.4, range: 2.8, aggro: 7.5, scale: 0.9,
    calm: 'You untangle its thorns with two fingers. It rolls off to pollinate something.'
  },
  potboggart: {
    name: 'Pot-Boggart', model: 'potboggart', hp: 60, poise: 3, dmg: 11, speed: 1.9, windup: 1.18, kind: 'lob', radius: 1.8, range: 6.4, aggro: 8.5, scale: 0.95,
    alt: { kind: 'burst', chance: 0.4, color: '#ffb347' },
    calm: 'You blow on its broth and wipe its rim. It simmers down.'
  },
  spoonimp: {
    name: 'Spoon Imp', model: 'spoonimp', hp: 48, poise: 3, dmg: 11, speed: 2.6, windup: 1.0, kind: 'slash', radius: 2.1, range: 2.7, aggro: 8.0, scale: 0.86,
    calm: 'You tell it the soup is already perfect. It bursts into tears and leaves.'
  },
  rattlebones: {
    name: 'Rattling Cellist', model: 'rattlebones', hp: 58, poise: 3, dmg: 12, speed: 2.0, windup: 1.18, kind: 'volley', count: 3, color: '#b8ff38', radius: 1.75, range: 6.6, aggro: 9.0, scale: 0.88,
    calm: 'You applaud between movements. It takes a bow and falls apart, politely.'
  },
  marrowmutt: {
    name: 'Marrow Mutt', model: 'marrowmutt', hp: 64, poise: 4, dmg: 13, speed: 3.0, windup: 1.02, kind: 'pounce', radius: 2.2, range: 5.6, aggro: 8.2, scale: 0.9,
    calm: 'You scratch behind its ear. It was only guarding its own tail.'
  },
  skullflower: {
    name: 'Skullflower', model: 'skullflower', hp: 72, poise: 4, dmg: 13, speed: 1.6, windup: 1.2, kind: 'line', radius: 1.95, range: 6.8, aggro: 8.8, scale: 0.95,
    calm: 'You hum two bars. Its petals close like a sleepy eye.'
  },
  briarling: {
    name: 'Briarling', model: 'thornling', hp: 68, poise: 4, dmg: 14, speed: 2.25, windup: 1.05, kind: 'slam', radius: 2.5, range: 3.0, aggro: 8.0, scale: 1.05,
    alt: { kind: 'slash', chance: 0.4 },
    calm: 'You find the ticklish spot under its chin. It giggles itself into a hedge.'
  },
  maskrow: {
    name: 'Maskrow', model: 'maskrow', hp: 72, poise: 4, dmg: 14, speed: 2.3, windup: 1.12, kind: 'volley', count: 3, color: '#dfb8ff', radius: 1.85, range: 6.8, aggro: 9.0, scale: 0.9,
    calm: 'You swap its mask for a smile. It flies off wearing it.'
  },
  lanternwisp: {
    name: 'Lantern Wisp', model: 'lanternwisp', hp: 62, poise: 3, dmg: 14, speed: 2.0, windup: 1.15, kind: 'burst', radius: 2.6, range: 3.2, aggro: 8.0, scale: 0.9,
    calm: 'You cup its flame and set it on the Moon\'s path home.'
  }
};

export const ENDINGS = {
  loop: {
    id: 'loop', kicker: 'Ending · The Kindest Lie', title: 'The Smaller Bed',
    sub: 'You wished to forget again. The Moon kept its promise and its appetite.',
    glyph: '☾',
    text: 'You wake in the Crooked House. The kettle is singing. Two cups wait on the table, and one of them is very small. You cannot think why it makes your chest ache.\n\nOutside, the Moon is already announcing tonight\'s tournament. You pick up your hat and hurry out. You do not notice that you leave the small cup untouched.\n\nSomewhere above the clouds, a small shadow holding a star sits on the chimney and waits for Tuesday. She is very patient. She has had practice.',
    secret: false
  },
  trade: {
    id: 'trade', kicker: 'Ending · The Trade', title: 'The New Moon',
    sub: 'You took the Moon\'s place so the others could go home.',
    glyph: '☽',
    text: '“Let them go,” you say. “I will hold the sky.”\n\nThe Moon blinks. It has not been offered this before. It steps down out of the dark like a tired actor leaving a stage, and the weight of every forgotten night settles onto your shoulders. It is lighter than you expected. Sorrow is like that, once you stop running from it.\n\nBelow, in the Crooked House, a kettle sings. Mother Brindle sets a third bowl. The Fiddler plays the rest at last. Sir Vael hangs his sword by the door and sleeps. The Moon watches from its new place above your shoulder, quiet and a little shy, like a guest who has finally been asked to stay.\n\nEvery night, a small old wizard with a tall hat looks down over five dreaming realms and keeps them safe. Sometimes a small shadow with a star in each pocket comes to sit beside him. They do not speak. They do not need to.',
    secret: false
  },
  release: {
    id: 'release', kicker: 'Ending · Remember', title: 'The Keeper of Small Things',
    sub: 'You wished for Wren to come home. The Moon could not give her back. You remembered her anyway.',
    glyph: '✦',
    text: '“I wish for Wren to come home,” you say, and the whole sky holds its breath.\n\nThe Moon opens its green eyes very wide. For once, it has no trick to offer. It has never learned how to give a star back once it has been eaten. “I cannot,” it says. “I am sorry, Pip. I truly cannot.”\n\n“Then I will do it myself,” you say. You say her name out loud, all the way through, the way she used to say yours. Wren. Your apprentice. Your friend. The girl with stars in her pockets, a red scarf, and a smaller bed.\n\nThe tournament does not restart. The Crooked House settles around you like a held breath let go. In the morning there is a drawing on the table that you did not put there, and for the first time in a hundred nights, you remember the person who drew it. You set out two cups. You do not forget who the second one is for.',
    secret: false
  },
  unforgotten: {
    id: 'unforgotten', kicker: 'Secret Ending · All Five Drawings', title: 'The Unforgotten',
    sub: 'You kept the sorrow, broke the cycle, and planted a moonflower for Wren.',
    glyph: '✧',
    text: '“I wish that we all remember,” you say. “Me. You. Everyone you kept. We will carry our own sorrows now.”\n\nThe Moon flares green. For a moment it is only a frightened face in the dark, older than the sky and very tired of being alone. Then it laughs (a huge, rusty, relieved sort of laugh) and lets the forgotten things go.\n\nWren steps out of the air with a star in each pocket and soup on her sleeve. In Moonflower Meadows, Mottle\'s bell rings. In the kitchen, Mother Brindle sets a third bowl on the table and, for once, remembers who it is for. The Fiddler plays the rest at the end of his song: two bars of quiet, and then everybody clapping. On the market road, Sir Vael takes the first step toward a white house with a red door.\n\nNobody remembers a past winner, because there is no next tournament. Only a crooked house above the clouds, a fire in the grate, and a smaller bed that is finally slept in.\n\nIn the morning, everyone wakes. Pip plants a moonflower by the smaller bed. It opens its petals toward a sky that is only sky, and he says her name to it: Wren.',
    secret: true
  }
};
