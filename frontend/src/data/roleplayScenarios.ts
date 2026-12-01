import type { RoleplayScenario } from '../types';

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'rp-sour-lemon',
    title: 'Pure Sour Lemon',
    emoji: '🍋',
    characterName: 'Dr. Synapse',
    characterRole: 'Human Body Lab Lead',
    scienceDomain: 'Chemistry & Sensory Reflex',
    variation: 'act',
    promptStory:
      'Imagine you just took a giant sip of pure, un-sweetened sour lemon juice! Show me your instant face and hand reaction!',
    poseCue: 'Scrunch your nose, pucker your lips, squeeze your eyes shut, or clutch your cheeks.',
    targetKeywords: ['sour', 'lemon', 'grimace', 'pucker', 'scrunch', 'squint', 'wince', 'citrus'],
    scienceTitle: 'Why Do We Grimace at Sour Foods?',
    scienceExplanation:
      'Lemon juice has citric acid (pH ~2). Sour taste buds and your trigeminal nerve alert your brainstem to potential acidity—triggering an involuntary grimace to stop you from swallowing more and flooding your mouth with saliva to dilute the acid!',
    quizQuestion: 'Quick Bio-Quiz: Why does your mouth suddenly fill with saliva when eating something super sour?',
    quizOption1: 'To dilute and wash away the acid',
    quizOption2: 'To cool down your taste buds',
    quizCorrectOption: 1,
    quizExplanation: 'Saliva is slightly alkaline/buffering, so your salivary glands flood your mouth to neutralize and dilute strong acids!',
  },
  {
    id: 'rp-spicy-chili',
    title: 'Super Spicy Chili',
    emoji: '🌶️',
    characterName: 'Chef Kelvin',
    characterRole: 'Biochemistry Kitchen',
    scienceDomain: 'Neuroscience & Receptors',
    variation: 'act',
    promptStory:
      'Whoa—you accidentally bit into a fiery bird’s-eye chili! Act out the spicy heat hitting your tongue!',
    poseCue: 'Open your mouth, fan air toward your tongue with your hand, widen your eyes, or pant.',
    targetKeywords: ['spicy', 'hot', 'chili', 'fan', 'pant', 'mouth open', 'burn', 'tongue'],
    scienceTitle: 'Why Does Spicy Food Feel Literally Hot?',
    scienceExplanation:
      'Chilies contain capsaicin, a chemical that locks onto TRPV1 heat receptors on your tongue—the exact same sensors that warn you about boiling water! Your brain gets tricked into thinking your mouth is on fire, triggering fanning, sweating, and watering eyes.',
    quizQuestion: 'Bio-Quiz: Which molecule tricks your brain into thinking chili peppers are physically hot?',
    quizOption1: 'Capsaicin triggering heat receptors',
    quizOption2: 'Citric acid freezing cold nerves',
    quizCorrectOption: 1,
    quizExplanation: 'Capsaicin activates TRPV1 thermal receptors, fooling your nervous system into feeling heat without an actual temperature rise.',
  },
  {
    id: 'rp-stinky-beaker',
    title: 'Stinky Lab Beaker',
    emoji: '🤢',
    characterName: 'Inspector Zara',
    characterRole: 'Chemistry Forensics',
    scienceDomain: 'Olfactory Defense',
    variation: 'act',
    promptStory:
      'Phew! You just popped open a test tube of rotten-egg sulfur gas in the lab! Show your immediate reaction!',
    poseCue: 'Wrinkle your nose, pinch your nose shut, or wave your hand in front of your face.',
    targetKeywords: ['stink', 'smell', 'disgust', 'pinch', 'nose', 'wave', 'gross', 'wrinkle'],
    scienceTitle: 'Why Do We Wrinkle Our Nose at Bad Smells?',
    scienceExplanation:
      'Disgust is an ancient survival reflex! When olfactory receptors detect sulfur or decay molecules, your brain wrinkles your nose to narrow your nostrils, raises your upper lip, and tells your hand to wave fumes away—blocking harmful gases before you breathe deeper.',
    quizQuestion: 'Bio-Quiz: Why does wrinkling your nose help when you smell something foul?',
    quizOption1: 'It narrows nostrils to block fumes',
    quizOption2: 'It makes smells stronger to test them',
    quizCorrectOption: 1,
    quizExplanation: 'Scrunching the bridge of your nose physically restricts airflow into the nasal cavity, reducing exposure to potential toxins.',
  },
  {
    id: 'rp-freezing-ice',
    title: 'Freezing Ice Block',
    emoji: '🧊',
    characterName: 'Dr. Synapse',
    characterRole: 'Human Body Lab Lead',
    scienceDomain: 'Thermoregulation',
    variation: 'act',
    promptStory:
      'Brrr! You just grabbed a giant block of dry ice in a polar research station without gloves! Act out the freezing chill!',
    poseCue: 'Hug your shoulders tight, shiver, clench your jaw, or blow warm air on your hands.',
    targetKeywords: ['cold', 'freeze', 'shiver', 'hug', 'chill', 'ice', 'tremble'],
    scienceTitle: 'Why Do Humans Shiver & Hug Tight in the Cold?',
    scienceExplanation:
      'Cold thermoreceptors in your skin signal your hypothalamus (your body’s thermostat). To protect your vital organs, your brain orders skeletal muscles to contract rapidly (shivering) to burn energy into heat, while pulling arms close shrinks surface area heat loss.',
    quizQuestion: 'Bio-Quiz: Which part of your brain acts like a thermostat and triggers shivering?',
    quizOption1: 'The Hypothalamus',
    quizOption2: 'The Eardrum',
    quizCorrectOption: 1,
    quizExplanation: 'The hypothalamus monitors blood and skin temperature and triggers shivering and blood-vessel constriction when you get cold.',
  },
  {
    id: 'rp-loud-pop',
    title: 'Sudden Balloon Pop',
    emoji: '💥',
    characterName: 'Dr. Synapse',
    characterRole: 'Human Body Lab Lead',
    scienceDomain: 'Reflexes & Adrenaline',
    variation: 'act',
    promptStory:
      'BANG! A giant balloon just exploded right behind you! Freeze your split-second startle reaction!',
    poseCue: 'Widen your eyes, raise your eyebrows, gasp, and throw your hands up defensively.',
    targetKeywords: ['shock', 'surprise', 'startle', 'wide eyes', 'gasp', 'hands up', 'scared'],
    scienceTitle: 'Why Do Our Eyes Widen When Startled?',
    scienceExplanation:
      'Your amygdala fires a startle reflex in under 50 milliseconds—faster than conscious thought! Raising your eyebrows and widening your eyes lets more light hit your retina to scan for danger, while raising your hands shields your head and neck.',
    quizQuestion: 'Bio-Quiz: Why do your eyes automatically open wide when you hear a sudden loud bang?',
    quizOption1: 'To take in more light & spot danger',
    quizOption2: 'To block out sound waves',
    quizCorrectOption: 1,
    quizExplanation: 'Widened eyes and dilated pupils expand your field of view and light intake so your brain can assess threats instantly.',
  },
  {
    id: 'rp-blinding-sun',
    title: 'Blinding Sunlight',
    emoji: '🌞',
    characterName: 'Prof. Lux',
    characterRole: 'Optics Observatory',
    scienceDomain: 'Optics & Vision',
    variation: 'act',
    promptStory:
      'You just walked out of a dark cinema straight into blazing midday tropical sunlight! Act out your reaction!',
    poseCue: 'Squint your eyes tightly and lift one hand to shield your forehead/eyes.',
    targetKeywords: ['squint', 'sun', 'bright', 'shield', 'glare', 'light', 'visor'],
    scienceTitle: 'Why Do We Squint & Shield Our Eyes in Bright Light?',
    scienceExplanation:
      'Too many photons hitting your retina at once can overwhelm light-sensitive rod and cone cells. Before your iris muscles even finish shrinking your pupils, squinting and raising a hand shield physically cut glare so your photoreceptors can adapt safely.',
    quizQuestion: 'Bio-Quiz: Which part of the eye shrinks in bright sunlight to let less light inside?',
    quizOption1: 'The Pupil (controlled by the Iris)',
    quizOption2: 'The Cornea',
    quizCorrectOption: 1,
    quizExplanation: 'The iris muscles contract in bright light to narrow the pupil, controlling how much light reaches the retina.',
  },
  {
    id: 'rp-brain-freeze',
    title: 'Slushie Brain Freeze',
    emoji: '🍧',
    characterName: 'Dr. Synapse',
    characterRole: 'Human Body Lab Lead',
    scienceDomain: 'Nerves & Blood Flow',
    variation: 'act',
    promptStory:
      'Ouch! You gulped an icy slushie way too fast and just got a massive brain freeze! Show the reaction!',
    poseCue: 'Clutch your forehead or temples with your hands and wince tightly.',
    targetKeywords: ['brain freeze', 'headache', 'forehead', 'wince', 'pain', 'cold', 'temple'],
    scienceTitle: 'Why Does Ice Cream Hurt Your Forehead?!',
    scienceExplanation:
      'A brain freeze happens when icy food chills the roof of your mouth! Blood vessels there constrict and suddenly dilate back open to warm up—triggering the trigeminal nerve, which shares wiring with your forehead, tricking your brain into feeling pain there!',
    quizQuestion: 'Bio-Quiz: Why do you feel a brain freeze in your forehead instead of your mouth?',
    quizOption1: 'Shared trigeminal nerve pathways',
    quizOption2: 'Ice melts straight into the skull',
    quizCorrectOption: 1,
    quizExplanation: 'Called "referred pain"—the trigeminal nerve carries signals from both your palate and forehead, confusing the pain location!',
  },
  {
    id: 'rp-zero-gravity',
    title: 'Zero-Gravity Float',
    emoji: '🚀',
    characterName: 'Commander Nova',
    characterRole: 'Orbital Lab',
    scienceDomain: 'Space Physiology',
    variation: 'act',
    promptStory:
      '3-2-1 engines off! You just entered zero gravity inside the space station and started floating! Strike a weightless pose!',
    poseCue: 'Float both arms out gently, tilt slightly, and show an amazed "wow" face!',
    targetKeywords: ['float', 'space', 'zero', 'amazed', 'wow', 'arms out', 'balance', 'weightless'],
    scienceTitle: 'Why Do Astronauts Feel Dizzy in Zero Gravity?',
    scienceExplanation:
      'Inside your inner ear, tiny fluid-filled canals and calcium crystals normally tell your brain which way is "down" using gravity. In orbit, everything floats in free-fall—so your inner ear and eyes disagree until your brain rewires its balance system!',
    quizQuestion: 'Bio-Quiz: Which body organ helps you sense gravity and balance?',
    quizOption1: 'The Inner Ear (Vestibular system)',
    quizOption2: 'The Lungs',
    quizCorrectOption: 1,
    quizExplanation: 'The vestibular system in your inner ear detects head tilt and acceleration using fluid and tiny sensory hairs.',
  },
  {
    id: 'rp-heavy-asteroid',
    title: 'Lifting a Heavy Asteroid',
    emoji: '🏋️',
    characterName: 'Commander Nova',
    characterRole: 'Orbital Lab',
    scienceDomain: 'Forces & Muscle Tension',
    variation: 'act',
    promptStory:
      'Whoa! A super-dense 100kg iron meteorite landed on the lab table—try lifting it with all your strength!',
    poseCue: 'Grip and lift with both arms, puff your cheeks or grit your teeth with an effort face!',
    targetKeywords: ['heavy', 'lift', 'strain', 'effort', 'muscle', 'push', 'strong', 'struggle'],
    scienceTitle: 'Why Do Our Faces Strain When Lifting Heavy Objects?',
    scienceExplanation:
      'Lifting heavy mass recruits extra motor units across your body! You naturally hold your breath (Valsalva maneuver) to stiffen your core like an inflated pillar, raising chest pressure and tensing jaw and facial muscles to stabilize your neck.',
    quizQuestion: 'Physics & Bio Quiz: If you took that 100kg meteorite to the Moon, what happens to its weight?',
    quizOption1: 'Weight drops to 1/6th, mass stays 100kg',
    quizOption2: 'Both mass and weight disappear completely',
    quizCorrectOption: 1,
    quizExplanation: 'Mass (amount of matter) never changes, while weight depends on gravity—and the Moon has only 1/6th of Earth’s gravity!',
  },
  {
    id: 'rp-mystery-static',
    title: 'Static Shock Surprise!',
    emoji: '⚡',
    characterName: 'Prof. Volt',
    characterRole: 'Mystery AI Detective',
    scienceDomain: 'Electrostatics & Nerve Reflex',
    variation: 'mystery',
    promptStory:
      'SECRET CARD: Act out touching a metal doorknob after rubbing your socks on a carpet and getting ZAPPED by static electricity! Don’t tell the AI—make it guess!',
    poseCue: 'Reach one finger out, then flinch and jerk your hand back with a shocked face!',
    targetKeywords: ['shock', 'zap', 'static', 'flinch', 'pull back', 'ouch', 'electric', 'touch', 'hot', 'hurt'],
    scienceTitle: 'Why Do You Jerk Back Before Your Brain Even Thinks?',
    scienceExplanation:
      'Rubbing socks transfers millions of electrons onto your body until they jump as a mini lightning spark! Your spinal cord triggers a withdrawal reflex arc before the pain signal even finishes reaching your brain—saving milliseconds of reaction time.',
    quizQuestion: 'Physics Quiz: What builds up on your body when you scuff socks across a dry carpet?',
    quizOption1: 'Static electric charge (extra electrons)',
    quizOption2: 'Magnetic north poles',
    quizCorrectOption: 1,
    quizExplanation: 'Friction transfers electrons between materials, building a static charge that discharges as a spark on metal!',
  },
  {
    id: 'rp-mystery-lego',
    title: 'Stepped on a Sharp Brick!',
    emoji: '🧱',
    characterName: 'Dr. Synapse',
    characterRole: 'Mystery AI Detective',
    scienceDomain: 'Pain Receptors & Pressure',
    variation: 'mystery',
    promptStory:
      'SECRET CARD: Act out accidentally stepping barefoot onto a tiny sharp plastic brick! Make the AI guess what happened from your face & gesture!',
    poseCue: 'Wince hard, mouth wide in silent scream, grab or point down / clutch your face!',
    targetKeywords: ['pain', 'step', 'ouch', 'hurt', 'brick', 'lego', 'wince', 'sharp', 'scream', 'shock'],
    scienceTitle: 'Why Does a Tiny Brick Hurt More Than a Flat Floor?',
    scienceExplanation:
      'Pressure equals Force divided by Area (P = F/A)! Your entire body weight concentrated onto one tiny sharp corner creates huge pressure, firing fast A-delta pain nerves on your sole—and making you scrunch your face to signal distress.',
    quizQuestion: 'Physics Quiz: Why does a tiny plastic brick create way more pressure than a flat shoe?',
    quizOption1: 'Same force packed into a tiny contact area',
    quizOption2: 'Plastic creates its own gravity',
    quizCorrectOption: 1,
    quizExplanation: 'Since Pressure = Force ÷ Area, shrinking the contact area multiplies the pressure right onto your nerve endings!',
  },
  {
    id: 'rp-mystery-yawn',
    title: 'Giant Contagious Yawn',
    emoji: '🥱',
    characterName: 'Dr. Synapse',
    characterRole: 'Mystery AI Detective',
    scienceDomain: 'Mirror Neurons & Sleep',
    variation: 'mystery',
    promptStory:
      'SECRET CARD: Act out catching a massive sleepy yawn! Make the AI guess what you’re doing from your face & hands!',
    poseCue: 'Open your mouth in a big yawn, droop your eyes, and cover your mouth or stretch!',
    targetKeywords: ['yawn', 'sleepy', 'tired', 'stretch', 'mouth open', 'drowsy'],
    scienceTitle: 'Why Are Yawns So Contagious?',
    scienceExplanation:
      'Even seeing someone yawn activates mirror neurons in your brain! Deep yawning stretches jaw muscles, increases heart rate briefly, and draws in cool air to help regulate brain temperature and keep you alert.',
    quizQuestion: 'Bio-Quiz: Which brain cells fire both when you act and when you watch someone else yawn?',
    quizOption1: 'Mirror Neurons',
    quizOption2: 'Taste Buds',
    quizCorrectOption: 1,
    quizExplanation: 'Mirror neurons help humans imitate, empathize, and catch social cues like yawning or smiling!',
  },
];

export function pickRoleplayDeck(count = 5): RoleplayScenario[] {
  const actPool = ROLEPLAY_SCENARIOS.filter((s) => s.variation === 'act');
  const mysteryPool = ROLEPLAY_SCENARIOS.filter((s) => s.variation === 'mystery');

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const pickedActs = shuffle(actPool).slice(0, Math.max(1, count - 1));
  const pickedMystery = shuffle(mysteryPool).slice(0, 1);

  if (count <= 2) {
    return shuffle([...pickedActs, ...pickedMystery]).slice(0, count);
  }

  // Place the mystery round at index 2 (Round 3) and keep a strong Act finale at the end
  const deck = [...pickedActs];
  if (pickedMystery[0]) {
    deck.splice(2, 0, pickedMystery[0]);
  }
  return deck.slice(0, count);
}
