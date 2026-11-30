import type { Mission } from '../types';

export const MISSIONS: Mission[] = [
  // ==========================================
  // LEVEL 1: EXPLORER (Primary School Beginners)
  // ==========================================
  {
    id: 'exp-01-writing',
    difficulty: 'explorer',
    order: 1,
    title: 'Mission 01: The Writer',
    prompt: 'Find something used for writing.',
    description: 'Show a writing tool to the camera. It can be a pen, pencil, marker, or highlighter.',
    points: 100,
    hint: 'Look inside your pencil case or on your study desk.',
    expectedCategories: [
      'writing_instrument',
      'pen',
      'pencil',
      'marker',
      'highlighter',
      'crayon',
      'stylus',
      'ballpoint'
    ],
    expectedFeatures: [
      'elongated cylindrical body',
      'writing tip or graphite point',
      'pen clip or cap'
    ],
    educationalTopic: 'Pattern Recognition',
    educationalConcept: 'AI models learn visual patterns such as elongated bodies and pointed tips to recognize writing tools across different colors and styles.',
    limitationsLesson: 'AI can mistake a closed marker for a glue stick or cylinder vape because they share nearly identical outer silhouettes.',
    sampleAnswers: ['Ballpoint pen', 'Wooden pencil', 'Whiteboard marker', 'Highlighter', 'Stylus']
  },
  {
    id: 'exp-02-red',
    difficulty: 'explorer',
    order: 2,
    title: 'Mission 02: The Red Explorer',
    prompt: 'Find something red.',
    description: 'Find an everyday object whose primary color is red, such as a red bottle, book, marker, or clothing item.',
    points: 100,
    hint: 'Look around the room or in your bag for any bright red item.',
    expectedCategories: [
      'red_object',
      'red_apple',
      'red_bottle',
      'red_pen',
      'red_book',
      'red_cup',
      'red_folder',
      'red_box'
    ],
    expectedFeatures: [
      'dominant red hue in RGB spectrum',
      'vibrant warm color tone'
    ],
    educationalTopic: 'Color Perception & Pixels',
    educationalConcept: 'Digital cameras capture images as pixels with Red, Green, and Blue (RGB) values. AI calculates color histograms to determine dominant hues.',
    limitationsLesson: 'Warm room lighting or shadows can shift red pixels into orange, brown, or pink, sometimes tricking the AI algorithm.',
    sampleAnswers: ['Red notebook', 'Red water bottle', 'Red pen', 'Red cap', 'Red apple']
  },
  {
    id: 'exp-03-bottle',
    difficulty: 'explorer',
    order: 3,
    title: 'Mission 03: The Vessel',
    prompt: 'Find a bottle.',
    description: 'Show any bottle or drinking flask to the camera.',
    points: 100,
    hint: 'Look for a beverage container with a neck or screw-on cap.',
    expectedCategories: [
      'bottle',
      'water_bottle',
      'flask',
      'beverage_container',
      'thermos',
      'plastic_bottle'
    ],
    expectedFeatures: [
      'cylindrical body',
      'tapered neck or cap',
      'flat stable base'
    ],
    educationalTopic: 'Geometric Silhouette Detection',
    educationalConcept: 'AI breaks objects down into basic geometric primitives: cylinders, cones, and rounded caps to distinguish bottles from mugs or cans.',
    limitationsLesson: 'Clear, transparent plastic bottles let background patterns show through, confusing the AI boundary detection algorithm.',
    sampleAnswers: ['Water bottle', 'Insulated thermos', 'Plastic soda bottle', 'Sports flask']
  },
  {
    id: 'exp-04-round',
    difficulty: 'explorer',
    order: 4,
    title: 'Mission 04: The Circle Detective',
    prompt: 'Find something round.',
    description: 'Find a circular or spherical item, such as a ball, coin, roll of tape, clock, or circular lid.',
    points: 100,
    hint: 'Look for items with curved circular edges like a coin, tape roll, or jar lid.',
    expectedCategories: [
      'round_object',
      'ball',
      'coin',
      'tape_roll',
      'clock',
      'circular_lid',
      'badge',
      'wheel'
    ],
    expectedFeatures: [
      'circular or spherical contour',
      'uniform radius curvature',
      'no sharp polygonal corners'
    ],
    educationalTopic: 'Contour & Edge Detection',
    educationalConcept: 'Computer vision algorithms apply mathematical edge filters (like Sobel & Canny) to calculate circularity and curve continuity.',
    limitationsLesson: 'If you tilt a round coin towards the camera, perspective distortion transforms the circle into an ellipse or flat rectangle!',
    sampleAnswers: ['Adhesive tape roll', 'Coin', 'Ball', 'Jar lid', 'Round wall clock']
  },
  {
    id: 'exp-05-reading',
    difficulty: 'explorer',
    order: 5,
    title: 'Mission 05: The Reader',
    prompt: 'Find something used for reading.',
    description: 'Show an object with text or pages meant for reading, like a book, magazine, notebook, or flyer.',
    points: 100,
    hint: 'Look for printed material with lines of text or bound pages.',
    expectedCategories: [
      'reading_material',
      'book',
      'textbook',
      'notebook',
      'magazine',
      'newspaper',
      'comic',
      'pamphlet'
    ],
    expectedFeatures: [
      'rectangular pages or cover',
      'visible printed text or layout',
      'bound spine or folded edge'
    ],
    educationalTopic: 'Texture & Structural Layout',
    educationalConcept: 'AI detects repeating horizontal stripes corresponding to text lines, alongside rectangular bounding boxes typical of books.',
    limitationsLesson: 'A closed blank notebook looks identical to a book; AI cannot know what is inside without inspecting open pages.',
    sampleAnswers: ['School textbook', 'Story book', 'Magazine', 'Printed brochure', 'Notebook']
  },

  // ==========================================
  // LEVEL 2: INVENTOR (Upper Primary / Middle)
  // ==========================================
  {
    id: 'inv-01-metal',
    difficulty: 'inventor',
    order: 1,
    title: 'Mission 06: The Metallurgist',
    prompt: 'Find something made primarily of metal.',
    description: 'Show an object made of metal, such as keys, metal scissors, a spoon, ruler, or paperclip.',
    points: 100,
    hint: 'Look for shiny, reflective metallic objects like keys, paperclips, or cutlery.',
    expectedCategories: [
      'metal_object',
      'keys',
      'scissors',
      'spoon',
      'metal_ruler',
      'paperclip',
      'stapler',
      'carabiner',
      'coin'
    ],
    expectedFeatures: [
      'specular metallic reflection',
      'silver, brass, or metallic sheen',
      'sharp machined edges'
    ],
    educationalTopic: 'Specular Highlights & Material Inference',
    educationalConcept: 'Vision models infer material composition indirectly by analyzing how surfaces reflect room lighting (specular highlights vs matte diffuse scatter).',
    limitationsLesson: 'Cameras only capture 2D photons, not physical density or electrical conductivity. High-gloss chrome plastic easily fools vision models.',
    sampleAnswers: ['House keys', 'Stainless steel spoon', 'Paperclip', 'Metal scissors', 'Steel ruler']
  },
  {
    id: 'inv-02-moving-parts',
    difficulty: 'inventor',
    order: 2,
    title: 'Mission 07: Kinetic Mechanisms',
    prompt: 'Find something with moving parts.',
    description: 'Find an object that can bend, pivot, click, or rotate, such as scissors, a stapler, or a retractable click pen.',
    points: 100,
    hint: 'Think of items that have hinges, joints, or buttons that click.',
    expectedCategories: [
      'object_with_moving_parts',
      'scissors',
      'stapler',
      'retractable_pen',
      'glasses_hinge',
      'mechanical_pencil',
      'compass',
      'hole_puncher'
    ],
    expectedFeatures: [
      'pivot screw or fulcrum rivet',
      'articulated dual blades or limbs',
      'push-button clicker mechanism'
    ],
    educationalTopic: 'Component & Joint Detection',
    educationalConcept: 'AI recognizes multi-part assemblies by identifying spatial relationships between hinges, blades, and levers in a single view.',
    limitationsLesson: 'A single still photo cannot witness movement in action. The AI must deduce motion solely from visible mechanical joints.',
    sampleAnswers: ['Pair of scissors', 'Retractable click pen', 'Desk stapler', 'Eyeglasses with fold hinges', 'Mechanical pencil']
  },
  {
    id: 'inv-03-measure-length',
    difficulty: 'inventor',
    order: 3,
    title: 'Mission 08: The Metrology Unit',
    prompt: 'Find something used to measure length.',
    description: 'Show a measurement tool like a ruler, tape measure, caliper, or set square to the camera.',
    points: 100,
    hint: 'Look for straight tools that have numbers and tick marks marking centimetres or inches.',
    expectedCategories: [
      'measuring_tool',
      'ruler',
      'tape_measure',
      'caliper',
      'set_square',
      'protractor',
      'measuring_tape'
    ],
    expectedFeatures: [
      'periodic tick marks / graduation scale',
      'printed numeric sequence',
      'straight calibrated edge'
    ],
    educationalTopic: 'Optical Character Recognition & Grid Patterns',
    educationalConcept: 'AI combines object detection with OCR (Optical Character Recognition) to spot sequential scale numbers and evenly spaced tick marks.',
    limitationsLesson: 'If the measurement marks are rubbed off or facing away from the camera, the ruler looks like a plain piece of plastic or wood.',
    sampleAnswers: ['Plastic ruler', 'Wooden ruler', 'Retractable tape measure', 'Architect triangle']
  },
  {
    id: 'inv-04-classroom',
    difficulty: 'inventor',
    order: 4,
    title: 'Mission 09: Classroom Ecology',
    prompt: 'Find an object commonly used in a classroom.',
    description: 'Show a typical classroom tool: an eraser, whiteboard marker, pencil case, notebook, or glue stick.',
    points: 100,
    hint: 'Find stationery or learning supplies commonly present on teacher or student desks.',
    expectedCategories: [
      'classroom_object',
      'whiteboard_eraser',
      'pencil_case',
      'notebook',
      'marker',
      'glue_stick',
      'pencil_sharpener',
      'stapler'
    ],
    expectedFeatures: [
      'stationery form factor',
      'classroom utility traits',
      'learning or drafting tool characteristics'
    ],
    educationalTopic: 'Semantic Context & Categories',
    educationalConcept: 'AI models learn semantic ontologies, associating objects not just with their physical shapes, but with the environments in which they are typically found.',
    limitationsLesson: 'A whiteboard eraser shares nearly identical shape with a kitchen sponge or foam packing brick, requiring contextual reasoning.',
    sampleAnswers: ['Whiteboard eraser', 'Pencil case', 'Glue stick', 'Pencil sharpener', 'Notebook']
  },
  {
    id: 'inv-05-screen',
    difficulty: 'inventor',
    order: 5,
    title: 'Mission 10: Digital Displays',
    prompt: 'Find an object that contains a screen.',
    description: 'Show a device featuring a digital display: smartphone, smartwatch, calculator, tablet, or handheld console.',
    points: 100,
    hint: 'Look for gadgets with a flat glass screen panel on their front face.',
    expectedCategories: [
      'screen_device',
      'smartphone',
      'smartwatch',
      'calculator',
      'tablet',
      'digital_watch',
      'laptop',
      'handheld_game'
    ],
    expectedFeatures: [
      'reflective rectangular glass panel',
      'outer bezel border',
      'illuminated pixels or LCD digit segments'
    ],
    educationalTopic: 'Display Boundaries & Aspect Ratios',
    educationalConcept: 'AI checks for specific rectangular aspect ratios (16:9, 19.5:9), glass reflection traits, and contrast between screen and housing bezels.',
    limitationsLesson: 'When a smartphone screen is turned off and pitch black, it looks like a flat black tile or mirror, confusing simpler neural networks.',
    sampleAnswers: ['Smartphone', 'Digital scientific calculator', 'Smartwatch', 'Tablet', 'Laptop']
  },

  // ==========================================
  // LEVEL 3: INNOVATOR (Secondary / Advanced)
  // ==========================================
  {
    id: 'ino-01-mechanical',
    difficulty: 'innovator',
    order: 1,
    title: 'Mission 11: Mechanical Engineering',
    prompt: 'Find an object that performs a mechanical function.',
    description: 'Show a non-electronic device that uses physics, levers, gears, springs, or pressure to operate (stapler, hole puncher, scissors, clamp).',
    points: 100,
    hint: 'Find tools that transform human hand force into cutting, piercing, clamping, or ejecting.',
    expectedCategories: [
      'mechanical_device',
      'stapler',
      'hole_puncher',
      'scissors',
      'clamp',
      'binder_clip',
      'clothes_peg',
      'pliers'
    ],
    expectedFeatures: [
      'fulcrum pivot joint',
      'lever arms or compression handles',
      'load-bearing metal or reinforced plastic frame'
    ],
    educationalTopic: 'Physical Affordances in AI',
    educationalConcept: 'Modern multimodal AI models infer "affordance"—understanding what physical action a tool facilitates based on its levers and grip handles.',
    limitationsLesson: 'AI does not possess physical common sense; it relies on training examples rather than simulating the laws of Newtonian mechanics in real time.',
    sampleAnswers: ['Desk stapler', 'Hole puncher', 'Kitchen scissors', 'Spring binder clip', 'Hand pliers']
  },
  {
    id: 'ino-02-unusual-shape',
    difficulty: 'innovator',
    order: 2,
    title: 'Mission 12: Complex Geometries',
    prompt: 'Find an object with an unusual shape.',
    description: 'Show an item that is NOT a simple cube, cylinder, or sphere. Try crumpled paper, origami, a tangled cable, or an irregular keychain.',
    points: 100,
    hint: 'Look for asymmetrical, irregular, folded, or multi-faceted shapes.',
    expectedCategories: [
      'unusual_shape',
      'origami',
      'crumpled_paper',
      'irregular_keychain',
      'tangled_wire',
      'geometric_sculpture',
      'carved_figure'
    ],
    expectedFeatures: [
      'asymmetric boundary contours',
      'irregular polygon facets or crease patterns',
      'non-standard geometric proportions'
    ],
    educationalTopic: 'Out-of-Distribution Data',
    educationalConcept: 'When AI encounters objects that differ significantly from standard training shapes, it must compute topological features rather than template matching.',
    limitationsLesson: 'Unusual shapes frequently produce low model confidence scores because they trigger fewer pre-trained template activations.',
    sampleAnswers: ['Crumpled paper ball', 'Origami crane', 'Tangled headphone cord', 'Novelty shaped keychain']
  },
  {
    id: 'ino-03-unusual-angle',
    difficulty: 'innovator',
    order: 3,
    title: 'Mission 13: Viewpoint Invariance',
    prompt: 'Show an object from an unusual angle.',
    description: 'Hold a familiar object straight-on from the top or bottom so its typical side silhouette is hidden from view.',
    points: 100,
    hint: 'Hold a mug from directly underneath, or point a pen straight at the camera lens.',
    expectedCategories: [
      'unusual_angle_view',
      'axial_view',
      'bottom_view',
      'top_down_view',
      'extreme_perspective',
      'foreshortened_object'
    ],
    expectedFeatures: [
      'foreshortened perspective',
      'hidden primary silhouette features',
      'atypical aspect ratio view'
    ],
    educationalTopic: 'Viewpoint Invariance & 3D Understanding',
    educationalConcept: 'Human brains rotate objects mentally in 3D space. AI models strive for "viewpoint invariance" using spatial transformer layers.',
    limitationsLesson: 'A mug viewed directly from underneath looks like an ordinary flat circle. Without 3D depth sensors, AI can easily fail to identify it as a mug.',
    sampleAnswers: ['Mug viewed from underneath', 'Pen pointed directly at lens', 'Laptop viewed edge-on', 'Water bottle viewed top-down']
  },
  {
    id: 'ino-04-confusable',
    difficulty: 'innovator',
    order: 4,
    title: 'Mission 14: The Chameleon Test',
    prompt: 'Find an object that could be confused with another visually similar object.',
    description: 'Show an object that looks very similar to something else (e.g. a glue stick that looks like a marker, an apple that looks like a ball, or an eraser that looks like candy).',
    points: 100,
    hint: 'Find two everyday objects that share almost the same outline or color.',
    expectedCategories: [
      'confusable_object',
      'glue_stick',
      'marker',
      'apple_or_ball',
      'eraser_or_sponge',
      'calculator_or_phone',
      'lipstick_or_flashdrive'
    ],
    expectedFeatures: [
      'shared silhouette with competing object category',
      'subtle discriminative details',
      'ambiguous visual cues'
    ],
    educationalTopic: 'Feature Disambiguation & Latent Space',
    educationalConcept: 'In deep neural networks, objects are mapped to high-dimensional embedding space. Confusable objects lie close together, requiring fine-grained features.',
    limitationsLesson: 'Without high-resolution text reading or context, visual AI cannot reliably differentiate a glue stick from a thick marker cylinder.',
    sampleAnswers: ['Glue stick (resembles marker)', 'Plastic fruit (resembles real fruit)', 'USB drive (resembles lighter/key)', 'Eraser (resembles soap/block)']
  },
  {
    id: 'ino-05-ai-difficulty',
    difficulty: 'innovator',
    order: 5,
    title: 'Mission 15: The AI Adversary',
    prompt: 'Find an object and explain what makes it difficult for AI to recognise.',
    description: 'Show an object with features known to challenge vision systems: clear transparent glass, highly reflective mirror, low contrast camouflage, or heavy occlusion.',
    points: 100,
    hint: 'Try transparent plastic/glass, high-reflection surfaces, or something camouflaged against your desk background.',
    expectedCategories: [
      'difficult_vision_target',
      'transparent_glass',
      'reflective_mirror',
      'low_contrast_object',
      'occluded_object',
      'mesh_or_wire'
    ],
    expectedFeatures: [
      'transparency or refractive distortion',
      'mirror specular glare',
      'low boundary contrast against background',
      'partial visual occlusion'
    ],
    educationalTopic: 'Computer Vision Failure Modes',
    educationalConcept: 'Computer vision fundamentally requires light contrast and distinct edge gradients. Transparent and reflective surfaces distort these cues.',
    limitationsLesson: 'Transparent glass transmits whatever is behind it, meaning the AI analyzes the background wallpaper rather than the glass container itself!',
    sampleAnswers: ['Clear transparent water glass', 'Mirror or glossy metal', 'Dark object on dark fabric', 'Half-covered book under a paper']
  }
];

export const DIFFICULTY_CONFIG = {
  explorer: {
    name: 'Explorer',
    badge: 'Level 1',
    ageGroup: 'Primary School (Ages 7–10)',
    tagline: 'Discover Everyday Objects & AI Basics',
    description: 'Simple, fun missions focused on fundamental shapes, colors, and everyday stationery.',
    color: 'from-cyan-500 to-blue-600',
    accentColor: '#06B6D4',
    borderGlow: 'hover:border-cyan-400',
    missionsCount: 5,
  },
  inventor: {
    name: 'Inventor',
    badge: 'Level 2',
    ageGroup: 'Upper Primary / Junior (Ages 10–13)',
    tagline: 'Explore Materials, Moving Parts & Utilities',
    description: 'Investigate how AI perceives metallic materials, mechanical joints, measurement units, and screens.',
    color: 'from-blue-500 to-indigo-600',
    accentColor: '#3B82F6',
    borderGlow: 'hover:border-blue-400',
    missionsCount: 5,
  },
  innovator: {
    name: 'Innovator',
    badge: 'Level 3',
    ageGroup: 'Secondary School (Ages 13–18)',
    tagline: 'Challenge AI Limitations & Perspectives',
    description: 'Advanced experiments with mechanical mechanisms, unusual angles, visual chameleons, and computer vision failure modes.',
    color: 'from-purple-500 to-cyan-500',
    accentColor: '#A855F7',
    borderGlow: 'hover:border-purple-400',
    missionsCount: 5,
  },
};
